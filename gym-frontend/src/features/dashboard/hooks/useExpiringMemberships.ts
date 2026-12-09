import { useCallback, useEffect, useState } from 'react';
import type { ExpiredMembershipItemData } from '../models/adminDashboard';
import { memberService } from '@/features/members/api/memberService';

function calculateDaysExpired(endDateStr?: string): number {
  if (!endDateStr) return 0;
  const match = endDateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return 0;
  const [, y, m, d] = match;
  const endDate = new Date(Number(y), Number(m) - 1, Number(d));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor(
    (today.getTime() - endDate.getTime()) / (1000 * 60 * 60 * 24),
  );
  return Math.max(0, diffDays);
}

function getInitials(name = '', surname = ''): string {
  const first = name.trim().charAt(0) || '';
  const second = surname.trim().charAt(0) || '';
  return (first + second).toUpperCase() || 'S';
}

async function fetchExpiredMembershipsList(): Promise<ExpiredMembershipItemData[]> {
  const allMembers = await memberService.getAllMembersWithMembership();

  const expiredMembers = allMembers.filter(
    (member) =>
      member.status === 'ACTIVE' &&
      member.membership?.status === 'EXPIRED',
  );

  return expiredMembers.map((member) => {
    const daysExpired = calculateDaysExpired(member.membership?.endDate);
    return {
      id: member.membership?.id ?? member.id,
      membershipId: member.membership?.id,
      memberId: member.id,
      memberName: `${member.name} ${member.surname}`.trim(),
      memberInitials: getInitials(member.name, member.surname),
      planName: member.membership?.membershipPlan?.name || 'Membresía',
      planDurationDays: member.membership?.membershipPlan?.durationDays,
      daysExpired,
      debtAmountArs: member.membership?.membershipPlan?.price || 0,
      isCritical: daysExpired > 0,
    };
  });
}

export function useExpiringMemberships() {
  const [items, setItems] = useState<ExpiredMembershipItemData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const mapped = await fetchExpiredMembershipsList();
      setItems(mapped);
      setTotalCount(mapped.length);
      setError(null);
    } catch {
      setError('Error al obtener membresías vencidas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        const mapped = await fetchExpiredMembershipsList();
        if (cancelled) return;
        setItems(mapped);
        setTotalCount(mapped.length);
        setError(null);
      } catch {
        if (!cancelled) {
          setError('Error al obtener membresías vencidas.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    items,
    totalCount,
    loading,
    error,
    refetch,
  };
}

export default useExpiringMemberships;
