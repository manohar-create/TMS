'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, setAuth } from '@/lib/api';

function AcceptInviteForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api<{ accessToken: string; user: any }>('/auth/accept-invite', {
        method: 'POST',
        json: { token, name, password },
      });
      setAuth(res.accessToken, res.user);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg items-center px-6" style={{ background: 'var(--hero-glow)' }}>
      <form className="surface w-full space-y-4 p-8 shadow-soft" onSubmit={onSubmit}>
        <h1 className="font-display text-3xl">Accept invitation</h1>
        <p className="text-sm muted">Create your password to join Nexus TMS.</p>
        <label className="block">
          <span className="label">Full name</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </label>
        {!token ? <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700">Missing invite token</div> : null}
        {error ? <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700">{error}</div> : null}
        <button className="btn-primary w-full" disabled={loading || !token}>
          {loading ? 'Creating account…' : 'Join workspace'}
        </button>
      </form>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense>
      <AcceptInviteForm />
    </Suspense>
  );
}
