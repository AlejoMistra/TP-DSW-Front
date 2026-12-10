import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { exerciseService } from '../api/exerciseService';
import type { Exercise } from '../models/Exercise';

export function useExercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    id: number | null;
  }>({
    open: false,
    id: null,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const loadExercises = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await exerciseService.getAllExercises();
        setExercises(data);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Error desconocido';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadExercises();
  }, []);

  const handleDelete = (id: number) => {
    setDeleteConfirm({ open: true, id });
  };

  const confirmDelete = async () => {
    if (deleteConfirm.id === null) return;

    try {
      setIsDeleting(true);
      await exerciseService.delete(deleteConfirm.id);
      toast.success('Ejercicio eliminado exitosamente');
      setExercises((prev) => prev.filter((e) => e.id !== deleteConfirm.id));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Error al eliminar';
      toast.error(errorMessage);
    } finally {
      setIsDeleting(false);
      setDeleteConfirm({ open: false, id: null });
    }
  };

  return {
    exercises,
    loading,
    error,
    handleDelete,
    deleteConfirm,
    setDeleteConfirm,
    confirmDelete,
    isDeleting,
    refetch: async () => {
      try {
        const data = await exerciseService.getAllExercises();
        setExercises(data);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error al cargar');
      }
    },
  };
}
