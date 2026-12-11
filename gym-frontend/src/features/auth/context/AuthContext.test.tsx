import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider } from './AuthContext';
import { TOKEN_KEY } from './authContextDefinition';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../api/authService';
import type { AuthUser } from '../models/auth';

vi.mock('../api/authService', () => ({
  authService: {
    login: vi.fn(),
    getMe: vi.fn(),
    activateAccount: vi.fn(),
  },
}));

const mockMember: AuthUser = {
  id: 10,
  email: 'socio@gym.com',
  role: 'MEMBER',
  accountStatus: 'ACTIVE',
  memberId: 5,
  instructorId: null,
};

function AuthConsumer() {
  const { status, user, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <span data-testid="role">{user?.role ?? 'none'}</span>
      <button
        type="button"
        onClick={() => void login({ email: 'socio@gym.com', password: 'secret' })}
      >
        login
      </button>
      <button type="button" onClick={logout}>
        logout
      </button>
    </div>
  );
}

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('starts unauthenticated when there is no token in localStorage', async () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
    });
    expect(authService.getMe).not.toHaveBeenCalled();
  });

  it('hydrates user in memory via /auth/me when a valid token exists and removes legacy gym_auth_user', async () => {
    localStorage.setItem(TOKEN_KEY, 'valid-jwt');
    localStorage.setItem('gym_auth_user', JSON.stringify({ role: 'admin' }));
    vi.mocked(authService.getMe).mockResolvedValue(mockMember);

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId('status')).toHaveTextContent('loading');

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });
    expect(screen.getByTestId('role')).toHaveTextContent('MEMBER');
    expect(localStorage.getItem('gym_auth_user')).toBeNull();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('valid-jwt');
  });

  it('clears token and transitions to unauthenticated when /auth/me fails (401)', async () => {
    localStorage.setItem(TOKEN_KEY, 'tampered-jwt');
    vi.mocked(authService.getMe).mockRejectedValue(new Error('401'));

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
    });
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(screen.getByTestId('role')).toHaveTextContent('none');
  });

  it('stores only gym_auth_token on login and clears state on logout', async () => {
    vi.mocked(authService.login).mockResolvedValue({
      token: 'fresh-jwt',
      user: mockMember,
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await act(async () => {
      screen.getByText('login').click();
    });

    await waitFor(() => {
      expect(screen.getByTestId('status')).toHaveTextContent('authenticated');
    });
    expect(localStorage.getItem(TOKEN_KEY)).toBe('fresh-jwt');
    expect(localStorage.getItem('gym_auth_user')).toBeNull();

    act(() => {
      screen.getByText('logout').click();
    });

    expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(screen.getByTestId('role')).toHaveTextContent('none');
  });
});
