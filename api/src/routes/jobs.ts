import { and, eq } from 'drizzle-orm';
import { Router } from 'express';

import { db } from '../db.js';
import { jobs } from '../schema.js';
import { jobIdSchema, newJobSchema, validationError } from '../validation.js';

export const jobRouter = Router();

jobRouter.get('/', async (_req, res) => {
  const rows = await db
    .select()
    .from(jobs)
    .where(eq(jobs.userId, res.locals.userId));
  return res.json(rows);
});

jobRouter.post('/', async (req, res) => {
  const result = newJobSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(validationError(result.error));
  }

  const [job] = await db
    .insert(jobs)
    .values({ ...result.data, userId: res.locals.userId })
    .returning();
  return res.status(201).json(job);
});

jobRouter.put('/:id', async (req, res) => {
  const idResult = jobIdSchema.safeParse(req.params.id);
  if (!idResult.success) {
    return res.status(400).json({ error: 'Invalid job id' });
  }

  const bodyResult = newJobSchema.safeParse(req.body);
  if (!bodyResult.success) {
    return res.status(400).json(validationError(bodyResult.error));
  }

  const [job] = await db
    .update(jobs)
    .set(bodyResult.data)
    .where(and(eq(jobs.id, idResult.data), eq(jobs.userId, res.locals.userId)))
    .returning();

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  return res.json(job);
});

jobRouter.delete('/:id', async (req, res) => {
  const result = jobIdSchema.safeParse(req.params.id);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid job id' });
  }

  const id = result.data;

  const rowsDeleted = await db
    .delete(jobs)
    .where(and(eq(jobs.id, id), eq(jobs.userId, res.locals.userId)))
    .returning();

  if (rowsDeleted.length === 0) {
    return res.status(404).json({ error: 'Job not found' });
  }

  return res.sendStatus(204);
});
