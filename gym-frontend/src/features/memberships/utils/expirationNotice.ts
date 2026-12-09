import { formatDate } from '@/shared/utils/formatDate';

export const EXPIRATION_NOTICE_COOLDOWN_MS = 48 * 60 * 60 * 1000;
export const EXPIRATION_NOTICE_MAX_DAYS = 5;

export function isNoticeInCooldown(lastSentAt?: string | null): boolean {
  if (!lastSentAt) return false;
  const parsed = new Date(lastSentAt);
  if (Number.isNaN(parsed.getTime())) return false;
  return Date.now() - parsed.getTime() < EXPIRATION_NOTICE_COOLDOWN_MS;
}

export function isMembershipExpiredDate(
  endDate?: string | null,
  status?: string,
): boolean {
  if (status === 'EXPIRED') return true;
  if (!endDate) return false;
  const parsed = new Date(endDate);
  if (Number.isNaN(parsed.getTime())) return false;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return parsed < startOfToday;
}

export function isWithinExpirationNoticeWindow(
  endDate?: string | null,
  status?: string,
  daysAhead = EXPIRATION_NOTICE_MAX_DAYS,
): boolean {
  if (status === 'EXPIRED') return true;
  if (!endDate) return false;
  const parsed = new Date(endDate);
  if (Number.isNaN(parsed.getTime())) return false;

  const endOfWindow = new Date();
  endOfWindow.setHours(0, 0, 0, 0);
  endOfWindow.setDate(endOfWindow.getDate() + daysAhead);
  endOfWindow.setHours(23, 59, 59, 999);

  return parsed <= endOfWindow;
}

export function getExpirationNoticeEligibility(params: {
  membershipId?: number;
  membershipStatus?: string;
  memberStatus?: string;
  endDate?: string | null;
  lastExpirationNoticeSentAt?: string | null;
}): { allowed: boolean; reason?: string } {
  if (!params.membershipId) {
    return {
      allowed: false,
      reason: 'El socio no posee una membresía registrada',
    };
  }

  if (params.memberStatus === 'INACTIVE') {
    return {
      allowed: false,
      reason: 'No se puede notificar a un socio inactivo',
    };
  }

  if (
    params.membershipStatus === 'CANCELLED' ||
    params.membershipStatus === 'INACTIVE'
  ) {
    return {
      allowed: false,
      reason: 'No se puede notificar a una membresía cancelada',
    };
  }

  if (!isWithinExpirationNoticeWindow(params.endDate, params.membershipStatus)) {
    return {
      allowed: false,
      reason: `Solo disponible cuando la membresía vence en los próximos ${EXPIRATION_NOTICE_MAX_DAYS} días o está vencida`,
    };
  }

  if (isNoticeInCooldown(params.lastExpirationNoticeSentAt)) {
    const sentDateLabel = formatDate(params.lastExpirationNoticeSentAt);
    return {
      allowed: false,
      reason: `Ya se envió un recordatorio el ${sentDateLabel}. Deben pasar 48 horas para reenviar.`,
    };
  }

  return { allowed: true };
}

