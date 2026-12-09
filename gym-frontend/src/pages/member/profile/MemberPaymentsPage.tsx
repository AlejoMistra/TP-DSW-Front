import { usePageTitle } from '@/shared/context/PageHeaderContext'
import PaymentHistoryList from '@/features/payments/components/PaymentHistoryList'
import { useMemberPayments } from '@/features/payments/hooks/useMemberPayments'
import BackButton from '@/shared/components/BackButton.tsx'

export default function MemberPaymentsPage() {
  usePageTitle('Historial de pagos')

  const {
    payments,
    loading,
    error,
  } = useMemberPayments()

  if (loading || error) {
    return (
      <div className="mx-auto w-full max-w-4xl">
        <PaymentHistoryList
          payments={payments}
          loading={loading}
          error={error}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <BackButton
          text="Volver"
          to="/socio/perfil"
        />
        <h1 className="text-2xl font-bold tracking-tight">
          Historial de pagos
        </h1>

        <p className="text-sm text-muted-foreground">
          Consultá los pagos realizados y los períodos cubiertos.
        </p>
      </div>

      <PaymentHistoryList
        payments={payments}
        loading={false}
        error={null}
      />
    </div>
  )
}