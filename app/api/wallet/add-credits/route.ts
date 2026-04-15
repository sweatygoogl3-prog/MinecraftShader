import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export async function POST() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const amount = 10000;
  const updated = db.updateUser(user.id, (u) => ({ ...u, credits: u.credits + amount }));
  if (!updated) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  db.addTransaction({ userId: user.id, amount, type: 'credit', reason: 'Simulated credit purchase', balance: updated.credits });
  return NextResponse.json({ credits: updated.credits });
}
