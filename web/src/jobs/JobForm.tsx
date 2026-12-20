import {
  Button,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import type { SubmitEvent } from 'react';
import { useState } from 'react';

import type { ExperienceLevel, Job, NewJob, WorkModel } from './types';

type JobFormValues = Record<keyof NewJob, string>;

interface JobFormProps {
  onSubmit: (job: NewJob) => Promise<boolean>;
  job?: Job;
}

const salaryFieldSx = {
  flex: 1,
  // Chrome, Safari, Edge, Opera
  '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': {
    WebkitAppearance: 'none',
    margin: 0,
  },
  // Firefox
  '& input[type=number]': {
    MozAppearance: 'textfield',
    appearance: 'textfield',
  },
};

const dollarSlotProps = {
  input: {
    startAdornment: <InputAdornment position="start">$</InputAdornment>,
  },
};

const emptyJobForm: JobFormValues = {
  title: '',
  companyName: '',
  workModel: '',
  experienceLevel: '',
  location: '',
  postingUrl: '',
  salaryMin: '',
  salaryMax: '',
  postedAt: '',
  appliedAt: '',
};

function optionalText(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function optionalNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined;

  const num = Number(value);
  return isNaN(num) ? undefined : num;
}

function toFormValues(job: Job): JobFormValues {
  return {
    companyName: job.companyName,
    title: job.title,
    workModel: job.workModel,
    experienceLevel: job.experienceLevel ?? '',
    location: job.location ?? '',
    postingUrl: job.postingUrl ?? '',
    salaryMin: job.salaryMin?.toString() ?? '',
    salaryMax: job.salaryMax?.toString() ?? '',
    postedAt: job.postedAt ?? '',
    appliedAt: job.appliedAt ?? '',
  };
}

export function JobForm({ onSubmit, job }: JobFormProps) {
  const [values, setValues] = useState(job ? toFormValues(job) : emptyJobForm);
  const [showErrors, setShowErrors] = useState(false);

  const updateField = (field: keyof JobFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const titleMissing = values.title.trim() === '';
  const companyNameMissing = values.companyName.trim() === '';
  const workModelMissing = values.workModel === '';

  const canSubmit = !titleMissing && !companyNameMissing && !workModelMissing;

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();

    if (!canSubmit) {
      setShowErrors(true);
      return;
    }

    const newJob: NewJob = {
      title: values.title.trim(),
      companyName: values.companyName.trim(),
      workModel: values.workModel as WorkModel,
      experienceLevel: optionalText(values.experienceLevel) as
        ExperienceLevel | undefined,
      location: optionalText(values.location),
      postingUrl: optionalText(values.postingUrl),
      salaryMin: optionalNumber(values.salaryMin),
      salaryMax: optionalNumber(values.salaryMax),
      postedAt: optionalText(values.postedAt),
      appliedAt: optionalText(values.appliedAt),
    };

    void onSubmit(newJob).then((ok) => {
      if (ok) {
        setShowErrors(false);
        setValues(emptyJobForm);
      }
    });
  };

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit}
      spacing={3}
      useFlexGap
      noValidate
      sx={{ pt: 1 }}
    >
      <TextField
        id="title"
        value={values.title}
        label="Title"
        required
        error={showErrors && titleMissing}
        helperText={showErrors && titleMissing && 'Title is required.'}
        onChange={(e) => updateField('title', e.target.value)}
      />
      <TextField
        id="company"
        value={values.companyName}
        label="Company"
        required
        error={showErrors && companyNameMissing}
        helperText={showErrors && companyNameMissing && 'Company is required.'}
        onChange={(e) => updateField('companyName', e.target.value)}
      />
      <TextField
        id="workModel"
        value={values.workModel}
        label="Work model"
        select
        required
        error={showErrors && workModelMissing}
        helperText={showErrors && workModelMissing && 'Work model is required.'}
        onChange={(e) => updateField('workModel', e.target.value)}
      >
        <MenuItem value="onsite">Onsite</MenuItem>
        <MenuItem value="hybrid">Hybrid</MenuItem>
        <MenuItem value="remote">Remote</MenuItem>
      </TextField>
      <TextField
        id="experienceLevel"
        value={values.experienceLevel}
        label="Experience level"
        select
        onChange={(e) => updateField('experienceLevel', e.target.value)}
      >
        <MenuItem value="">None</MenuItem>
        <MenuItem value="entry">Entry</MenuItem>
        <MenuItem value="mid">Mid</MenuItem>
        <MenuItem value="senior">Senior</MenuItem>
      </TextField>
      <TextField
        id="location"
        value={values.location}
        label="Location"
        onChange={(e) => updateField('location', e.target.value)}
      />
      <TextField
        id="postingUrl"
        value={values.postingUrl}
        label="Posting URL"
        type="url"
        onChange={(e) => updateField('postingUrl', e.target.value)}
      />
      <Stack direction="row" spacing={2}>
        <TextField
          id="salaryMin"
          value={values.salaryMin}
          label="Min salary"
          type="number"
          sx={salaryFieldSx}
          slotProps={dollarSlotProps}
          onChange={(e) => updateField('salaryMin', e.target.value)}
        />
        <TextField
          id="salaryMax"
          value={values.salaryMax}
          label="Max salary"
          type="number"
          sx={salaryFieldSx}
          slotProps={dollarSlotProps}
          onChange={(e) => updateField('salaryMax', e.target.value)}
        />
      </Stack>
      <Stack direction="row" spacing={2}>
        <TextField
          id="postedAt"
          value={values.postedAt}
          label="Posted date"
          type="date"
          sx={{ flex: 1 }}
          slotProps={{
            inputLabel: { shrink: true },
          }}
          onChange={(e) => updateField('postedAt', e.target.value)}
        />
        <TextField
          id="appliedAt"
          value={values.appliedAt}
          label="Applied date"
          type="date"
          sx={{ flex: 1 }}
          slotProps={{
            inputLabel: { shrink: true },
          }}
          onChange={(e) => updateField('appliedAt', e.target.value)}
        />
      </Stack>
      <Button variant="contained" type="submit">
        Submit
      </Button>
    </Stack>
  );
}
