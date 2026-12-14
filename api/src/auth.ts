import type { NextFunction, Request, Response } from 'express';
import { jwtVerify, SignJWT } from 'jose';

declare module 'express-serve-static-core' {
  interface Locals {
    userId: string;
  }
}

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) throw new Error('JWT_SECRET is not set');
const secret = new TextEncoder().encode(jwtSecret);

export const notLoggedIn = { error: 'Not logged in.' };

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

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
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

  res.locals.userId = userId;
  next();
}
