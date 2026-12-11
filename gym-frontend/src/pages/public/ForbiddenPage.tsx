import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, House, ShieldAlert } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getDefaultPathForRole } from '@/features/auth/models/auth';

export default function ForbiddenPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const homePath = user ? getDefaultPathForRole(user.role) : '/';

  return (
    <section className="flex min-h-svh w-full flex-col items-center justify-center gap-6 bg-background px-6 py-12 text-center text-foreground">
      <div className="flex flex-col items-center gap-2">
        <ShieldAlert
          className="h-14 w-14 text-destructive"
          aria-hidden="true"
        />
        <p className="font-mono text-7xl font-bold tracking-tighter sm:text-8xl">
          403
        </p>
      </div>

      <div className="flex flex-col items-center gap-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Acceso denegado
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          No tenés permisos para acceder a esta sección. Si creés que se trata de
          un error, comunicate con la administración del gimnasio.
        </p>
      </div>

      <div className="flex flex-col items-center gap-2 sm:flex-row">
        <Button asChild className="w-full sm:w-auto">
          <Link to={homePath}>
            <House data-icon="inline-start" aria-hidden="true" />
            Volver a mi inicio
          </Link>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Volver a la página anterior
        </Button>
      </div>
    </section>
  );
}
