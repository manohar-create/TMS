"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { CheckSquare, Loader2 } from "lucide-react";

const DEMO = [
  { role: "Super Admin", email: "admin@tms.com" },
  { role: "Manager", email: "manager@tms.com" },
  { role: "Team Lead", email: "lead@tms.com" },
  { role: "Employee", email: "employee@tms.com" },
];

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("admin@tms.com");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Login failed");
      toast.success(`Welcome back, ${json.data.name}!`);
      router.push(params.get("from") || "/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 lg:flex lg:flex-col lg:justify-between lg:p-12 text-white">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 backdrop-blur">
            <CheckSquare className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">TMS</span>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">
            The single source of truth for every project.
          </h1>
          <p className="mt-4 max-w-md text-white/80">
            Centralized enterprise task management — projects, entities, teams and
            tasks connected across your organization, powered by automation and
            real-time collaboration.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {["Projects", "Kanban", "Analytics"].map((f) => (
              <div key={f} className="rounded-lg bg-white/10 p-3 text-sm backdrop-blur">
                {f}
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-white/60">
          Built for project implementation companies.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <CheckSquare className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold">TMS</span>
          </div>
          <h2 className="text-2xl font-bold">Sign in</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Enter your credentials to access your workspace.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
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
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--muted)] p-3">
            <p className="mb-2 text-xs font-medium text-[var(--muted-foreground)]">
              Demo accounts (password: password123)
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => {
                    setEmail(d.email);
                    setPassword("password123");
                  }}
                  className="rounded-md bg-[var(--card)] px-2 py-1.5 text-left text-xs transition hover:ring-1 hover:ring-[var(--ring)]"
                >
                  <div className="font-medium">{d.role}</div>
                  <div className="truncate text-[var(--muted-foreground)]">{d.email}</div>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium text-[var(--primary)] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>}>
      <LoginInner />
    </Suspense>
  );
}
