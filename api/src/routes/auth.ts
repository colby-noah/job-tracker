import { hash, verify } from '@node-rs/argon2';
import { DrizzleQueryError, eq } from 'drizzle-orm';
import { CookieOptions, Router } from 'express';
import { jwtVerify, SignJWT } from 'jose';

import { db } from '../db.js';
import { users } from '../schema.js';
import { loginSchema, registerSchema, validationError } from '../validation.js';

export const authRouter = Router();

const notLoggedIn = { error: 'Not logged in.' };

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

// Signs a 7-day HS256 JWT whose subject is the user id
export function signToken(userId: string) {
  return new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
  return payload.sub;
}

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

authRouter.post('/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json(validationError(result.error));
  }

  const { email, password } = result.data;

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, email));
  if (!user || !(await verify(user.passwordHash, password))) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = await signToken(user.id);

  res.cookie('token', token, cookieOptions);
  return res.json({ id: user.id, email: user.email });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token', cookieOptions);
  return res.sendStatus(204);
});

authRouter.get('/me', async (req, res) => {
  const token = (req.cookies as Record<string, unknown>).token;
  if (typeof token !== 'string') {
    return res.status(401).json(notLoggedIn);
  }

  let userId: string | undefined;
  try {
    userId = await verifyToken(token);
  } catch {
    return res.status(401).json(notLoggedIn);
  }
  if (!userId) return res.status(401).json(notLoggedIn);

  const [user] = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.id, userId));
  if (!user) {
    return res.status(401).json(notLoggedIn);
  }

  return res.json(user);
});
