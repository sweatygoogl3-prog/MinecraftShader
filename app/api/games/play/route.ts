import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { runGame } from '@/lib/games';
import { db } from '@/lib/db';

const schema = z.object({
  game: z.enum(['blackjack', 'roulette', 'slots', 'coinflip']),
  bet: z.number().int().positive().max(100000),
  payload: z.record(z.unknown()).default({})
});

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: 'Invalid game payload' }, { status: 400 });

  const { game, bet, payload } = parsed.data;
  if (user.credits < bet) return NextResponse.json({ error: 'Insufficient credits' }, { status: 400 });

  const result = runGame({ game, bet, payload });

  const updated = db.updateUser(user.id, (u) => ({
    ...u,
    credits: u.credits + result.net,
    wins: u.wins + (result.outcome === 'win' ? 1 : 0),
    losses: u.losses + (result.outcome === 'loss' ? 1 : 0)
  }));

  if (!updated) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  db.addGameResult({ userId: user.id, game, bet, payout: result.payout, net: result.net, outcome: result.outcome, details: result.details });
  db.addTransaction({ userId: user.id, amount: result.net, type: result.net >= 0 ? 'credit' : 'debit', reason: `${game} (${result.outcome})`, balance: updated.credits });

  return NextResponse.json({ ...result, credits: updated.credits });
}
