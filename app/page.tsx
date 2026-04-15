import Link from 'next/link';
import { GlassCard } from '@/components/ui';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <section className="py-16 text-center">
        <h1 className="mb-4 bg-gradient-to-r from-cyan-300 to-fuchsia-400 bg-clip-text text-5xl font-extrabold text-transparent">
          Casino Lounge
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-slate-300">
          A production-style, zero-money virtual casino demo. Play with simulated credits only. No withdrawals,
          cash-outs, or real-money value.
        </p>
        <div className="flex justify-center gap-4">
          <Link className="rounded-xl bg-cyan-300 px-5 py-3 font-bold text-slate-900" href="/register">
            Create Account
          </Link>
          <Link className="rounded-xl border border-white/30 px-5 py-3" href="/login">
            Login
          </Link>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {['Blackjack', 'Roulette', 'Slots', 'Coin Flip'].map((game) => (
          <GlassCard key={game}>
            <h3 className="text-lg font-semibold">{game}</h3>
            <p className="text-sm text-slate-300">Server-side validated game logic and cryptographic RNG.</p>
          </GlassCard>
        ))}
      </section>
    </main>
  );
}
