import { Button, MenuItem, Stack, TextField } from '@mui/material';
import type { SubmitEvent } from 'react';
import { useState } from 'react';

import type { ExperienceLevel, NewJob, WorkModel } from './types';

interface AddJobFormProps {
  onAdd: (job: NewJob) => Promise<boolean>;
}

type JobFormValues = Record<keyof NewJob, string>;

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

export function AddJobForm({ onAdd }: AddJobFormProps) {
  const [values, setValues] = useState(emptyJobForm);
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
    };

    void onAdd(newJob).then((ok) => {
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
    >
      <TextField
        id="title"
        value={values.title}
        label="Title"
        variant="outlined"
        required
        error={showErrors && titleMissing}
        helperText={showErrors && titleMissing && 'Title is required.'}
        onChange={(e) => updateField('title', e.target.value)}
      />
      <TextField
        id="company"
        value={values.companyName}
        label="Company"
        variant="outlined"
        required
        error={showErrors && companyNameMissing}
        helperText={showErrors && companyNameMissing && 'Company is required.'}
        onChange={(e) => updateField('companyName', e.target.value)}
      />
      <TextField
        id="workModel"
        value={values.workModel}
        label="Work model"
        variant="outlined"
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
        variant="outlined"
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
        variant="outlined"
        onChange={(e) => updateField('location', e.target.value)}
      />
      <TextField
        id="postingUrl"
        value={values.postingUrl}
        label="Posting URL"
        type="url"
        variant="outlined"
        onChange={(e) => updateField('postingUrl', e.target.value)}
      />
      <Button variant="contained" type="submit">
        Submit
      </Button>
    </Stack>
  );
}
