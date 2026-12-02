export type MembershipStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
export type MembershipStatusBadgeVariant = 'default' | 'outline' | 'destructive';

export type Membership = {
  id: number;
  memberId: number;
  membershipPlanId: number;
  startDate: string;
  endDate: string;
  status: MembershipStatus;
  lastExpirationNoticeSentAt?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type SendExpirationNoticeResponse = {
  membershipId: number;
  memberName: string;
  email: string;
  sentAt: string;
  simulated: boolean;
};

export type BatchExpirationNoticeResponse = {
  totalFound: number;
  sent: number;
  skipped: number;
  ineligible: number;
  errors: string[];
  simulated: boolean;
};

export const MEMBERSHIP_STATUS = [
  { id: 'ACTIVE', label: 'Activa', variant: 'default' },
  { id: 'CANCELLED', label: 'Cancelada', variant: 'destructive' },
  { id: 'EXPIRED', label: 'Vencida', variant: 'outline' },
] as const satisfies ReadonlyArray<{
  id: MembershipStatus;
  label: string;
  variant: MembershipStatusBadgeVariant;
}>;
