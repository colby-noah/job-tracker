import express from 'express';

import { db } from './db.js';
import { jobs } from './schema.js';

export const app = express();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/jobs', async (_req, res) => {
  const rows = await db.select().from(jobs);
  res.json(rows);
});
