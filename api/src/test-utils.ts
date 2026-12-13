import request from 'supertest';
import { expect } from 'vitest';

import { app } from './app.js';

export const validUserReq = {
  email: 'gordon@blackmesa.example',
  password: 'crowbar123',
};

export async function registerUser() {
  const res = await request(app).post('/api/auth/register').send(validUserReq);
  expect(res.status).toBe(201);
  return (res.body as { id: string }).id;
}

export async function loginAgent() {
  const userId = await registerUser();
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(validUserReq);
  return { agent, userId };
}
