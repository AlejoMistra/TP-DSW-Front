import { Navigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import ActivateAccountForm from '@/features/auth/components/ActivateAccountForm';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getDefaultPathForRole } from '@/features/auth/models/auth';

export default function ActivateAccountPage() {
  const { status, user } = useAuth();

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          <p className="text-muted-foreground text-sm">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  if (status !== 'authenticated' || !user) {
    return <Navigate to="/" replace />;
  }

  if (user.accountStatus !== 'PENDING_ACTIVATION') {
    return <Navigate to={getDefaultPathForRole(user.role)} replace />;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-muted/20">
      <Card className="w-full max-w-md p-6 md:p-8 shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Primer Inicio de Sesión</CardTitle>
          <CardDescription>
            Para activar tu cuenta y acceder al gimnasio, definí tu nueva contraseña.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ActivateAccountForm />
        </CardContent>
      </Card>
    </div>
  );
}