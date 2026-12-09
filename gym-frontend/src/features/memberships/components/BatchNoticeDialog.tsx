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
import type { BatchExpirationNoticeResponse } from '@/features/memberships/models/Membership'
import type { ExtendedMember } from '@/features/members/models/ExtendedMember'

interface BatchNoticeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'expiring' | 'selected'
  selectedMembers?: ExtendedMember[]
  onCompleted?: () => Promise<void> | void
}

const DEFAULT_DAYS_AHEAD = 5

export function BatchNoticeDialog({
  open,
  onOpenChange,
  mode,
  selectedMembers = [],
  onCompleted,
}: BatchNoticeDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<BatchExpirationNoticeResponse | null>(null)

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting && !nextOpen) return
    if (!nextOpen) {
      setResult(null)
    }
    onOpenChange(nextOpen)
  }

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true)
      const payload =
        mode === 'selected'
          ? { memberIds: selectedMembers.map((member) => member.id) }
          : { daysAhead: DEFAULT_DAYS_AHEAD }

      const response = await membershipService.sendBatchExpirationNotices(payload)
      setResult(response)
      await onCompleted?.()

      if (response.sent > 0) {
        toast.success(
          response.simulated
            ? `Se enviaron ${response.sent} recordatorios (simulados en consola del servidor)`
            : `Se enviaron ${response.sent} recordatorios por correo`,
        )
      } else {
        toast.info('No se enviaron nuevos recordatorios en este lote')
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Error al enviar los recordatorios en lote',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedCount = selectedMembers.length

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="size-4" aria-hidden="true" />
            {result
              ? 'Resultado del envío en lote'
              : mode === 'expiring'
                ? 'Notificar próximos a vencer'
                : 'Enviar recordatorios seleccionados'}
          </DialogTitle>
          <DialogDescription>
            {result
              ? 'Resumen de los recordatorios procesados.'
              : mode === 'expiring'
                ? `Se buscarán todos los socios activos cuya membresía vence en los próximos ${DEFAULT_DAYS_AHEAD} días.`
                : `Se procesarán los ${selectedCount} ${selectedCount === 1 ? 'socio seleccionado' : 'socios seleccionados'}.`}
          </DialogDescription>
        </DialogHeader>

        {!result ? (
          <>
            <div className="space-y-2 rounded-lg border bg-muted/35 p-3.5 text-sm text-muted-foreground">
              {mode === 'expiring' ? (
                <p>
                  Se enviará un correo electrónico a cada socio con cuota próxima a vencer.
                  Quienes ya hayan recibido un aviso en las últimas 48 horas serán omitidos automáticamente.
                </p>
              ) : (
                <p>
                  Se enviará un correo a los socios seleccionados cuya membresía venza en los próximos {DEFAULT_DAYS_AHEAD} días o ya esté vencida.
                  Los socios inactivos, cancelados, con vencimiento lejano o ya notificados en las últimas 48 horas serán omitidos.
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleConfirm}
                disabled={isSubmitting || (mode === 'selected' && selectedCount === 0)}
              >
                {isSubmitting ? 'Enviando...' : 'Enviar recordatorios'}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border bg-muted/35 p-3">
                  <p className="text-xs text-muted-foreground">Enviados</p>
                  <p className="text-xl font-semibold tabular-nums">{result.sent}</p>
                </div>
                <div className="rounded-lg border bg-muted/35 p-3">
                  <p className="text-xs text-muted-foreground">Omitidos (48h)</p>
                  <p className="text-xl font-semibold tabular-nums">{result.skipped}</p>
                </div>
                {result.ineligible > 0 && (
                  <div className="rounded-lg border bg-muted/35 p-3">
                    <p className="text-xs text-muted-foreground">No elegibles</p>
                    <p className="text-xl font-semibold tabular-nums">{result.ineligible}</p>
                  </div>
                )}
                {result.errors.length > 0 && (
                  <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3">
                    <p className="text-xs text-destructive">Errores</p>
                    <p className="text-xl font-semibold text-destructive tabular-nums">
                      {result.errors.length}
                    </p>
                  </div>
                )}
              </div>

              {result.simulated && (
                <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">Modo simulación</Badge>
                  <span>Sin SMTP configurado: los correos se imprimieron en la consola del servidor.</span>
                </div>
              )}

              {result.errors.length > 0 && (
                <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                  {result.errors.map((errMsg, index) => (
                    <p key={index}>{errMsg}</p>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" onClick={() => handleOpenChange(false)}>
                Cerrar
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default BatchNoticeDialog

