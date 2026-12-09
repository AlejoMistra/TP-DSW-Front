import {
  CalendarDays,
  CreditCard,
  Receipt,
} from 'lucide-react'

import { Badge } from '@/shared/components/ui/badge'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'

import type { Payment, PaymentStatus } from '@/features/payments/models/Payment'
import { formatDate } from '@/shared/utils/formatDate'

type MemberPaymentCardProps = {
  payment: Payment
  compact?: boolean
}

const paymentMethodLabels: Record<string, string> = {
  CREDIT_CARD: 'Tarjeta de crédito',
  DEBIT_CARD: 'Tarjeta de débito',
  TRANSFER: 'Transferencia',
  CASH: 'Efectivo',
  MERCADO_PAGO: 'Mercado Pago',
  OTHER: 'Otro',
}

const paymentStatusConfig: Record<
  PaymentStatus,
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  APPROVED: { label: 'Aprobado', variant: 'default' },
  PENDING: { label: 'Pendiente', variant: 'secondary' },
  REJECTED: { label: 'Rechazado', variant: 'destructive' },
  CANCELLED: { label: 'Cancelado', variant: 'outline' },
}

function formatPrice(amount: number | string) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(Number(amount))
}

function getPaymentMethodLabel(method: string) {
  return paymentMethodLabels[method] || method
}

export default function MemberPaymentCard({
  payment,
  compact = false,
}: MemberPaymentCardProps) {
  const statusInfo = payment.status ? paymentStatusConfig[payment.status] : null

  if (compact) {
    return (
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-border/70 bg-card/80 px-4 py-3 transition-colors sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Receipt className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate text-sm font-semibold">
                Pago realizado
              </p>
              {statusInfo && (
                <Badge variant={statusInfo.variant} className="px-1.5 py-0 text-[11px]">
                  {statusInfo.label}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatDate(payment.paymentDate)}
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Método de pago</p>
          <p className="truncate text-xs font-medium">
            {getPaymentMethodLabel(payment.method)}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Período cubierto</p>
          <p className="whitespace-nowrap text-xs font-medium">
            {formatDate(payment.periodStart)} - {formatDate(payment.periodEnd)}
          </p>
        </div>

        <p className="whitespace-nowrap text-sm font-bold tabular-nums text-primary sm:text-right">
          {formatPrice(payment.amount)}
        </p>
      </div>
    )
  }

  return (
    <Card className="border-border/70 bg-card/80 shadow-sm transition-all hover:border-primary/50 hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Receipt className="size-5" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg font-bold">
                Pago realizado
              </CardTitle>
              {statusInfo && (
                <Badge variant={statusInfo.variant} className="text-xs">
                  {statusInfo.label}
                </Badge>
              )}
            </div>

            <p className="text-sm text-muted-foreground">
              {formatDate(payment.paymentDate)}
            </p>
          </div>
        </div>

        <p className="text-lg font-bold text-primary">
          {formatPrice(payment.amount)}
        </p>
      </CardHeader>

      <CardContent className="grid gap-3 border-t pt-4 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <CreditCard className="size-4 text-muted-foreground" />

          <div>
            <p className="text-xs text-muted-foreground">
              Método de pago
            </p>

            <p className="text-sm font-medium">
              {getPaymentMethodLabel(payment.method)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays className="size-4 text-muted-foreground" />

          <div>
            <p className="text-xs text-muted-foreground">
              Período cubierto
            </p>

            <p className="text-sm font-medium">
              {formatDate(payment.periodStart)} -{' '}
              {formatDate(payment.periodEnd)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}