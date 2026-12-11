import { createContext } from 'react';
import type { AuthStatus, AuthUser, LoginCredentials } from '../models/auth';

export const TOKEN_KEY = 'gym_auth_token';

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  status: AuthStatus;
  sessionError: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthUser>;
  logout: () => void;
  activateAccount: (newPassword: string) => Promise<void>;
  retrySession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
