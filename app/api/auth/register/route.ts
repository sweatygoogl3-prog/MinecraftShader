import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { hashPassword, setAuthCookie } from '@/lib/auth';

const schema = z.object({ username: z.string().min(3).max(20), email: z.string().email(), password: z.string().min(8) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  const { username, email, password } = parsed.data;

  if (db.findUserByEmail(email) || db.findByUsername(username)) {
    return NextResponse.json({ error: 'Email or username already used' }, { status: 409 });
  }

  const user = db.createUser({ username, email, passwordHash: await hashPassword(password) });
  db.addTransaction({ userId: user.id, amount: 1000, type: 'credit', reason: 'Starting credits', balance: 1000 });
  await setAuthCookie(user.id);

  return NextResponse.json({ id: user.id, username: user.username, credits: user.credits });
}
