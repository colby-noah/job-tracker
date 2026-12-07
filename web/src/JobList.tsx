import { Stack } from '@mui/material';

import { JobCard } from './JobCard';
import type { Job } from './types';

interface JobListProps {
  jobs: Job[];
  onDelete: (id: number) => Promise<void>;
  onEdit: (job: Job) => void;
}

export function JobList({ jobs, onDelete, onEdit }: JobListProps) {
  return (
    <Stack
      component="ul"
      direction="row"
      spacing={3}
      useFlexGap
      sx={{ flexWrap: 'wrap', listStyle: 'none', p: 0 }}
    >
      {jobs.map((job) => (
        <li key={job.id}>
          <JobCard job={job} onDelete={onDelete} onEdit={onEdit} />
        </li>
      ))}
    </Stack>
  );
}
