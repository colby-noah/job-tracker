import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { app } from './app.js';
import { db } from './db.js';
import { jobs } from './schema.js';

describe('GET /api/health', () => {
  it('returns status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('GET /api/jobs', () => {
  beforeEach(async () => {
    await db.delete(jobs);
  });

  it('returns all jobs', async () => {
    const job: typeof jobs.$inferInsert = {
      title: 'Junior Software Developer',
      companyName: 'CHOAM',
      workModel: 'remote',
      experienceLevel: 'entry',
    };

    await db.insert(jobs).values(job);

    const res = await request(app).get('/api/jobs');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject([job]);
  });

  it('returns an empty array when there are no jobs', async () => {
    const res = await request(app).get('/api/jobs');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
