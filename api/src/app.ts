import cookieParser from 'cookie-parser';
import { eq } from 'drizzle-orm';
import express from 'express';

import { db } from './db.js';
import { authRouter } from './routes/auth.js';
import { jobs } from './schema.js';
import { jobIdSchema, newJobSchema, validationError } from './validation.js';

export const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRouter);

app.get('/api/health', (_req, res) => {
  return res.json({ status: 'ok' });
});

app.get('/api/jobs', async (_req, res) => {
  const rows = await db.select().from(jobs);
  return res.json(rows);
});

app.post('/api/jobs', async (req, res) => {
  const result = newJobSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(validationError(result.error));
  }

  const [job] = await db.insert(jobs).values(result.data).returning();
  return res.status(201).json(job);
});

app.put('/api/jobs/:id', async (req, res) => {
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
    .where(eq(jobs.id, idResult.data))
    .returning();

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  return res.json(job);
});

app.delete('/api/jobs/:id', async (req, res) => {
  const result = jobIdSchema.safeParse(req.params.id);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid job id' });
  }

  const id = result.data;

  const rowsDeleted = await db.delete(jobs).where(eq(jobs.id, id)).returning();
  if (rowsDeleted.length === 0) {
    return res.status(404).json({ error: 'Job not found' });
  }

  return res.sendStatus(204);
});
