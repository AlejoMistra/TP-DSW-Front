import { useCallback, useEffect, useState } from 'react'

import { paymentService } from '@/features/payments/api/paymentService'
import type { Payment } from '@/features/payments/models/Payment'

async function fetchOrderedMembershipPayments(membershipId: number): Promise<Payment[]> {
  const paymentData = await paymentService.getAllByMembership(membershipId)
  return [...paymentData].sort(
    (firstPayment, secondPayment) =>
      new Date(secondPayment.paymentDate).getTime() -
      new Date(firstPayment.paymentDate).getTime(),
  )
}

export function useMembershipPayments(membershipId?: number) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loadedMembershipId, setLoadedMembershipId] = useState<number | null>(null)
  const [isRefetching, setIsRefetching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loading =
    isRefetching || (Boolean(membershipId) && loadedMembershipId !== membershipId)

  const refetch = useCallback(async () => {
    if (!membershipId) return

    setIsRefetching(true)
    setError(null)
    try {
      const orderedPayments = await fetchOrderedMembershipPayments(membershipId)
      setPayments(orderedPayments)
      setError(null)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Error al cargar el historial de pagos'
      setError(message)
    } finally {
      setLoadedMembershipId(membershipId)
      setIsRefetching(false)
    }
  }, [membershipId])

  useEffect(() => {
    if (!membershipId) return

    let cancelled = false

    const loadPayments = async () => {
      try {
        const orderedPayments = await fetchOrderedMembershipPayments(membershipId)
        if (cancelled) return
        setPayments(orderedPayments)
        setError(null)
      } catch (err) {
        if (cancelled) return
        const message =
          err instanceof Error
            ? err.message
            : 'Error al cargar el historial de pagos'
        setError(message)
      } finally {
        if (!cancelled) {
          setLoadedMembershipId(membershipId)
        }
      }
    }

    void loadPayments()

    return () => {
      cancelled = true
    }
  }, [membershipId])

  return {
    payments,
    loading,
    error,
    refetch,
  }
}
