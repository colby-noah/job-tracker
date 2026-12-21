import path from 'node:path';

import cookieParser from 'cookie-parser';
import express from 'express';

import { requireAuth } from './auth.js';
import { authRouter } from './routes/auth.js';
import { jobRouter } from './routes/jobs.js';

export const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRouter);
app.use('/api/jobs', requireAuth, jobRouter);

app.get('/api/health', (_req, res) => {
  return res.json({ status: 'ok' });
});

app.use(express.static(path.join(import.meta.dirname, '../../web/dist')));
