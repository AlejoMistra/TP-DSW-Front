import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RoleRoute from './RoleRoute';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { AuthContextType } from '@/features/auth/context/authContextDefinition';

vi.mock('@/features/auth/hooks/useAuth', () => ({
  useAuth: vi.fn(),
}));

function renderWithRouter(initialPath: string, allow: ('ADMIN' | 'INSTRUCTOR' | 'MEMBER')[]) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/" element={<div>Login Page</div>} />
        <Route path="/forbidden" element={<div>Forbidden Page</div>} />
        <Route path="/activar-cuenta" element={<div>Activate Page</div>} />
        <Route
          path="/administrativo/menu"
          element={
            <RoleRoute allow={allow}>
              <div>Admin Secret</div>
            </RoleRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

function makeAuthState(overrides: Partial<AuthContextType>): AuthContextType {
  return {
    user: null,
    token: null,
    status: 'unauthenticated',
    sessionError: null,
    isAuthenticated: false,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
    activateAccount: vi.fn(),
    retrySession: vi.fn(),
    ...overrides,
  };
}

describe('RoleRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loader while auth status is loading (no false redirect on F5)', () => {
    vi.mocked(useAuth).mockReturnValue(
      makeAuthState({ status: 'loading', isLoading: true }),
    );

    renderWithRouter('/administrativo/menu', ['ADMIN']);

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  it('shows retry UI without granting access when sessionError is set', () => {
    const retrySession = vi.fn();
    vi.mocked(useAuth).mockReturnValue(
      makeAuthState({
        status: 'unauthenticated',
        sessionError: 'Error transitorio de red',
        retrySession,
      }),
    );

    renderWithRouter('/administrativo/menu', ['ADMIN']);

    expect(screen.getByText('Error transitorio de red')).toBeInTheDocument();
    expect(screen.queryByText('Admin Secret')).not.toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();

    screen.getByText('Reintentar').click();
    expect(retrySession).toHaveBeenCalledTimes(1);
  });

  it('redirects to login when unauthenticated', () => {
    vi.mocked(useAuth).mockReturnValue(makeAuthState({ status: 'unauthenticated' }));

    renderWithRouter('/administrativo/menu', ['ADMIN']);

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects a MEMBER navigating to an ADMIN route to /forbidden', () => {
    vi.mocked(useAuth).mockReturnValue(
      makeAuthState({
        status: 'authenticated',
        isAuthenticated: true,
        token: 'jwt',
        user: {
          id: 2,
          email: 'member@gym.com',
          role: 'MEMBER',
          accountStatus: 'ACTIVE',
          memberId: 1,
          instructorId: null,
        },
      }),
    );

    renderWithRouter('/administrativo/menu', ['ADMIN']);

    expect(screen.getByText('Forbidden Page')).toBeInTheDocument();
  });

  it('renders children when user role is allowed', () => {
    vi.mocked(useAuth).mockReturnValue(
      makeAuthState({
        status: 'authenticated',
        isAuthenticated: true,
        token: 'jwt',
        user: {
          id: 1,
          email: 'admin@gym.com',
          role: 'ADMIN',
          accountStatus: 'ACTIVE',
          memberId: null,
          instructorId: null,
        },
      }),
    );

    renderWithRouter('/administrativo/menu', ['ADMIN']);

    expect(screen.getByText('Admin Secret')).toBeInTheDocument();
  });
});
