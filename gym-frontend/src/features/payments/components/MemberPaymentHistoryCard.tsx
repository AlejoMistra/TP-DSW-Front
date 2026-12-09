import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import PaymentHistoryList from '@/features/payments/components/PaymentHistoryList'
import type { Payment } from '@/features/payments/models/Payment'

interface MemberPaymentHistoryCardProps {
  payments: Payment[]
  loading: boolean
  error: string | null
}

export function MemberPaymentHistoryCard({
  payments,
  loading,
  error,
}: MemberPaymentHistoryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial de pagos</CardTitle>
        <CardDescription>
          Pagos registrados para la membresía del socio.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <PaymentHistoryList
          payments={payments}
          loading={loading}
          error={error}
          emptyDescription="Cuando se registre un pago asociado a esta membresía, aparecerá en esta sección."
          listClassName="max-h-96 overflow-y-auto pr-1"
          compact
        />
      </CardContent>
    </Card>
  )
}

export default MemberPaymentHistoryCard
