import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { MEMBERSHIP_STATUS, type Membership } from '@/features/memberships/models/Membership'
import type { MembershipPlan } from '@/features/membershipPlans/models/MembershipPlan'
import type { Member } from '@/features/members/models/Member'
import { PaymentRegistrationDialog } from '@/features/payments/components/PaymentForm'
import { ManageMembershipDialog } from '@/features/memberships/components/ManageMembershipDialog'
import { SendNoticeDialog } from '@/features/memberships/components/SendNoticeDialog'
import { getExpirationNoticeEligibility } from '@/features/memberships/utils/expirationNotice'
import { formatDate } from '@/shared/utils/formatDate'

interface MemberCurrentMembershipProps {
  member: Member
  membership: Membership
  plan: MembershipPlan | null
  onPaymentRegistered: () => Promise<void>
}

function isPastExpirationDate(endDate: string): boolean {
  const match = endDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const parsed = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(endDate)
  if (Number.isNaN(parsed.getTime())) return false
  parsed.setHours(0, 0, 0, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return parsed.getTime() < today.getTime()
}

export function MemberCurrentMembership({
  member,
  membership,
  plan,
  onPaymentRegistered,
}: MemberCurrentMembershipProps) {
  const [noticeDialogOpen, setNoticeDialogOpen] = useState(false)

  const membershipStatus = MEMBERSHIP_STATUS.find(status => status.id === membership.status)
  const membershipLabel = membershipStatus?.label || ''
  const membershipVariant = membershipStatus?.variant || 'default'
  const hasExpired = membership.status === 'EXPIRED' || isPastExpirationDate(membership.endDate)

  const eligibility = getExpirationNoticeEligibility({
    membershipId: membership.id,
    membershipStatus: membership.status,
    memberStatus: member.status,
    endDate: membership.endDate,
    lastExpirationNoticeSentAt: membership.lastExpirationNoticeSentAt,
  })

  return (
    <Card>
      <CardHeader className="flex w-full justify-between">
        <CardTitle className="text-lg font-bold">Membresía</CardTitle>

        <Badge className="px-4 py-3 text-md" variant={membershipVariant}>
          {membershipLabel}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-3xl font-semibold">
            {plan?.name ? `Plan ${plan.name}` : 'Plan no disponible'}
          </p>
          <p className="text-sm text-muted-foreground">
            {plan?.description || '-'}
          </p>
        </div>

        <div className="rounded-lg border bg-muted/35 p-3 space-y-2">
          <div className="mb-1 flex flex-col gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Activación</span>
              <span className="font-semibold">
                {formatDate(membership.startDate)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {hasExpired ? 'Venció el' : 'Próximo vencimiento'}
              </span>
              <span className="font-semibold">
                {formatDate(membership.endDate)}
              </span>
            </div>
            {membership.lastExpirationNoticeSentAt && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Último aviso</span>
                <span className="font-semibold">
                  {formatDate(membership.lastExpirationNoticeSentAt)}
                </span>
              </div>
            )}
          </div>
        </div>

        <ManageMembershipDialog membership={membership} onUpdated={onPaymentRegistered} />

        <div className="space-y-1.5">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={!eligibility.allowed}
            title={eligibility.reason}
            onClick={() => setNoticeDialogOpen(true)}
          >
            <Mail className="size-4" aria-hidden="true" />
            Enviar recordatorio
          </Button>
          {!eligibility.allowed && eligibility.reason && (
            <p className="text-xs text-muted-foreground">
              {eligibility.reason}
            </p>
          )}
        </div>

        {membership.status && plan && (
          <PaymentRegistrationDialog
            isEnabled={membership.status && membership.status == 'EXPIRED'}
            membershipId={membership.id}
            plan={plan}
            onPaymentRegistered={onPaymentRegistered}
          />
        )}

        <SendNoticeDialog
          open={noticeDialogOpen}
          onOpenChange={setNoticeDialogOpen}
          target={{
            membershipId: membership.id,
            memberName: `${member.name} ${member.surname}`,
            email: member.email,
            planName: plan?.name ?? 'Sin plan',
            endDate: membership.endDate,
            membershipStatus: membership.status,
            memberStatus: member.status,
            lastExpirationNoticeSentAt: membership.lastExpirationNoticeSentAt,
          }}
          onSent={onPaymentRegistered}
        />
      </CardContent>
    </Card >
  )
}

export default MemberCurrentMembership
