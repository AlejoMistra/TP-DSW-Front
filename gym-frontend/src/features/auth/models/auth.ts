export type UserRole = 'ADMIN' | 'INSTRUCTOR' | 'MEMBER';

export type AccountStatus = 'PENDING_ACTIVATION' | 'ACTIVE' | 'SUSPENDED';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  memberId: number | null;
  instructorId: number | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface ActivateAccountInput {
  newPassword: string;
}

export interface ActivateAccountResponse {
  token: string;
  user: AuthUser;
  message: string;
}

export function getDefaultPathForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/administrativo/menu';
    case 'INSTRUCTOR':
      return '/instructor/inicio';
    case 'MEMBER':
      return '/socio/inicio';
    default:
      return '/';
  }
}
