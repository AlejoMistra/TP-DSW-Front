import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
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
const TRANSIENT_SESSION_ERROR =
  'No pudimos verificar tu sesión por un problema de conexión. Intentá nuevamente.';

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function isAuthRejectionError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) {
    return false;
  }
  const statusCode = error.response?.status;
  return statusCode === 401 || statusCode === 403;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readStoredToken);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>(() =>
    token ? 'loading' : 'unauthenticated',
  );
  const [sessionError, setSessionError] = useState<string | null>(null);

  // Invalida respuestas en vuelo (activateAccount / hydrateSession / login) si ocurre logout u otra transición
  const sessionGenerationRef = useRef(0);

  const hydrateSession = useCallback(async (generation: number) => {
    try {
      const currentUser = await authService.getMe();
      if (sessionGenerationRef.current !== generation) return;
      setUser(currentUser);
      setSessionError(null);
      setStatus('authenticated');
    } catch (error) {
      if (sessionGenerationRef.current !== generation) return;

      if (isAuthRejectionError(error)) {
        try {
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // ignore storage errors
        }
        setToken(null);
        setUser(null);
        setSessionError(null);
        setStatus('unauthenticated');
      } else {
        // Error transitorio (red / 5xx): conservar token sin otorgar acceso y permitir reintento
        setUser(null);
        setSessionError(TRANSIENT_SESSION_ERROR);
        setStatus('unauthenticated');
      }
    }
  }, []);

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

    const generation = ++sessionGenerationRef.current;
    void hydrateSession(generation);

    return () => {
      sessionGenerationRef.current += 1;
    };
  }, [hydrateSession]);

  const retrySession = useCallback(async () => {
    const storedToken = readStoredToken();
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setSessionError(null);
      setStatus('unauthenticated');
      return;
    }

    const generation = ++sessionGenerationRef.current;
    setToken(storedToken);
    setSessionError(null);
    setStatus('loading');
    await hydrateSession(generation);
  }, [hydrateSession]);

  const login = useCallback(async (credentials: LoginCredentials): Promise<AuthUser> => {
    const generation = ++sessionGenerationRef.current;
    const { token: newToken } = await authService.login(credentials);

    if (sessionGenerationRef.current !== generation) {
      throw new Error('Sesión cancelada');
    }

    localStorage.setItem(TOKEN_KEY, newToken);

    try {
      const currentUser = await authService.getMe();

      if (sessionGenerationRef.current !== generation) {
        localStorage.removeItem(TOKEN_KEY);
        throw new Error('Sesión cancelada');
      }

      setToken(newToken);
      setUser(currentUser);
      setSessionError(null);
      setStatus('authenticated');

      return currentUser;
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
      throw error;
    }
  }, []);

  const activateAccount = useCallback(async (newPassword: string) => {
    const generation = sessionGenerationRef.current;
    const { token: newToken } = await authService.activateAccount({ newPassword });

    // Si el usuario cerró sesión mientras la activación estaba en vuelo, descartar la respuesta
    if (sessionGenerationRef.current !== generation) {
      return;
    }

    localStorage.setItem(TOKEN_KEY, newToken);

    try {
      const currentUser = await authService.getMe();

      if (sessionGenerationRef.current !== generation) {
        localStorage.removeItem(TOKEN_KEY);
        return;
      }

      setToken(newToken);
      setUser(currentUser);
      setSessionError(null);
      setStatus('authenticated');
    } catch (error) {
      if (sessionGenerationRef.current === generation) {
        setToken(newToken);
      }
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    sessionGenerationRef.current += 1;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(LEGACY_USER_KEY);
    } catch {
      // ignore storage errors
    }
    setToken(null);
    setUser(null);
    setSessionError(null);
    setStatus('unauthenticated');
  }, []);

  const value: AuthContextType = {
    user,
    token,
    status,
    sessionError,
    isAuthenticated: status === 'authenticated' && Boolean(token && user),
    isLoading: status === 'loading',
    login,
    logout,
    activateAccount,
    retrySession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

