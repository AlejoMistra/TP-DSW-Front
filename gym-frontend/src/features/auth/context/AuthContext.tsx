import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  AuthStatus,
  AuthUser,
  LoginCredentials,
} from '../models/auth';
import { authService } from '../api/authService';
import {
  AuthContext,
  TOKEN_KEY,
  type AuthContextType,
} from './authContextDefinition';

const LEGACY_USER_KEY = 'gym_auth_user';

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readStoredToken);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>(() =>
    token ? 'loading' : 'unauthenticated',
  );

  useEffect(() => {
    // Limpiar key legada si quedó persistida de versiones anteriores
    try {
      localStorage.removeItem(LEGACY_USER_KEY);
    } catch {
      // ignore storage errors
    }

    const storedToken = readStoredToken();
    if (!storedToken) {
      return;
    }

    let cancelled = false;

    const hydrateSession = async () => {
      try {
        const currentUser = await authService.getMe();
        if (cancelled) return;
        setUser(currentUser);
        setStatus('authenticated');
      } catch {
        if (cancelled) return;
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // ignore storage errors
        }
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
      }
    };

    void hydrateSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthUser> => {
    const response = await authService.login(credentials);

    localStorage.setItem(TOKEN_KEY, response.token);
    setToken(response.token);
    setUser(response.user);
    setStatus('authenticated');

    return response.user;
  }, []);

  const activateAccount = useCallback(async (newPassword: string) => {
    const response = await authService.activateAccount({ newPassword });

    localStorage.setItem(TOKEN_KEY, response.token);
    setToken(response.token);
    setUser(response.user);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(LEGACY_USER_KEY);
    } catch {
      // ignore storage errors
    }
    setToken(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const value: AuthContextType = {
    user,
    token,
    status,
    isAuthenticated: status === 'authenticated' && Boolean(token && user),
    isLoading: status === 'loading',
    login,
    logout,
    activateAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

