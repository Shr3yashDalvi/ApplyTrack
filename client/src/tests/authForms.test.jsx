import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { useAuth } from '../hooks/auth-context.js';

vi.mock('../hooks/auth-context.js', () => ({
  useAuth: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('Login form validation', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({
      login: vi.fn(),
      register: vi.fn(),
    });
  });

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  it('keeps invalid login credentials as a form error', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockRejectedValue({
      response: { status: 401, data: { message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' } },
    });
    useAuth.mockReturnValue({ login, register: vi.fn() });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email'), 'alex@example.com');
    await user.type(screen.getByLabelText('Password'), 'WrongPass1');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(login).toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith('Invalid email or password');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });
});

describe('Registration form validation', () => {
  beforeEach(() => {
    useAuth.mockReturnValue({
      login: vi.fn(),
      register: vi.fn(),
    });
  });

  it('shows validation errors for incomplete registration', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Name must be at least 2 characters')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
  });
});
