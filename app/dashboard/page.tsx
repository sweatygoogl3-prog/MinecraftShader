'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/navbar';
import { GlassCard, NeonButton } from '@/components/ui';

type Me = { username: string; credits: number; wins: number; losses: number };
type Result = { outcome: string; net: number; details: string; credits: number };

type History = {
  games: Array<{ id: string; game: string; net: number; outcome: string; details: string; createdAt: string }>;
};

export default function DashboardPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [bet, setBet] = useState(50);
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<History['games']>([]);
  const [leaderboard, setLeaderboard] = useState<Array<{ username: string; credits: number }>>([]);

  async function refresh() {
    const [meRes, historyRes, lbRes] = await Promise.all([
      fetch('/api/user/me'),
      fetch('/api/history'),
      fetch('/api/leaderboard')
    ]);

    if (meRes.ok) setMe(await meRes.json());
    if (historyRes.ok) {
      const payload: History = await historyRes.json();
      setHistory(payload.games);
    }
    if (lbRes.ok) setLeaderboard(await lbRes.json());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function play(game: 'blackjack' | 'roulette' | 'slots' | 'coinflip', payload: Record<string, unknown>) {
    const res = await fetch('/api/games/play', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, bet, payload })
    });

    const data = await res.json();
    if (res.ok) {
      setResult(data);
      await refresh();
    } else {
      setResult({ outcome: 'error', net: 0, details: data.error, credits: me?.credits || 0 });
    }
  }

  return (
    <main className="mx-auto max-w-7xl p-6">
      <Navbar />
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Casino Lobby</h1>
        <div className="rounded-xl bg-white/10 px-4 py-2">Bet: <input className="ml-2 w-24 rounded bg-slate-900 p-1" type="number" value={bet} min={1} onChange={(e) => setBet(Number(e.target.value))} /></div>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <GlassCard>
          <h2 className="mb-2 text-xl font-semibold">🃏 Blackjack</h2>
          <p className="mb-3 text-sm text-slate-300">Dealer stands at 17. Actions are server-validated.</p>
          <div className="flex gap-2">
            <NeonButton onClick={() => play('blackjack', { actions: ['hit', 'stand'] })}>Hit + Stand</NeonButton>
            <NeonButton onClick={() => play('blackjack', { actions: ['stand'] })}>Stand</NeonButton>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-2 text-xl font-semibold">🎡 Roulette</h2>
          <div className="space-y-2">
            <NeonButton onClick={() => play('roulette', { type: 'red_black', selection: 'red' })}>Bet Red</NeonButton>
            <NeonButton onClick={() => play('roulette', { type: 'odd_even', selection: 'even' })}>Bet Even</NeonButton>
            <NeonButton onClick={() => play('roulette', { type: 'number', selection: 17 })}>Bet #17</NeonButton>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-2 text-xl font-semibold">🎰 Slots</h2>
          <p className="mb-3 text-sm text-slate-300">5 weighted reels, up to 20x multiplier.</p>
          <NeonButton onClick={() => play('slots', {})}>Spin Reels</NeonButton>
        </GlassCard>

        <GlassCard>
          <h2 className="mb-2 text-xl font-semibold">🪙 Coin Flip</h2>
          <div className="flex gap-2">
            <NeonButton onClick={() => play('coinflip', { pick: 'heads' })}>Heads</NeonButton>
            <NeonButton onClick={() => play('coinflip', { pick: 'tails' })}>Tails</NeonButton>
          </div>
        </GlassCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <GlassCard>
          <h3 className="font-semibold">Wallet</h3>
          <p className="text-2xl text-neon-cyan">{me?.credits ?? 0} credits</p>
          <p className="text-sm text-slate-300">{me?.wins ?? 0} wins / {me?.losses ?? 0} losses</p>
        </GlassCard>
        <GlassCard>
          <h3 className="font-semibold">Last Result</h3>
          {result ? (
            <>
              <p className="text-lg">{result.outcome.toUpperCase()} ({result.net >= 0 ? '+' : ''}{result.net})</p>
              <p className="text-sm text-slate-300">{result.details}</p>
            </>
          ) : <p className="text-sm text-slate-300">No rounds yet.</p>}
        </GlassCard>
        <GlassCard>
          <h3 className="font-semibold">Leaderboard</h3>
          <ol className="mt-2 space-y-1 text-sm">
            {leaderboard.map((p, i) => <li key={p.username}>{i + 1}. {p.username} — {p.credits}</li>)}
          </ol>
        </GlassCard>
      </div>

      <GlassCard className="mt-4">
        <h3 className="mb-2 font-semibold">Game History</h3>
        <div className="space-y-2 text-sm">
          {history.map((entry) => (
            <div key={entry.id} className="rounded-lg bg-white/5 p-2">
              <div className="font-medium">{entry.game} · {entry.outcome} · {entry.net >= 0 ? '+' : ''}{entry.net}</div>
              <div className="text-slate-300">{entry.details}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </main>
  );
}
