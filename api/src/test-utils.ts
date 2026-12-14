import request from 'supertest';
import { expect } from 'vitest';

import { app } from './app.js';

export const validUserReq = {
  email: 'gordon@blackmesa.example',
  password: 'crowbar123',
};

export const otherUserReq = {
  email: 'chell@aperture.example',
  password: 'portal-gun',
};

export async function registerUser(user = validUserReq) {
  const res = await request(app).post('/api/auth/register').send(user);
  expect(res.status).toBe(201);
  return (res.body as { id: string }).id;
}

export async function loginAgent(user = validUserReq) {
  const userId = await registerUser(user);
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(user);
  return { agent, userId };
}
