import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { paymentService } from '@/features/payments/api/paymentService'
import { PENDING_PAYMENT_STORAGE_KEY } from '@/features/payments/components/RenewMembershipDialog'

export type CheckoutReturnState =
  | 'idle'
  | 'verifying'
  | 'approved'
  | 'pending'
  | 'failure'

const POLL_INTERVAL_MS = 2500
const MAX_POLL_ATTEMPTS = 8

interface UseCheckoutReturnOptions {
  onApproved: () => Promise<void> | void
}

export function useCheckoutReturn({ onApproved }: UseCheckoutReturnOptions) {
  const [searchParams, setSearchParams] = useSearchParams()
  const paymentStatus = searchParams.get('payment_status')
  const [checkoutState, setCheckoutState] = useState<CheckoutReturnState>(() =>
    paymentStatus === 'success' ? 'verifying' : 'idle',
  )
  const onApprovedRef = useRef(onApproved)
  const oneShotHandledRef = useRef<string | null>(null)

  useEffect(() => {
    onApprovedRef.current = onApproved
  }, [onApproved])

  useEffect(() => {
    if (!paymentStatus) {
      oneShotHandledRef.current = null
      return
    }

    const clearQueryParam = () => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete('payment_status')
          return next
        },
        { replace: true },
      )
    }

    const storedPaymentId = sessionStorage.getItem(PENDING_PAYMENT_STORAGE_KEY)
    const parsedPaymentId = storedPaymentId ? Number(storedPaymentId) : null
    const validPaymentId =
      parsedPaymentId && Number.isInteger(parsedPaymentId) && parsedPaymentId > 0
        ? parsedPaymentId
        : null

    if (paymentStatus === 'failure') {
      if (oneShotHandledRef.current === 'failure') return
      oneShotHandledRef.current = 'failure'
      sessionStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY)
      if (validPaymentId) {
        void paymentService.getMyPaymentStatus(validPaymentId).catch(() => undefined)
      }
      toast.error('El pago no pudo completarse. Podés intentarlo nuevamente.')
      clearQueryParam()
      return
    }

    if (paymentStatus === 'pending') {
      if (oneShotHandledRef.current === 'pending') return
      oneShotHandledRef.current = 'pending'
      if (validPaymentId) {
        void paymentService.getMyPaymentStatus(validPaymentId).catch(() => undefined)
      }
      toast.info(
        'Tu pago quedó pendiente de acreditación. Te avisaremos en tu historial cuando se confirme.',
      )
      clearQueryParam()
      return
    }

    if (paymentStatus !== 'success') {
      clearQueryParam()
      return
    }

    let cancelled = false
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    const pollPaymentStatus = async (attempt: number) => {
      if (cancelled) return

      try {
        let status: string | undefined

        if (validPaymentId) {
          const payment = await paymentService.getMyPaymentStatus(validPaymentId)
          status = payment.status
        } else {
          const payments = await paymentService.getMyPayments()
          status = payments[0]?.status
        }

        if (cancelled) return

        if (status === 'APPROVED') {
          sessionStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY)
          setCheckoutState('approved')
          await onApprovedRef.current()
          toast.success('¡Membresía renovada con éxito!')
          clearQueryParam()
          return
        }

        if (status === 'REJECTED' || status === 'CANCELLED') {
          sessionStorage.removeItem(PENDING_PAYMENT_STORAGE_KEY)
          setCheckoutState('failure')
          toast.error('El pago fue rechazado o cancelado.')
          clearQueryParam()
          return
        }
      } catch {
        // Ignoramos errores transitorios durante el polling y reintentamos
      }

      if (attempt + 1 < MAX_POLL_ATTEMPTS) {
        timeoutId = setTimeout(() => {
          void pollPaymentStatus(attempt + 1)
        }, POLL_INTERVAL_MS)
      } else if (!cancelled) {
        setCheckoutState('pending')
        toast.info(
          'Tu pago está siendo procesado por Mercado Pago. Tu membresía se actualizará en breve.',
        )
        clearQueryParam()
      }
    }

    void pollPaymentStatus(0)

    return () => {
      cancelled = true
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [paymentStatus, setSearchParams])

  return { checkoutState }
}
