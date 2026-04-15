'use client';

import { useEffect, useState } from 'react';
import { Navbar } from '@/components/navbar';
import { GlassCard } from '@/components/ui';

type Profile = {
  username: string;
  email: string;
  credits: number;
  wins: number;
  losses: number;
  createdAt: string;
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetch('/api/user/me').then(async (res) => {
      if (res.ok) setProfile(await res.json());
    });
  }, []);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <Navbar />
      <GlassCard>
        <h1 className="mb-4 text-2xl font-bold">Profile</h1>
        {profile ? (
          <div className="grid gap-2 text-sm md:grid-cols-2">
            <p><strong>Username:</strong> {profile.username}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Credits:</strong> {profile.credits}</p>
            <p><strong>Record:</strong> {profile.wins}W / {profile.losses}L</p>
            <p><strong>Joined:</strong> {new Date(profile.createdAt).toLocaleString()}</p>
            <p><strong>Mode:</strong> Virtual credits only (no cash value)</p>
          </div>
        ) : <p>Loading...</p>}
      </GlassCard>
    </main>
  );
}
