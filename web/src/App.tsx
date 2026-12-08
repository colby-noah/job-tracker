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
import { type ReactNode, useState } from 'react';

import { JobForm } from './JobForm';
import { JobList } from './JobList';
import type { Job, NewJob } from './types';
import { useJobs } from './useJobs';

export function App() {
  const { jobs, loading, error, addJob, updateJob, deleteJob } = useJobs();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);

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
