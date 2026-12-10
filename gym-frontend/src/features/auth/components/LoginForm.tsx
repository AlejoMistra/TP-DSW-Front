import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import { supportContact } from '@/config/support/supportContent';
import { useAuth } from '../hooks/useAuth';
import { getDefaultPathForRole } from '../models/auth';
import { loginSchema, type LoginFormValues } from '../models/authSchemas';
import { AlertCircle, Clock, KeyRound, Loader2, Mail, Phone } from 'lucide-react';

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  
  const {
    register,
    handleSubmit,
        formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  
  const onSubmit = async (data: LoginFormValues) => {
    setErrorMessage(null);

    try {
      const authUser = await login({ email: data.email, password: data.password });
      if (authUser.accountStatus === 'PENDING_ACTIVATION') {
        navigate('/activar-cuenta', { replace: true });
      } else {
        navigate(getDefaultPathForRole(authUser.role), { replace: true });
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setErrorMessage(err.response?.data?.message || 'Error al iniciar sesión');
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Ocurrió un error inesperado al iniciar sesión');
      }
    }
  };

  return (
    <>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMessage && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive flex items-start gap-2">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium">{errorMessage}</p>
            
          </div>
        </div>
      )}

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="ejemplo@gimnasio.com"
            autoComplete="email"
            disabled={isSubmitting}
            aria-invalid={!!errors.email}
            {...register('email')}
          />
          {errors.email && <FieldError>{errors.email.message}</FieldError>}
        </Field>

        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="password">Contraseña</FieldLabel>
            <button
              type="button"
              className="text-xs text-muted-foreground cursor-pointer hover:text-foreground hover:underline transition-colors"
              onClick={() => setForgotPasswordOpen(true)}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            disabled={isSubmitting}
            aria-invalid={!!errors.password}
            {...register('password')}
          />
          {errors.password && <FieldError>{errors.password.message}</FieldError>}
        </Field>

        <Field className="pt-2">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Iniciando sesión...
              </>
            ) : (
              'Ingresar'
            )}
          </Button>
        </Field>
        </FieldGroup>
      </form>

      <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="size-4" aria-hidden="true" />
              Recuperar contraseña
            </DialogTitle>
            <DialogDescription>
              Por seguridad, el restablecimiento de contraseñas se gestiona a través de la administración del gimnasio.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 rounded-lg border bg-muted/35 p-3.5 text-sm text-muted-foreground">
            <p>
              Acercate a recepción o comunicate con nuestro equipo indicando tu nombre y correo electrónico registrado:
            </p>
            <div className="space-y-1.5 text-foreground">
              <p className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{supportContact.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{supportContact.phone}</span>
              </p>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{supportContact.hours}</span>
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" onClick={() => setForgotPasswordOpen(false)}>
              Entendido
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
