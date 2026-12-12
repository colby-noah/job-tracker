import { eq } from 'drizzle-orm';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { app } from '../app.js';
import { db } from '../db.js';
import { users } from '../schema.js';

beforeEach(async () => {
  await db.delete(users);
});

const validUserReq = {
  email: 'gordon@blackmesa.example',
  password: 'crowbar123',
};

async function registerUser() {
  const res = await request(app).post('/api/auth/register').send(validUserReq);
  expect(res.status).toBe(201);
}

async function loginAgent() {
  await registerUser();
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send(validUserReq);
  return agent;
}

describe('POST /api/auth/register', () => {
  it('registers a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUserReq);
    expect(res.status).toBe(201);

    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.email, validUserReq.email));
    expect(row.passwordHash).not.toBe(validUserReq.password);
    expect(row.passwordHash).toMatch(/^\$argon2id\$/);

    expect(res.body).toHaveProperty('id', row.id);
    expect(res.body).toHaveProperty('email', row.email);
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  it('returns 409 on duplicate emails', async () => {
    await registerUser();

    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUserReq, email: validUserReq.email.toUpperCase() });
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('error');
  });

  it.each([
    {
      name: 'password too short',
      body: { ...validUserReq, password: 'short' },
      field: 'password',
    },
    {
      name: 'missing password',
      body: { email: validUserReq.email },
      field: 'password',
    },
    {
      name: 'bad email',
      body: { ...validUserReq, email: 'not-an-email' },
      field: 'email',
    },
  ])('rejects $name', async ({ body, field }) => {
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body).toHaveProperty(['fieldErrors', field]);

    const rows = await db.select().from(users);
    expect(rows).toEqual([]);
  });
});

describe('POST /api/auth/login', () => {
  const invalidCredentials = { error: 'Invalid email or password.' };

  it('logs a user in', async () => {
    await registerUser();

    const res = await request(app).post('/api/auth/login').send(validUserReq);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('email');

    const [cookie] = res.get('Set-Cookie') ?? [];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toContain('HttpOnly');
  });

  it('returns 401 on wrong password', async () => {
    await registerUser();

    const res = await request(app)
      .post('/api/auth/login')
      .send({ ...validUserReq, password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.body).toEqual(invalidCredentials);
  });

  it('returns 401 on unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send(validUserReq);
    expect(res.status).toBe(401);
    expect(res.body).toEqual(invalidCredentials);
  });
});

describe('POST /api/auth/logout', () => {
  it('logs a user out', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(204);

    const [cookie] = res.get('Set-Cookie') ?? [];
    expect(cookie).toMatch(/^token=;/);
    expect(cookie).toContain('Expires=Thu, 01 Jan 1970');
  });
});

describe('GET /api/auth/me', () => {
  it('returns details for a logged in user', async () => {
    const agent = await loginAgent();

    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('email', validUserReq.email);
  });

  it('returns 401 without a cookie', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 401 after logout', async () => {
    const agent = await loginAgent();
    await agent.post('/api/auth/logout');

    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error');
  });
});
