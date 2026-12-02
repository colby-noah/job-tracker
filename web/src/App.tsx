import {
  Alert,
  Box,
  CircularProgress,
  Container,
  Typography,
} from '@mui/material';
import { type ReactNode, useEffect, useState } from 'react';

import { AddJobForm } from './AddJobForm';
import { JobList } from './JobList';
import type { Job, NewJob } from './types';

export function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/jobs', { signal: AbortSignal.timeout(5000) })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load jobs.');
        return res.json();
      })
      .then((data) => setJobs(data as Job[]))
      .catch(() => setError('Could not load jobs. Try again later.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = (job: NewJob) => {
    setAddError(null);

    fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(job),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to add job.');
        return res.json();
      })
      .then((created) => setJobs((prev) => [...prev, created as Job]))
      .catch(() => setAddError('Failed to add job.'));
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
    content = <JobList jobs={jobs} />;
  } else {
    content = <Typography>No jobs yet. Add one below.</Typography>;
  }

  return (
    <Container component="main" sx={{ py: 3 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Job Tracker
      </Typography>
      <section>
        <Typography component="h2" variant="h5" gutterBottom>
          Saved Jobs
        </Typography>
        {content}
      </section>
      <section>
        <Typography component="h2" variant="h5" gutterBottom>
          Add Job
        </Typography>
        <AddJobForm onAdd={handleAdd} />
      </section>
    </Container>
  );
}
