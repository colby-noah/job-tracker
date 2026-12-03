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

const requiredFields: Pick<NewJob, 'title' | 'companyName' | 'workModel'> = {
  title: 'Junior Netrunner',
  companyName: 'Arasaka Corporation',
  workModel: 'hybrid',
};

const optionalFields: Required<
  Omit<NewJob, 'title' | 'companyName' | 'workModel'>
> = {
  experienceLevel: 'entry',
  location: 'USA',
  postingUrl: 'https://example.com/jobs/netrunner',
  salaryMin: 40_000,
  salaryMax: 135_000,
  postedAt: '2026-12-01',
  appliedAt: '2026-12-02',
};

describe('AddJobForm', () => {
  it('calls onAdd with the entered values and clears the form', async () => {
    const { user, onAdd } = setup();

    await fillForm(user, requiredFields);
    await submitForm(user);

    expect(onAdd).toHaveBeenCalledWith(requiredFields);

    expect(screen.getByLabelText(/title/i)).toHaveValue('');
    expect(screen.getByLabelText(/company/i)).toHaveValue('');
    expect(
      screen.getByRole('combobox', { name: /work model/i }),
    ).not.toHaveTextContent('Hybrid');
  });

  it('keeps the values when saving fails', async () => {
    const { user, onAdd } = setup(false);

    await fillForm(user, requiredFields);
    await submitForm(user);

    expect(onAdd).toHaveBeenCalledWith(requiredFields);

    expect(screen.getByLabelText(/title/i)).toHaveValue(requiredFields.title);
    expect(screen.getByLabelText(/company/i)).toHaveValue(
      requiredFields.companyName,
    );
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

    await fillForm(user, requiredFields);

    await user.type(
      screen.getByLabelText(/location/i),
      optionalFields.location,
    );
    await user.type(
      screen.getByLabelText(/posting url/i),
      optionalFields.postingUrl,
    );
    await selectOption(
      user,
      /experience level/i,
      new RegExp(`^${optionalFields.experienceLevel}$`, 'i'),
    );
    await user.type(
      screen.getByLabelText(/min salary/i),
      String(optionalFields.salaryMin),
    );
    await user.type(
      screen.getByLabelText(/max salary/i),
      String(optionalFields.salaryMax),
    );
    await user.type(
      screen.getByLabelText(/posted date/i),
      optionalFields.postedAt,
    );
    await user.type(
      screen.getByLabelText(/applied date/i),
      optionalFields.appliedAt,
    );

    await submitForm(user);

    expect(onAdd).toHaveBeenCalledWith({
      ...requiredFields,
      ...optionalFields,
    });
  });
});
