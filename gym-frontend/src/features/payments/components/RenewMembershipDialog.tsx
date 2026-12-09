import { useState } from 'react'
import { CalendarDays, CreditCard, ExternalLink, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { paymentService } from '@/features/payments/api/paymentService'
import type { Membership } from '@/features/memberships/models/Membership'
import type { MembershipPlan } from '@/features/membershipPlans/models/MembershipPlan'
import { formatDate } from '@/shared/utils/formatDate'

export const PENDING_PAYMENT_STORAGE_KEY = 'mp_pending_payment_id'

interface RenewMembershipDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  membership: Membership
  plan: MembershipPlan
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount)
}

function computeEstimatedPeriod(membership: Membership, durationDays: number) {
  const now = new Date()
  const currentEnd = new Date(membership.endDate)
  const isActiveAndFuture =
    membership.status === 'ACTIVE' && currentEnd.getTime() > now.getTime()

  const periodStart = isActiveAndFuture ? new Date(currentEnd) : new Date(now)
  const periodEnd = new Date(periodStart)
  periodEnd.setDate(periodEnd.getDate() + durationDays)

  return { periodStart, periodEnd }
}

export function RenewMembershipDialog({
  open,
  onOpenChange,
  membership,
  plan,
}: RenewMembershipDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { periodStart, periodEnd } = computeEstimatedPeriod(
    membership,
    plan.durationDays,
  )

  const handleCheckout = async () => {
    try {
      setIsSubmitting(true)
      const result = await paymentService.createCheckoutOrder(plan.id)
      sessionStorage.setItem(
        PENDING_PAYMENT_STORAGE_KEY,
        String(result.paymentId),
      )
      window.location.assign(result.checkoutUrl)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar el pago con Mercado Pago',
      )
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Renovar Membresía</DialogTitle>
          <DialogDescription>
            Revisá el resumen de tu plan antes de continuar al checkout seguro de
            Mercado Pago.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="rounded-2xl border border-border/80 bg-muted/30 p-4 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Plan actual
                </p>
                <p className="text-lg font-bold text-foreground">
                  Plan {plan.name}
                </p>
                {plan.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {plan.description}
                  </p>
                )}
              </div>
              <p className="text-xl font-extrabold text-primary shrink-0">
                {formatPrice(plan.price)}
              </p>
            </div>

            <div className="border-t border-border/70 pt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="size-4" />
                  Nuevo período
                </span>
                <span className="font-semibold text-foreground">
                  {formatDate(periodStart)} - {formatDate(periodEnd)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CreditCard className="size-4" />
                  Medio de pago
                </span>
                <span className="font-semibold text-foreground">
                  Mercado Pago
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Serás redirigido a Mercado Pago para completar el pago. Al volver,
            confirmaremos la acreditación automáticamente.
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleCheckout}
            disabled={isSubmitting}
            className="gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Redirigiendo...
              </>
            ) : (
              <>
                Pagar con Mercado Pago
                <ExternalLink className="size-4" />
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
