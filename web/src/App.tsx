import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import { type ReactNode, useEffect, useState } from 'react';

import { JobForm } from './JobForm';
import { JobList } from './JobList';
import type { Job, NewJob } from './types';

export function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await fetch('/api/jobs', {
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) throw new Error('Failed to load jobs.');

        const data = (await res.json()) as Job[];
        setJobs(data);
      } catch {
        setError('Could not load jobs. Try again later.');
      } finally {
        setLoading(false);
      }
    };

    void loadJobs();
  }, []);

  const handleAdd = async (job: NewJob) => {
    setSaveError(null);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify(job),
      });
      if (!res.ok) throw new Error('Failed to add job.');

      const created = (await res.json()) as Job;
      setJobs((prev) => [...prev, created]);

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
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE',
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error('Failed to delete job.');

      setJobs((prev) => prev.filter((job) => job.id !== id));
    } catch {
      setDeleteError('Failed to delete job.');
    }
  };

  const handleEdit = async (id: number, job: NewJob) => {
    setSaveError(null);
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify(job),
      });
      if (!res.ok) throw new Error('Failed to edit job.');

      const updated = (await res.json()) as Job;

      setJobs((prev) =>
        prev.map((existing) => (existing.id === id ? updated : existing)),
      );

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
    <Container component="main" sx={{ py: 3 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Job Tracker
      </Typography>
      <section>
        <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
          <Typography component="h2" variant="h5">
            Saved jobs
          </Typography>
          <Button
            variant="contained"
            onClick={() => {
              setSaveError(null);
              setEditingJob(null);
              setOpen(true);
            }}
          >
            Add job
          </Button>
        </Stack>
        {deleteError && <Alert severity="error">{deleteError}</Alert>}
        {content}
      </section>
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
  );
}
