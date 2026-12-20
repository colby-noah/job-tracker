import { Alert, CircularProgress } from '@mui/material';

import { AuthForm } from './AuthForm';
import { JobsPage } from './JobsPage';
import { useAuth } from './useAuth';

export function App() {
  const { user, loading, error, login, register, logout } = useAuth();

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!user) return <AuthForm onLogin={login} onRegister={register} />;

  return <JobsPage email={user.email} onLogout={logout} />;
}
