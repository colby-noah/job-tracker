import { eq } from 'drizzle-orm';
import express from 'express';
import { z } from 'zod';

import { db } from './db.js';
import { jobs } from './schema.js';
import { jobIdSchema, newJobSchema } from './validation.js';

export const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/jobs', async (_req, res) => {
  const rows = await db.select().from(jobs);
  res.json(rows);
});

app.post('/api/jobs', async (req, res) => {
  const result = newJobSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(z.flattenError(result.error));
  }

  const [job] = await db.insert(jobs).values(result.data).returning();
  res.status(201).json(job);
});

app.put('/api/jobs/:id', async (req, res) => {
  const idResult = jobIdSchema.safeParse(req.params.id);
  if (!idResult.success) {
    return res.status(400).json(z.flattenError(idResult.error));
  }

  const bodyResult = newJobSchema.safeParse(req.body);
  if (!bodyResult.success) {
    return res.status(400).json(z.flattenError(bodyResult.error));
  }

  const [job] = await db
    .update(jobs)
    .set(bodyResult.data)
    .where(eq(jobs.id, idResult.data))
    .returning();

  if (!job) {
    return res.status(404).json({ error: 'No job found matching the id.' });
  }

  res.status(200).json(job);
});

app.delete('/api/jobs/:id', async (req, res) => {
  const result = jobIdSchema.safeParse(req.params.id);
  if (!result.success) {
    return res.status(400).json(z.flattenError(result.error));
  }

  const id = result.data;

  const rowsDeleted = await db.delete(jobs).where(eq(jobs.id, id)).returning();
  if (rowsDeleted.length === 0) {
    return res.sendStatus(404);
  }

  return res.sendStatus(204);
});
