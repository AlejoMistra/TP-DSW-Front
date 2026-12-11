import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { UserRole } from '@/features/auth/models/auth';

interface RoleRouteProps {
  children: ReactNode;
  allow: UserRole[];
}

export default function RoleRoute({ children, allow }: RoleRouteProps) {
  const { user, status, sessionError, retrySession, logout } = useAuth();

  if (status === 'loading') {
    return <LoadingFallback />;
  }

  if (sessionError) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background px-6 py-12 text-center">
        <div className="flex max-w-md flex-col items-center gap-4">
          <AlertCircle className="h-12 w-12 text-destructive" aria-hidden="true" />
          <h1 className="text-xl font-semibold">Error de conexión</h1>
          <p className="text-sm text-muted-foreground">{sessionError}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" onClick={() => void retrySession()}>
              <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
              Reintentar
            </Button>
            <Button type="button" variant="outline" onClick={logout}>
              Cerrar sesión
            </Button>
          </div>
        </div>
      </div>
    );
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
