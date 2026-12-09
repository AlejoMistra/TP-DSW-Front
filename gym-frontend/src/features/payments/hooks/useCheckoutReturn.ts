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

function getStoredPaymentId(): number | null {
  const storedPaymentId = sessionStorage.getItem(PENDING_PAYMENT_STORAGE_KEY)
  const parsedPaymentId = storedPaymentId ? Number(storedPaymentId) : null
  return parsedPaymentId &&
    Number.isInteger(parsedPaymentId) &&
    parsedPaymentId > 0
    ? parsedPaymentId
    : null
}

interface UseCheckoutReturnOptions {
  onApproved: () => Promise<void> | void
}

export function useCheckoutReturn({ onApproved }: UseCheckoutReturnOptions) {
  const [searchParams, setSearchParams] = useSearchParams()
  const paymentStatus = searchParams.get('payment_status')
  const externalReference = searchParams.get('external_reference')?.trim() || null
  const [checkoutState, setCheckoutState] = useState<CheckoutReturnState>(() =>
    (paymentStatus === 'success' || paymentStatus === 'pending') &&
    (getStoredPaymentId() !== null || externalReference !== null)
      ? 'verifying'
      : 'idle',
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

    const validPaymentId = getStoredPaymentId()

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

    if (paymentStatus !== 'success' && paymentStatus !== 'pending') {
      clearQueryParam()
      return
    }

    if (!validPaymentId && !externalReference) {
      if (oneShotHandledRef.current === 'unverified') return
      oneShotHandledRef.current = 'unverified'
      void Promise.resolve(onApprovedRef.current()).catch(() => undefined)
      toast.info(
        'Recibimos la operación desde Mercado Pago. Si el pago se acreditó, tu membresía se actualizará en breve.',
      )
      clearQueryParam()
      return
    }

    let cancelled = false
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    let resolvedPaymentId = validPaymentId

    const pollPaymentStatus = async (attempt: number) => {
      if (cancelled) return

      try {
        let status: string | undefined

        if (!resolvedPaymentId && externalReference) {
          const payments = await paymentService.getMyPayments()
          const matchedPayment = payments.find(
            (payment) => payment.externalReference === externalReference,
          )
          if (matchedPayment) {
            resolvedPaymentId = matchedPayment.id
          }
        }

        if (resolvedPaymentId) {
          const payment = await paymentService.getMyPaymentStatus(resolvedPaymentId)
          status = payment.status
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
          paymentStatus === 'pending'
            ? 'Tu pago quedó pendiente de acreditación. Te avisaremos en tu historial cuando se confirme.'
            : 'Tu pago está siendo procesado por Mercado Pago. Tu membresía se actualizará en breve.',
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
  }, [paymentStatus, externalReference, setSearchParams])

  return { checkoutState }
}
