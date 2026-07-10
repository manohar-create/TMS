'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const DEMO_ACCOUNTS = [
  { role: 'Super Admin', email: 'admin@acme.com' },
  { role: 'Manager', email: 'manager@acme.com' },
  { role: 'Team Lead', email: 'lead@acme.com' },
  { role: 'Employee', email: 'employeeA@acme.com' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@acme.com');
  const [password, setPassword] = useState('Password123!');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              T
            </div>
            <span className="text-lg font-bold">TaskFlow Enterprise</span>
          </div>

          <h1 className="text-2xl font-semibold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to your workspace to continue.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Real deployments authenticate via Microsoft Azure AD OAuth. Email/password sign-in is available for this
            demo environment.
          </p>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New company?{' '}
            <Link href="/register" className="font-medium text-primary hover:underline">
              Create a workspace
            </Link>
          </p>

          <Card className="mt-8 bg-muted/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Demo accounts</CardTitle>
              <CardDescription>Password for all: Password123!</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 pt-0">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => setEmail(acc.email)}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-left text-xs hover:border-primary hover:text-primary"
                >
                  <p className="font-semibold">{acc.role}</p>
                  <p className="text-muted-foreground">{acc.email}</p>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 lg:flex lg:items-center lg:justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_45%)]" />
        <div className="relative z-10 max-w-md px-10 text-white">
          <LayoutDashboard className="h-10 w-10 opacity-90" />
          <h2 className="mt-6 text-3xl font-bold leading-tight">
            One platform for every project, task and conversation.
          </h2>
          <p className="mt-4 text-sm text-white/80">
            Connect Outlook and Teams, automate implementation workflows, and give every manager, team lead and
            employee a single source of truth.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 text-sm">
            {['Kanban & Gantt', 'Real-time collaboration', 'Role-based access', 'AI task suggestions'].map((f) => (
              <div key={f} className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 backdrop-blur">
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
