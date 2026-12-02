import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { memberService } from '@/features/members/api/memberService';
import type { ExtendedMember } from '@/features/members/models/ExtendedMember';
import type { MemberWithMembership } from '@/features/members/models/MemberWithMembership';

export function useMembers() {
  const [members, setMembers] = useState<ExtendedMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Estado para el modal de confirmación
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    member: ExtendedMember | null;
  }>({
    open: false,
    member: null,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchExtendedMembers = useCallback(async () => {
    const data = await memberService.getAllMembersWithMembership();
    return (data as MemberWithMembership[]).map((member) => ({
      ...member,
      plan: member.membership?.membershipPlan?.name || 'Plan no disponible',
      nextExpiration: member.membership?.endDate || member.createdAt,
      membershipId: member.membership?.id,
      membershipStatus:
        (member.membership?.status as ExtendedMember['membershipStatus']) ||
        member.status,
      lastExpirationNoticeSentAt:
        member.membership?.lastExpirationNoticeSentAt ?? null,
    }));
  }, []);

  useEffect(() => {
    let active = true;
    fetchExtendedMembers()
      .then((extendedMembers) => {
        if (active) setMembers(extendedMembers);
      })
      .catch((err) => {
        const errorMessage =
          err instanceof Error ? err.message : 'Error desconocido';
        toast.error(errorMessage);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchExtendedMembers]);

  const refreshMembers = useCallback(async () => {
    try {
      const extendedMembers = await fetchExtendedMembers();
      setMembers(extendedMembers);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Error desconocido';
      toast.error(errorMessage);
    }
  }, [fetchExtendedMembers]);

  // Abre el modal guardando el socio seleccionado
  const handleDelete = (id: number) => {
    const member = members.find((m) => m.id === id) || null;
    setDeleteConfirm({
      open: true,
      member,
    });
  };

  // Ejecuta la eliminación al confirmar en el modal
  const confirmDelete = async () => {
    if (!deleteConfirm.member) return;

    const { id } = deleteConfirm.member;

    try {
      setIsDeleting(true);
      await memberService.delete(id);
      toast.success('Miembro eliminado exitosamente');
      setMembers((prevMembers) => prevMembers.filter((m) => m.id !== id));
      setDeleteConfirm({ open: false, member: null });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Error al eliminar';
      toast.error(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const activeCount = members.filter((m) => m.status === 'ACTIVE').length;
  const inactiveCount = members.filter((m) => m.status === 'INACTIVE').length;
  const totalCount = members.length;

  return {
    members,
    loading,
    activeCount,
    inactiveCount,
    totalCount,
    handleDelete,
    deleteConfirm,
    setDeleteConfirm,
    confirmDelete,
    isDeleting,
    refreshMembers,
  };
}
