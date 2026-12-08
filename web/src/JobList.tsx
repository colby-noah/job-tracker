import { Grid } from '@mui/material';

import { JobCard } from './JobCard';
import type { Job } from './types';

interface JobListProps {
  jobs: Job[];
  onDelete: (id: number) => Promise<void>;
  onEdit: (job: Job) => void;
}

export function JobList({ jobs, onDelete, onEdit }: JobListProps) {
  return (
    <Grid
      container
      component="ul"
      spacing={3}
      sx={{ listStyle: 'none', p: 0, m: 0 }}
    >
      {jobs.map((job) => (
        <Grid component="li" size={{ xs: 12, sm: 6, md: 4 }} key={job.id}>
          <JobCard job={job} onDelete={onDelete} onEdit={onEdit} />
        </Grid>
      ))}
    </Grid>
  );
}
