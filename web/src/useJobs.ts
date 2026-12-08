import { useEffect, useState } from 'react';

import type { Job, NewJob } from './types';

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await fetch('/api/jobs', {
          signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) throw new Error('Failed to load jobs.');

        const data = (await res.json()) as Job[];
        setJobs(data);
      } catch {
        setError('Could not load jobs. Try again later.');
      } finally {
        setLoading(false);
      }
    };

    void loadJobs();
  }, []);

  const addJob = async (job: NewJob) => {
    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify(job),
    });
    if (!res.ok) throw new Error('Failed to add job.');

    const created = (await res.json()) as Job;
    setJobs((prev) => [...prev, created]);
  };

  const deleteJob = async (id: number) => {
    const res = await fetch(`/api/jobs/${id}`, {
      method: 'DELETE',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error('Failed to delete job.');

    setJobs((prev) => prev.filter((job) => job.id !== id));
  };

  const updateJob = async (id: number, job: NewJob) => {
    const res = await fetch(`/api/jobs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify(job),
    });
    if (!res.ok) throw new Error('Failed to edit job.');

    const updated = (await res.json()) as Job;

    setJobs((prev) =>
      prev.map((existing) => (existing.id === id ? updated : existing)),
    );
  };

  return { jobs, loading, error, addJob, updateJob, deleteJob };
}
