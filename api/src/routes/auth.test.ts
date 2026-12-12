import { eq } from 'drizzle-orm';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { app } from '../app.js';
import { db } from '../db.js';
import { users } from '../schema.js';

beforeEach(async () => {
  await db.delete(users);
});

describe('POST /api/auth/register', () => {
  it('registers a new user', async () => {
    const email = 'gordon@blackmesa.example';
    const password = 'crowbar123';

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email, password });
    expect(res.status).toBe(201);

    const [row] = await db.select().from(users).where(eq(users.email, email));
    expect(row.passwordHash).not.toBe(password);
    expect(row.passwordHash).toMatch(/^\$argon2id\$/);

    expect(res.body).toHaveProperty('id', row.id);
    expect(res.body).toHaveProperty('email', row.email);
    expect(res.body).not.toHaveProperty('passwordHash');
  });
});
