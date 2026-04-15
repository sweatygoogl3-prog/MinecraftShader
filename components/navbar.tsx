'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { GlassCard, NeonButton } from '@/components/ui';

type Me = { username: string; credits: number };

export function Navbar() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch('/api/user/me').then(async (res) => {
      if (res.ok) setMe(await res.json());
    });
  }, []);

  return (
    <GlassCard className="mb-6 flex items-center justify-between">
      <div>
        <Link href="/" className="text-xl font-bold text-neon-cyan">
          Casino Lounge
        </Link>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <Link href="/dashboard">Lobby</Link>
        <Link href="/profile">Profile</Link>
        {me && <span className="rounded-full bg-white/10 px-3 py-1">{me.username} · {me.credits} credits</span>}
        <NeonButton
          onClick={async () => {
            await fetch('/api/wallet/add-credits', { method: 'POST' });
            window.location.reload();
          }}
        >
          +10,000 Sim Credits
        </NeonButton>
      </div>
    </GlassCard>
  );
}
