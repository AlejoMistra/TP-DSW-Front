import { useState } from 'react'
import { Mail } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { membershipService } from '@/features/memberships/api/membershipService'
import {
  getExpirationNoticeEligibility,
  isMembershipExpiredDate,
} from '@/features/memberships/utils/expirationNotice'
import { formatDate } from '@/shared/utils/formatDate'

export interface SendNoticeTarget {
  membershipId: number
  memberName: string
  email: string
  planName: string
  endDate: string
  membershipStatus?: string
  memberStatus?: string
  lastExpirationNoticeSentAt?: string | null
}

interface SendNoticeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: SendNoticeTarget | null
  onSent?: () => Promise<void> | void
}

export function SendNoticeDialog({
  open,
  onOpenChange,
  target,
  onSent,
}: SendNoticeDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!target) return null

    const eligibility = getExpirationNoticeEligibility({
    membershipId: target.membershipId,
    membershipStatus: target.membershipStatus,
    memberStatus: target.memberStatus,
    endDate: target.endDate,
    lastExpirationNoticeSentAt: target.lastExpirationNoticeSentAt,
  })
  const isExpired = isMembershipExpiredDate(target.endDate, target.membershipStatus)

  const handleConfirm = async () => {
    if (!eligibility.allowed) return

    try {
      setIsSubmitting(true)
      const response = await membershipService.sendExpirationNotice(target.membershipId)
      onOpenChange(false)
      toast.success(
        response.simulated
          ? `Recordatorio enviado a ${response.email} (simulado en consola del servidor)`
          : `Recordatorio enviado a ${response.email}`,
      )
      void onSent?.()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Error al enviar el recordatorio',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting && !nextOpen) return
    onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="size-4" aria-hidden="true" />
            Enviar recordatorio de vencimiento
          </DialogTitle>
          <DialogDescription>
            Se enviará un correo electrónico al socio informando el estado de su membresía.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-lg border bg-muted/35 p-3.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Socio</span>
            <span className="font-medium text-right">{target.memberName}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium text-right break-all">{target.email}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Plan</span>
            <span className="font-medium text-right">{target.planName}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Vencimiento</span>
            <div className="flex items-center gap-2">
              <span className="font-medium">{formatDate(target.endDate)}</span>
              {isExpired && <Badge variant="outline">Vencida</Badge>}
            </div>
          </div>
          {target.lastExpirationNoticeSentAt && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Último aviso</span>
              <span className="font-medium">
                {formatDate(target.lastExpirationNoticeSentAt)}
              </span>
            </div>
          )}
        </div>

        {!eligibility.allowed && eligibility.reason && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
            {eligibility.reason}
          </div>
        )}

        <DialogFooter>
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
            onClick={handleConfirm}
            disabled={isSubmitting || !eligibility.allowed}
          >
            {isSubmitting ? 'Enviando...' : 'Enviar recordatorio'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SendNoticeDialog

