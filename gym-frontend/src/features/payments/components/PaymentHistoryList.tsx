import { Receipt } from 'lucide-react'

import MemberPaymentCard from '@/features/payments/components/MemberPaymentCard'
import type { Payment } from '@/features/payments/models/Payment'
import { cn } from '@/shared/utils/utils'

interface PaymentHistoryListProps {
  payments: Payment[]
  loading: boolean
  error: string | null
  emptyDescription?: string
  listClassName?: string
  compact?: boolean
}

export function PaymentHistoryList({
  payments,
  loading,
  error,
  emptyDescription = 'Cuando se registre un pago asociado a tu membresía, aparecerá en esta sección.',
  listClassName,
  compact = false,
}: PaymentHistoryListProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-border/70 bg-card/80 p-8 text-center">
        <p className="text-muted-foreground">
          Cargando historial de pagos...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card/80 p-8 text-center">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/50 p-12 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground">
          <Receipt className="size-7" />
        </div>

        <h2 className="text-lg font-bold">
          Todavía no hay pagos registrados
        </h2>

        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          {emptyDescription}
        </p>
      </div>
    )
  }

  return (
    <div className={cn('grid', compact ? 'gap-2.5' : 'gap-4', listClassName)}>
      {payments.map((payment) => (
        <MemberPaymentCard key={payment.id} payment={payment} compact={compact} />
      ))}
    </div>
  )
}

export default PaymentHistoryList
