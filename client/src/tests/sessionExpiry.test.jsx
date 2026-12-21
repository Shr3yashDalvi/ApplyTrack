import { render, screen, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../hooks/useAuth.jsx';
import { ProtectedRoute } from '../routes/ProtectedRoute.jsx';
import { expireSession, resetSessionExpiry } from '../api/session.js';
import { queryClient } from '../lib/queryClient.js';
import { fetchCsrf, getCurrentUser } from '../api/auth.js';

vi.mock('../api/auth.js', () => ({
  fetchCsrf: vi.fn(),
  getCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
}));

function renderProtectedApp() {
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<div>Private workspace</div>} />
            </Route>
            <Route path="/login" element={<div>Login screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('Session expiry handling', () => {
  beforeEach(() => {
    resetSessionExpiry();
    queryClient.clear();
    fetchCsrf.mockResolvedValue('csrf-token');
    getCurrentUser.mockResolvedValue({ id: 'user-1', name: 'Alex Morgan', email: 'alex@example.com' });
  });

  it('clears authenticated UI and redirects after a revoked session', async () => {
    renderProtectedApp();
    expect(await screen.findByText('Private workspace')).toBeInTheDocument();

    expireSession();

    expect(await screen.findByText('Login screen')).toBeInTheDocument();
    expect(screen.queryByText('Private workspace')).not.toBeInTheDocument();
  });

  it('does not repeat navigation when unauthorized responses arrive more than once', async () => {
    renderProtectedApp();
    expect(await screen.findByText('Private workspace')).toBeInTheDocument();

    expect(expireSession()).toBe(true);
    expect(expireSession()).toBe(false);

    await waitFor(() => {
      expect(screen.getByText('Login screen')).toBeInTheDocument();
    });
    expect(screen.getAllByText('Login screen')).toHaveLength(1);
  });
});
