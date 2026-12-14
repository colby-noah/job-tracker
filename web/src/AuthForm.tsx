import {
  Alert,
  Button,
  Container,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import type { SubmitEvent } from 'react';
import { useState } from 'react';

interface AuthFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string) => Promise<void>;
}

export function AuthForm({ onLogin, onRegister }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailMissing = email.trim() === '';
  const passwordMissing = password === '';

  const run = (action: () => Promise<void>) => {
    setError(null);
    setSubmitting(true);
    void action()
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Something went wrong.');
      })
      .finally(() => setSubmitting(false));
  };

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    setError(null);

    if (emailMissing || passwordMissing) {
      setError('Enter your email and password.');
      return;
    }

    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    const submit = mode === 'login' ? onLogin : onRegister;
    run(() => submit(email.trim(), password));
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Typography component="h1" variant="h4" align="center" sx={{ mb: 3 }}>
        Job Tracker
      </Typography>
      <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit}>
        <TextField
          id="email"
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          id="password"
          label="Password"
          type="password"
          required
          helperText={mode === 'register' ? 'At least 8 characters' : undefined}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <Alert severity="error">{error}</Alert>}
        <Button type="submit" variant="contained" disabled={submitting}>
          {mode === 'login' ? 'Log in' : 'Create account'}
        </Button>
        <Button
          variant="text"
          sx={{ textTransform: 'none' }}
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError(null);
          }}
        >
          {mode === 'login'
            ? 'Need an account? Register'
            : 'Have an account? Log in'}
        </Button>
        <Button
          variant="outlined"
          disabled={submitting}
          onClick={() =>
            run(() => onLogin('demo@tracker.example', 'demo-password'))
          }
        >
          Try the demo
        </Button>
      </Stack>
    </Container>
  );
}
