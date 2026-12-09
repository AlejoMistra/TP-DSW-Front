import { useMemo, useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { es } from 'date-fns/locale'
import { Button } from '@/shared/components/ui/button'
import { Calendar } from '@/shared/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'
import type { ClassDateOption } from '../models/ClassSession'
import { parseDateString, toLocalDateString } from '../lib/dateUtils'

const VISIBLE_DAYS = 7

interface ClassDateSelectorProps {
  dates: ClassDateOption[]
  selectedDate: string
  onSelectDate: (fullDate: string) => void
}

function toStartOfDay(dateStr: string): Date {
  const d = parseDateString(dateStr)
  d.setHours(0, 0, 0, 0)
  return d
}

function toEndOfDay(dateStr: string): Date {
  const d = parseDateString(dateStr)
  d.setHours(23, 59, 59, 999)
  return d
}

export function ClassDateSelector({
  dates,
  selectedDate,
  onSelectDate,
}: ClassDateSelectorProps) {
  const [calendarOpen, setCalendarOpen] = useState(false)

  const selectedIndex = useMemo(() => {
    const idx = dates.findIndex((d) => d.fullDate === selectedDate)
    return idx >= 0 ? idx : 0
  }, [dates, selectedDate])

  const todayIndex = useMemo(() => {
    const idx = dates.findIndex((d) => d.isToday)
    return idx >= 0 ? idx : 0
  }, [dates])

  const maxWindowStart = Math.max(0, dates.length - VISIBLE_DAYS)

  const windowStart = useMemo(() => {
    const pageStart = Math.floor(selectedIndex / VISIBLE_DAYS) * VISIBLE_DAYS
    return Math.min(pageStart, maxWindowStart)
  }, [selectedIndex, maxWindowStart])

  const visibleDates = useMemo(
    () => dates.slice(windowStart, windowStart + VISIBLE_DAYS),
    [dates, windowStart],
  )

  const selectedOption = dates[selectedIndex]
  const todayOption = dates[todayIndex]

  const minDateObj = useMemo(
    () => (dates[0] ? toStartOfDay(dates[0].fullDate) : undefined),
    [dates],
  )
  const maxDateObj = useMemo(
    () =>
      dates[dates.length - 1]
        ? toEndOfDay(dates[dates.length - 1].fullDate)
        : undefined,
    [dates],
  )
  const selectedDateObj = useMemo(
    () => (selectedOption ? parseDateString(selectedOption.fullDate) : minDateObj),
    [selectedOption, minDateObj],
  )

  const [calendarMonth, setCalendarMonth] = useState<Date | undefined>(
    selectedDateObj,
  )

  const canGoPrevious = selectedIndex > 0
  const canGoNext = selectedIndex < dates.length - 1
  const isTodaySelected =
    Boolean(todayOption) && selectedDate === todayOption.fullDate

  const selectedDateLabel = useMemo(() => {
    if (!selectedOption) return 'Elegir fecha'
    const year = selectedOption.fullDate.slice(0, 4)
    return `${selectedOption.date} ${selectedOption.month ?? ''} ${year}`.trim()
  }, [selectedOption])

  const handlePreviousDay = () => {
    if (!canGoPrevious) return
    onSelectDate(dates[selectedIndex - 1].fullDate)
  }

  const handleNextDay = () => {
    if (!canGoNext) return
    onSelectDate(dates[selectedIndex + 1].fullDate)
  }

  const handleToday = () => {
    if (!todayOption || isTodaySelected) return
    onSelectDate(todayOption.fullDate)
  }

  const handlePopoverOpenChange = (open: boolean) => {
    setCalendarOpen(open)
    if (open && selectedDateObj) {
      setCalendarMonth(selectedDateObj)
    }
  }

  const handleCalendarSelect = (date?: Date) => {
    if (!date) return
    const fullDate = toLocalDateString(date)
    const idx = dates.findIndex((d) => d.fullDate === fullDate)
    if (idx === -1) return

    onSelectDate(fullDate)
    setCalendarOpen(false)
  }

  const isDateDisabled = (date: Date) => {
    if (minDateObj && date < minDateObj) return true
    if (maxDateObj && date > maxDateObj) return true
    return false
  }

  return (
    <section className="mt-4 px-4 md:px-8">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3">
        <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Seleccioná un día
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 p-1 text-sm font-medium text-foreground backdrop-blur-xs">
            <button
              type="button"
              onClick={handlePreviousDay}
              disabled={!canGoPrevious}
              aria-label="Día anterior"
              title="Día anterior"
              className="rounded-full p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>

            <Popover open={calendarOpen} onOpenChange={handlePopoverOpenChange}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Abrir selector de fecha"
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold tracking-wide text-foreground transition hover:bg-accent cursor-pointer"
                >
                  <CalendarIcon className="size-3.5 text-muted-foreground" />
                  <span>{selectedDateLabel}</span>
                </button>
              </PopoverTrigger>
              <PopoverContent
                side="bottom"
                align="start"
                sideOffset={8}
                className="w-auto p-0"
              >
                <Calendar
                  mode="single"
                  selected={selectedDateObj}
                  month={calendarMonth}
                  onMonthChange={setCalendarMonth}
                  onSelect={handleCalendarSelect}
                  disabled={isDateDisabled}
                  locale={es}
                  startMonth={minDateObj}
                  endMonth={maxDateObj}
                />
              </PopoverContent>
            </Popover>

            <button
              type="button"
              onClick={handleNextDay}
              disabled={!canGoNext}
              aria-label="Día siguiente"
              title="Día siguiente"
              className="rounded-full p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-muted-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToday}
            disabled={isTodaySelected}
            className="h-9 rounded-full px-3.5 text-xs font-semibold cursor-pointer"
          >
            Hoy
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-2 md:gap-2.5 py-1">
        {visibleDates.map((d) => {
          const isActive = selectedDate === d.fullDate

          return (
            <Button
              key={d.fullDate}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectDate(d.fullDate)}
              className={`relative w-full min-w-0 px-0.5 sm:px-2 h-17 sm:h-20 md:h-21 flex flex-col items-center justify-center rounded-xl sm:rounded-2xl border cursor-pointer transition-all ${
                isActive
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90 border-primary shadow-xs shadow-primary/20'
                  : 'bg-card/80 hover:bg-muted text-muted-foreground hover:text-foreground shadow-xs hover:shadow-md border-border/70'
              }`}
              variant="ghost"
            >
              <span
                className={`text-[10px] sm:text-xs md:text-sm font-bold tracking-normal sm:tracking-wider uppercase mb-0.5 ${
                  isActive ? 'text-primary-foreground' : 'text-muted-foreground'
                }`}
              >
                {d.isToday ? 'Hoy' : d.day}
              </span>

              <span
                className={`text-base sm:text-xl md:text-2xl font-black leading-none my-0.5 ${
                  isActive ? 'text-primary-foreground' : 'text-foreground'
                }`}
              >
                {d.date}
              </span>

              <span
                className={`text-[10px] sm:text-xs md:text-sm font-medium ${
                  isActive
                    ? 'text-primary-foreground/80'
                    : 'text-muted-foreground/80'
                }`}
              >
                {d.month}
              </span>
            </Button>
          )
        })}
      </div>
    </section>
  )
}

export default ClassDateSelector
