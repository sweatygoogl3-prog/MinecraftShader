import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'dev-secret-change-me');
const TOKEN_NAME = 'casino_auth';

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createToken(userId: string) {
  return new SignJWT({ sub: userId }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(SECRET);
}

export async function verifyToken(token: string) {
  const verified = await jwtVerify(token, SECRET);
  return verified.payload.sub as string;
}

export async function setAuthCookie(userId: string) {
  const token = await createToken(userId);
  cookies().set(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function requireUser() {
  const token = cookies().get(TOKEN_NAME)?.value;
  if (!token) return null;

  try {
    const userId = await verifyToken(token);
    return db.findUserById(userId);
  } catch {
    return null;
  }
}
