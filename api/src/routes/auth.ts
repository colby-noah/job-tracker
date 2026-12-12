import { hash } from '@node-rs/argon2';
import { DrizzleQueryError } from 'drizzle-orm';
import { Router } from 'express';

import { db } from '../db.js';
import { users } from '../schema.js';
import { registerSchema, validationError } from '../validation.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(validationError(result.error));
  }

  const { email, password } = result.data;
  const passwordHash = await hash(password);

  try {
    const [user] = await db
      .insert(users)
      .values({ email, passwordHash })
      .returning({ id: users.id, email: users.email });
    return res.status(201).json(user);
  } catch (err) {
    if (
      err instanceof DrizzleQueryError &&
      (err.cause as { code?: string })?.code === '23505'
    ) {
      return res.status(409).json({ error: 'Email is already registered.' });
    }
    throw err;
  }
});
