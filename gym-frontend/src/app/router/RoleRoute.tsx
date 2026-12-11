import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { UserRole } from '@/features/auth/models/auth';

interface RoleRouteProps {
  children: ReactNode;
  allow: UserRole[];
}

export default function RoleRoute({ children, allow }: RoleRouteProps) {
  const { user, status } = useAuth();

  if (status === 'loading') {
    return <LoadingFallback />;
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.accountStatus === 'PENDING_ACTIVATION') {
    return <Navigate to="/activar-cuenta" replace />;
  }

  if (!allow.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Suspense fallback={<LoadingFallback />}>{children}</Suspense>;
}

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        <p className="text-muted-foreground text-sm">Cargando...</p>
      </div>
    </div>
  );
}
