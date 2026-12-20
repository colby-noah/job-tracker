import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import { type ReactNode, useState } from 'react';

import { JobForm } from './JobForm';
import { JobList } from './JobList';
import type { Job, NewJob } from './types';
import { useJobs } from './useJobs';

interface JobsPageProps {
  email: string;
  onLogout: () => Promise<void>;
}

export function JobsPage({ email, onLogout }: JobsPageProps) {
  const { jobs, loading, error, addJob, updateJob, deleteJob } = useJobs();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const handleAdd = async (job: NewJob) => {
    setSaveError(null);
    try {
      await addJob(job);
      setOpen(false);
      return true;
    } catch {
      setSaveError('Failed to add job.');
      return false;
    }
  };

  const handleDelete = async (id: number) => {
    setDeleteError(null);
    try {
      await deleteJob(id);
    } catch {
      setDeleteError('Failed to delete job.');
    }
  };

  const handleEdit = async (id: number, job: NewJob) => {
    setSaveError(null);
    try {
      await updateJob(id, job);
      setOpen(false);
      return true;
    } catch {
      setSaveError('Failed to edit job.');
      return false;
    }
  };

  const handleOpenEdit = (job: Job) => {
    setSaveError(null);
    setEditingJob(job);
    setOpen(true);
  };

  let content: ReactNode;
  if (loading) {
    content = (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  } else if (error) {
    content = <Alert severity="error">{error}</Alert>;
  } else if (jobs.length > 0) {
    content = (
      <JobList jobs={jobs} onDelete={handleDelete} onEdit={handleOpenEdit} />
    );
  } else {
    content = <Typography>No jobs yet.</Typography>;
  }

  return (
    <>
      <AppBar
        position="sticky"
        sx={{ borderBottom: 2, borderColor: 'primary.main' }}
      >
        <Toolbar>
          <Typography component="h1" variant="h6" sx={{ flexGrow: 1 }}>
            Job Tracker
          </Typography>
          <Button
            variant="outlined"
            color="inherit"
            sx={{ mr: 2 }}
            onClick={() => {
              setSaveError(null);
              setEditingJob(null);
              setOpen(true);
            }}
          >
            Add job
          </Button>
          <IconButton
            aria-label="Account"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
          >
            <Avatar sx={{ width: 32, height: 32 }}>
              {email[0].toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            open={menuAnchor !== null}
            onClose={() => setMenuAnchor(null)}
          >
            <MenuItem disabled>{email}</MenuItem>
            <MenuItem onClick={() => void onLogout()}>Log out</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ py: 3 }}>
        {deleteError && <Alert severity="error">{deleteError}</Alert>}
        {content}
        <Dialog
          fullWidth
          maxWidth="sm"
          open={open}
          onClose={() => setOpen(false)}
        >
          <DialogTitle component="h2" variant="h5">
            {editingJob ? 'Edit job' : 'Add job'}
          </DialogTitle>
          <DialogContent sx={{ p: 2 }}>
            <JobForm
              onSubmit={
                editingJob ? (job) => handleEdit(editingJob.id, job) : handleAdd
              }
              job={editingJob ?? undefined}
            />
            {saveError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {saveError}
              </Alert>
            )}
          </DialogContent>
        </Dialog>
      </Container>
    </>
  );
}
