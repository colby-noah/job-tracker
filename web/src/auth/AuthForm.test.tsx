import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AuthForm } from './AuthForm';

function setup() {
  const user = userEvent.setup();
  const onLogin = vi.fn().mockResolvedValue(undefined);
  const onRegister = vi.fn().mockResolvedValue(undefined);

  render(<AuthForm onLogin={onLogin} onRegister={onRegister} />);

  return { user, onLogin, onRegister };
}

describe('AuthForm', () => {
  it('calls onLogin with the email and password', async () => {
    const { user, onLogin } = setup();

    await user.type(
      screen.getByLabelText(/email/i),
      ' gordon@blackmesa.example ',
    );
    await user.type(screen.getByLabelText(/password/i), 'crowbar123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(onLogin).toHaveBeenCalledWith(
      'gordon@blackmesa.example',
      'crowbar123',
    );
  });

  it('shows the error when login fails', async () => {
    const { user, onLogin } = setup();
    onLogin.mockRejectedValue(new Error('Invalid email or password.'));

    await user.type(
      screen.getByLabelText(/email/i),
      ' gordon@blackmesa.example ',
    );
    await user.type(screen.getByLabelText(/password/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(
      await screen.findByText('Invalid email or password.'),
    ).toBeInTheDocument();
  });

  it('does not register with a password shorter than 8 characters', async () => {
    const { user, onRegister } = setup();

    await user.click(
      screen.getByRole('button', { name: 'Need an account? Register' }),
    );
    await user.type(
      screen.getByLabelText(/email/i),
      ' gordon@blackmesa.example ',
    );
    await user.type(screen.getByLabelText(/password/i), 'short');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(onRegister).not.toHaveBeenCalled();
    expect(
      await screen.findByText('Password must be at least 8 characters.'),
    ).toBeInTheDocument();
  });

  it('logs in with the demo account', async () => {
    const { user, onLogin } = setup();

    await user.click(screen.getByRole('button', { name: 'Try the demo' }));

    expect(onLogin).toHaveBeenCalledWith(
      'demo@tracker.example',
      'demo-password',
    );
  });
});
