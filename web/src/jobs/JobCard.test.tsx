import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { JobCard } from './JobCard';
import type { Job } from './types';

const job: Job = {
  id: 1,
  title: 'Spice Harvester Operator',
  companyName: 'CHOAM',
  workModel: 'onsite',
};

function setup() {
  const user = userEvent.setup();
  const onDelete = vi.fn().mockResolvedValue(undefined);
  const onEdit = vi.fn();

  render(<JobCard job={job} onDelete={onDelete} onEdit={onEdit} />);

  return { user, onDelete, onEdit };
}

function deleteJob(user: UserEvent) {
  return user.click(screen.getByRole('button', { name: /delete/i }));
}

function editJob(user: UserEvent) {
  return user.click(screen.getByRole('button', { name: /edit/i }));
}

describe('JobCard', () => {
  it('calls onDelete with the job id when Delete is clicked', async () => {
    const { user, onDelete } = setup();

    await deleteJob(user);

    expect(onDelete).toHaveBeenCalledWith(job.id);
  });

  it('does not call onDelete on render', () => {
    const { onDelete } = setup();

    expect(onDelete).not.toHaveBeenCalled();
  });

  it('calls onEdit with the job when Edit is clicked', async () => {
    const { user, onEdit } = setup();

    await editJob(user);

    expect(onEdit).toHaveBeenCalledWith(job);
  });
});
