'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GlassCard, NeonButton } from '@/components/ui';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error || 'Registration failed');
      return;
    }

    router.push('/dashboard');
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center p-6">
      <GlassCard className="w-full">
        <h1 className="mb-4 text-2xl font-bold">Register</h1>
        <form className="space-y-3" onSubmit={onSubmit}>
          <input className="w-full rounded-xl bg-slate-900 p-3" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className="w-full rounded-xl bg-slate-900 p-3" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full rounded-xl bg-slate-900 p-3" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <NeonButton type="submit">Create Account</NeonButton>
        </form>
      </GlassCard>
    </main>
  );
}
