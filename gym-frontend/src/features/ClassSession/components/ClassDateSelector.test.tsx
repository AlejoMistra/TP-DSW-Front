import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ClassDateSelector from './ClassDateSelector'
import type { ClassDateOption } from '../models/ClassSession'

function buildDateOptions(startDateStr: string, count: number): ClassDateOption[] {
  const days = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']
  const months = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ]
  const [y, m, d] = startDateStr.split('-').map(Number)
  const base = new Date(y, m - 1, d, 12, 0, 0)

  return Array.from({ length: count }, (_, i) => {
    const current = new Date(base)
    current.setDate(base.getDate() + i)
    const year = current.getFullYear()
    const month = String(current.getMonth() + 1).padStart(2, '0')
    const day = String(current.getDate()).padStart(2, '0')
    return {
      day: days[current.getDay()],
      date: String(current.getDate()),
      fullDate: `${year}-${month}-${day}`,
      month: months[current.getMonth()],
      isToday: i === 0,
      active: i === 0,
    }
  })
}

function ControlledSelector({
  dates,
  initialDate,
  onSelectSpy,
}: {
  dates: ClassDateOption[]
  initialDate?: string
  onSelectSpy?: (date: string) => void
}) {
  const [selectedDate, setSelectedDate] = useState(
    initialDate ?? dates[0].fullDate,
  )

  return (
    <ClassDateSelector
      dates={dates}
      selectedDate={selectedDate}
      onSelectDate={(next) => {
        setSelectedDate(next)
        onSelectSpy?.(next)
      }}
    />
  )
}

describe('ClassDateSelector', () => {
  const dates = buildDateOptions('2026-12-09', 31)

  it('muestra 7 días inicialmente, la fecha seleccionada en el trigger y deshabilita Hoy y Día anterior estando en hoy', () => {
    render(<ControlledSelector dates={dates} />)

    expect(screen.getByText('9 Dic 2026')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hoy' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Día anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Día siguiente' })).toBeEnabled()

    // Exactamente 7 tarjetas de día con aria-pressed
    const dayButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'))
    expect(dayButtons).toHaveLength(7)
    expect(dayButtons[0]).toHaveAttribute('aria-pressed', 'true')
  })

  it('avanza y retrocede de a 1 día con los chevrons y carga la semana completa siguiente al pasar el último día', async () => {
    const user = userEvent.setup()
    const onSelectSpy = vi.fn()

    render(<ControlledSelector dates={dates} onSelectSpy={onSelectSpy} />)

    const nextBtn = screen.getByRole('button', { name: 'Día siguiente' })
    const prevBtn = screen.getByRole('button', { name: 'Día anterior' })

    // Avanzar 7 veces: 9 -> 10 -> 11 -> 12 -> 13 -> 14 -> 15 -> 16 (pasa a la siguiente semana completa)
    for (let i = 0; i < 7; i++) {
      await user.click(nextBtn)
    }

    expect(onSelectSpy).toHaveBeenLastCalledWith('2026-12-16')
    expect(screen.getByText('16 Dic 2026')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hoy' })).toBeEnabled()
    expect(prevBtn).toBeEnabled()

    // Se cargó la semana completa siguiente: días 16..22, con el 16 como primer día y activo
    const nextWeekButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'))
    expect(nextWeekButtons).toHaveLength(7)
    expect(nextWeekButtons[0]).toHaveTextContent('16')
    expect(nextWeekButtons[0]).toHaveAttribute('aria-pressed', 'true')
    expect(nextWeekButtons[6]).toHaveTextContent('22')

    // Retroceder 1 día: 16 -> 15 vuelve a cargar la semana completa anterior (9..15)
    await user.click(prevBtn)
    expect(onSelectSpy).toHaveBeenLastCalledWith('2026-12-15')
    expect(screen.getByText('15 Dic 2026')).toBeInTheDocument()

    const prevWeekButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.hasAttribute('aria-pressed'))
    expect(prevWeekButtons[0]).toHaveTextContent('9')
    expect(prevWeekButtons[6]).toHaveTextContent('15')
    expect(prevWeekButtons[6]).toHaveAttribute('aria-pressed', 'true')
  })

  it('deshabilita Día siguiente al llegar al límite máximo (+30 días) y permite volver a hoy con el botón Hoy', async () => {
    const user = userEvent.setup()
    const onSelectSpy = vi.fn()
    const lastDate = dates[dates.length - 1].fullDate // 2027-01-08

    render(
      <ControlledSelector
        dates={dates}
        initialDate={lastDate}
        onSelectSpy={onSelectSpy}
      />,
    )

    expect(screen.getByText('8 Ene 2027')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Día siguiente' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Día anterior' })).toBeEnabled()

    const todayBtn = screen.getByRole('button', { name: 'Hoy' })
    expect(todayBtn).toBeEnabled()

    await user.click(todayBtn)
    expect(onSelectSpy).toHaveBeenLastCalledWith('2026-12-09')
    expect(screen.getByText('9 Dic 2026')).toBeInTheDocument()
    expect(todayBtn).toBeDisabled()
  })

  it('permite elegir una fecha desde el DatePicker (Calendar en Popover) y actualiza la selección y la tira', async () => {
    const user = userEvent.setup()
    const onSelectSpy = vi.fn()

    render(<ControlledSelector dates={dates} onSelectSpy={onSelectSpy} />)

    const trigger = screen.getByRole('button', {
      name: 'Abrir selector de fecha',
    })
    await user.click(trigger)

    // Seleccionar el día 25 de diciembre en el calendario
    const day25 = screen.getByRole('button', { name: /25/ })
    await user.click(day25)

    expect(onSelectSpy).toHaveBeenLastCalledWith('2026-12-25')
    expect(screen.getByText('25 Dic 2026')).toBeInTheDocument()

    // La tira de 7 días debe mostrar el 25 como activo
    const activeDayBtn = screen
      .getAllByRole('button')
      .find((btn) => btn.getAttribute('aria-pressed') === 'true')
    expect(activeDayBtn).toHaveTextContent('25')
  })
})
