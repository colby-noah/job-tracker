import { useEffect, useState } from 'react';

import type { User } from './types';

async function errorFrom(res: Response) {
  try {
    const { error } = (await res.json()) as { error: string };
    return new Error(error);
  } catch {
    return new Error('Something went wrong. Try again.');
  }
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch('/api/auth/me', {
          signal: AbortSignal.timeout(5000),
        });
        if (res.status === 401) return; // Not logged in: user stays null
        if (!res.ok) throw new Error('Could not check login.');

        setUser((await res.json()) as User);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    };

    void getUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw await errorFrom(res);

    setUser((await res.json()) as User);
  };

  const register = async (email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw await errorFrom(res);

    await login(email, password);
  };

  const logout = async () => {
    const res = await fetch('/api/auth/logout', {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error('Failed to log out.');

    setUser(null);
  };

  return { user, loading, error, login, register, logout };
}
