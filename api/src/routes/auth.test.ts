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
    const resFirst = await request(app)
      .post('/api/auth/register')
      .send(validUserReq);
    expect(resFirst.status).toBe(201);

    const resSecond = await request(app)
      .post('/api/auth/register')
      .send({ ...validUserReq, email: validUserReq.email.toUpperCase() });
    expect(resSecond.status).toBe(409);
    expect(resSecond.body).toHaveProperty('error');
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
