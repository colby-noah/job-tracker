import { Container, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { AddJobForm } from './AddJobForm';
import { JobList } from './JobList';
import type { Job } from './types';

export function App() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    fetch('/api/jobs')
      .then((res) => res.json())
      .then((data) => setJobs(data as Job[]));
  }, []);

  const handleAdd = (job: Job) => setJobs([...jobs, job]);

  return (
    <Container component="main" sx={{ py: 3 }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Job Tracker
      </Typography>
      <section>
        <Typography component="h2" variant="h5" gutterBottom>
          Saved Jobs
        </Typography>
        <JobList jobs={jobs} />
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
