import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { routineService } from '../api/routineService';
import type { Routine, RoutineDifficulty } from '../models/Routine';

export function useRoutines(difficulty?: RoutineDifficulty) {
    const [routines, setRoutines] = useState<Routine[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteConfirm, setDeleteConfirm] = useState<{
        open: boolean;
        id: number | null;
    }>({
        open: false,
        id: null,
    });
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchRoutines = useCallback(async () => {
        try {
            setLoading(true);
            const data = await routineService.getAll(
                difficulty ? { difficulty } : undefined,
            );
            setRoutines(data);
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Error al cargar rutinas';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    }, [difficulty]);

    useEffect(() => {
        fetchRoutines();
    }, [fetchRoutines]);

    const handleDelete = (id: number) => {
        setDeleteConfirm({ open: true, id });
    };

    const confirmDelete = async () => {
        if (deleteConfirm.id === null) return;
        try {
            setIsDeleting(true);
            const routine = routines.find((r) => r.id === deleteConfirm.id);
            await routineService.delete(deleteConfirm.id, routine?.instructorId);
            toast.success('Rutina eliminada con éxito');
            setDeleteConfirm({ open: false, id: null });
            await fetchRoutines();
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Error al eliminar rutina';
            toast.error(msg);
        } finally {
            setIsDeleting(false);
        }
    };

    return {
        routines,
        loading,
        refetch: fetchRoutines,
        handleDelete,
        deleteConfirm,
        setDeleteConfirm,
        confirmDelete,
        isDeleting,
    };
}
