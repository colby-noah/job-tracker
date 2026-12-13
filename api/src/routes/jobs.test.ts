import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { app } from '../app.js';
import { db } from '../db.js';
import { jobs } from '../schema.js';

beforeEach(async () => {
  await db.delete(jobs);
});

const validJob: typeof jobs.$inferInsert = {
  title: 'Junior Software Developer',
  companyName: 'CHOAM',
  workModel: 'remote',
  experienceLevel: 'entry',
};

describe('GET /api/jobs', () => {
  it('returns all jobs', async () => {
    await db.insert(jobs).values(validJob);

    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject([validJob]);
  });

  it('returns an empty array when there are no jobs', async () => {
    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('POST /api/jobs', () => {
  it('inserts a job', async () => {
    const res = await request(app).post('/api/jobs').send(validJob);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(validJob);
    expect(res.body).toHaveProperty('id', expect.any(Number));

    const rows = await db.select().from(jobs);
    expect(rows).toEqual([res.body]);
  });

  it.each([
    {
      name: 'empty title',
      body: { ...validJob, title: '' },
      field: 'title',
    },
    {
      name: 'bad experience level',
      body: { ...validJob, experienceLevel: 'novice' },
      field: 'experienceLevel',
    },
    {
      name: 'invalid salary range',
      body: { ...validJob, salaryMin: 160_000, salaryMax: 90_000 },
      field: 'salaryMax',
    },
  ])('rejects $name', async ({ body, field }) => {
    const res = await request(app).post('/api/jobs').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty(['fieldErrors', field]);

    const rows = await db.select().from(jobs);
    expect(rows).toEqual([]);
  });
});

describe('PUT /api/jobs/:id', () => {
  it('updates a job', async () => {
    const [job] = await db.insert(jobs).values(validJob).returning();

    const updatedJob = { ...validJob, title: 'Spice Analyst' };

    const res = await request(app).put(`/api/jobs/${job.id}`).send(updatedJob);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(updatedJob);
    expect(res.body).toHaveProperty('id', job.id);

    const rows = await db.select().from(jobs);
    expect(rows).toEqual([res.body]);
  });

  it('clears fields left out of the request body', async () => {
    const [job] = await db
      .insert(jobs)
      .values({ ...validJob, location: 'Arakis' })
      .returning();

    const res = await request(app).put(`/api/jobs/${job.id}`).send(validJob);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject(validJob);
    expect(res.body).toHaveProperty('id', job.id);

    const [row] = await db.select().from(jobs);
    expect(row.location).toBeNull();
  });

  it('returns 404 when the id does not exist', async () => {
    const res = await request(app).put('/api/jobs/999999').send(validJob);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).put('/api/jobs/abc').send(validJob);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for an invalid request body', async () => {
    const [job] = await db.insert(jobs).values(validJob).returning();

    const updatedJob = { ...validJob, title: '' };

    const res = await request(app).put(`/api/jobs/${job.id}`).send(updatedJob);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty(['fieldErrors', 'title']);

    const [row] = await db.select().from(jobs);
    expect(row).toEqual(job);
  });
});

describe('DELETE /api/jobs/:id', () => {
  it('deletes a job', async () => {
    const [job] = await db.insert(jobs).values(validJob).returning();

    const res = await request(app).delete(`/api/jobs/${job.id}`);
    expect(res.status).toBe(204);
    expect(await db.select().from(jobs)).toEqual([]);
  });

  it('returns 404 when the id does not exist', async () => {
    const res = await request(app).delete('/api/jobs/999999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).delete('/api/jobs/abc');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});
