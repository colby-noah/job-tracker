import express from 'express';
import { z } from 'zod';

import { db } from './db.js';
import { jobs } from './schema.js';
import { newJobSchema } from './validation.js';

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
