'use client';

import { CheckSquare, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth-context';

const DEMO_ACCOUNTS = [
  { role: 'Super Admin', email: 'admin@taskflow.io' },
  { role: 'Manager', email: 'manager@taskflow.io' },
  { role: 'Team Lead', email: 'lead@taskflow.io' },
  { role: 'Employee', email: 'emma@taskflow.io' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e?: React.FormEvent, overrideEmail?: string) => {
    e?.preventDefault();
    setBusy(true);
    try {
      await login(overrideEmail ?? email, overrideEmail ? 'Password123!' : password);
    } catch (err: any) {
      toast.error(err.message ?? 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="hidden w-1/2 flex-col justify-between bg-sidebar p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500">
            <CheckSquare className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">TaskFlow</span>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight">
            One platform for every project, entity, task and team.
          </h1>
          <p className="max-w-md text-white/70">
            Centralized task management built for implementation companies — with automatic task
            capture from Outlook, Microsoft Teams, templates and Excel imports.
          </p>
        </div>
        <p className="text-sm text-white/40">© {new Date().getFullYear()} TaskFlow. Enterprise SaaS.</p>
      </div>

      {/* Form panel */}
      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-sm space-y-6">
          <div>
            <h2 className="text-2xl font-bold">Welcome back</h2>
            <p className="text-sm text-muted-foreground">Sign in to your workspace</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email" type="email" required value={email} placeholder="you@company.com"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password" type="password" required value={password} placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              Sign in
            </Button>
            <Button type="button" variant="outline" className="w-full" disabled title="Configure Azure AD credentials to enable">
              Sign in with Microsoft
            </Button>
          </form>

          <div className="rounded-lg border bg-muted/40 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Demo accounts — password: Password123!
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => submit(undefined, acc.email)}
                  disabled={busy}
                  className="rounded-md border bg-card px-2 py-1.5 text-left text-xs transition-colors hover:border-primary hover:text-primary"
                >
                  <span className="block font-medium">{acc.role}</span>
                  <span className="block truncate text-muted-foreground">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
