import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AddJobForm } from './AddJobForm';
import type { NewJob } from './types';

function setup(result = true) {
  const user = userEvent.setup();
  const onAdd = vi.fn().mockResolvedValue(result);

  render(<AddJobForm onAdd={onAdd} />);

  return { user, onAdd };
}

async function selectOption(user: UserEvent, label: RegExp, option: RegExp) {
  await user.click(screen.getByRole('combobox', { name: label }));
  await user.click(screen.getByRole('option', { name: option }));
}

async function fillForm(
  user: UserEvent,
  job: Pick<NewJob, 'title' | 'companyName' | 'workModel'>,
) {
  await user.type(screen.getByLabelText(/title/i), job.title);
  await user.type(screen.getByLabelText(/company/i), job.companyName);

  await selectOption(
    user,
    /work model/i,
    new RegExp(`^${job.workModel}$`, 'i'),
  );
}

function submitForm(user: UserEvent) {
  return user.click(screen.getByRole('button', { name: /submit/i }));
}

const validJob: Pick<NewJob, 'title' | 'companyName' | 'workModel'> = {
  title: 'Junior Netrunner',
  companyName: 'Arasaka Corporation',
  workModel: 'hybrid',
};

describe('AddJobForm', () => {
  it('calls onAdd with the entered values and clears the form', async () => {
    const { user, onAdd } = setup();

    await fillForm(user, validJob);
    await submitForm(user);

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        ...validJob,
        location: undefined,
        postingUrl: undefined,
        experienceLevel: undefined,
      }),
    );

    expect(screen.getByLabelText(/title/i)).toHaveValue('');
    expect(screen.getByLabelText(/company/i)).toHaveValue('');
    expect(
      screen.getByRole('combobox', { name: /work model/i }),
    ).not.toHaveTextContent('Hybrid');
  });

  it('keeps the values when saving fails', async () => {
    const { user, onAdd } = setup(false);

    await fillForm(user, validJob);
    await submitForm(user);

    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining(validJob));

    expect(screen.getByLabelText(/title/i)).toHaveValue(validJob.title);
    expect(screen.getByLabelText(/company/i)).toHaveValue(validJob.companyName);
    expect(
      screen.getByRole('combobox', { name: /work model/i }),
    ).toHaveTextContent('Hybrid');
  });

  it('shows errors and does not call onAdd when fields are empty', async () => {
    const { user, onAdd } = setup();

    await submitForm(user);

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.getByText('Company is required.')).toBeInTheDocument();
    expect(screen.getByText('Work model is required.')).toBeInTheDocument();

    expect(onAdd).not.toHaveBeenCalled();
  });

  it('treats whitespace-only input as empty', async () => {
    const { user, onAdd } = setup();

    await user.type(screen.getByLabelText(/title/i), '    ');
    await user.type(screen.getByLabelText(/company/i), '    ');

    await submitForm(user);

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.getByText('Company is required.')).toBeInTheDocument();

    expect(onAdd).not.toHaveBeenCalled();
  });

  it('does not call onAdd when workModel is missing', async () => {
    const { user, onAdd } = setup();

    await user.type(screen.getByLabelText(/title/i), 'Courier');
    await user.type(screen.getByLabelText(/company/i), 'Planet Express');

    await submitForm(user);

    expect(screen.getByText('Work model is required.')).toBeInTheDocument();

    expect(onAdd).not.toHaveBeenCalled();
  });

  it('sends optional fields', async () => {
    const { user, onAdd } = setup();

    await fillForm(user, validJob);

    const location = 'The Net';
    const postingUrl = 'https://example.com/jobs/netrunner';
    const experienceLevel = 'senior';

    await user.type(screen.getByLabelText(/location/i), location);
    await user.type(screen.getByLabelText(/posting url/i), postingUrl);
    await selectOption(
      user,
      /experience level/i,
      new RegExp(`^${experienceLevel}$`, 'i'),
    );

    await submitForm(user);

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        ...validJob,
        location,
        postingUrl,
        experienceLevel,
      }),
    );
  });
});
