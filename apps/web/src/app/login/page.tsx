'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setAuth } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@nexus.local');
  const [password, setPassword] = useState('Admin@12345');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api<{ accessToken: string; user: any }>('/auth/login', {
        method: 'POST',
        json: { email, password },
      });
      setAuth(res.accessToken, res.user);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: 'var(--hero-glow)' }}>
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute bottom-10 right-0 h-80 w-80 rounded-full bg-orange-400/20 blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="animate-fadeUp">
          <p className="chip mb-5">Nexus TMS</p>
          <h1 className="max-w-xl font-display text-5xl leading-tight tracking-tight md:text-6xl">
            One system of record for every project delivery.
          </h1>
          <p className="mt-5 max-w-lg text-lg muted">
            Connect projects, entities, teams, Outlook, and Teams into a single enterprise task
            workspace built for implementation companies.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm muted">
            <span className="chip">Projects</span>
            <span className="chip">Entities</span>
            <span className="chip">Kanban</span>
            <span className="chip">Integrations</span>
          </div>
        </section>

        <section className="surface animate-fadeUp p-8 shadow-soft" style={{ animationDelay: '120ms' }}>
          <h2 className="font-display text-3xl">Sign in</h2>
          <p className="mt-2 text-sm muted">Use seeded demo credentials or your account.</p>

          <form className="mt-8 space-y-4" onSubmit={onSubmit}>
            <label className="block">
              <span className="label">Email</span>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error ? (
              <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-300">
                {error}
              </div>
            ) : null}
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Enter workspace'}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-[var(--line)] p-4 text-xs muted">
            <p className="font-semibold text-[var(--fg)]">Demo users</p>
            <p className="mt-2">admin@nexus.local / Admin@12345</p>
            <p>manager@nexus.local / Manager@123</p>
            <p>employee@nexus.local / Employee@123</p>
          </div>
        </section>
      </div>
    </div>
  );
}
