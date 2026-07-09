'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Moon, Sun, LogOut } from 'lucide-react';
import { Sidebar } from './sidebar';
import { api, clearAuth, getStoredUser, AuthUser } from '@/lib/api';

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    const token = localStorage.getItem('tms_token');
    if (!token || !stored) {
      router.replace('/login');
      return;
    }
    setUser(stored);
    const theme = localStorage.getItem('tms_theme');
    const isDark = theme === 'dark';
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
    setReady(true);

    api('/auth/me').catch(() => {
      clearAuth();
      router.replace('/login');
    });
  }, [router]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem('tms_theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  }

  function logout() {
    clearAuth();
    router.replace('/login');
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--hero-glow)' }}>
        <div className="animate-pulseSoft font-display text-2xl">Loading Nexus…</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--hero-glow)' }}>
      <Sidebar userName={user?.name} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--line)] bg-[var(--bg-elevated)]/80 px-6 py-4 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] muted">Enterprise Workspace</p>
            <p className="font-display text-lg">Centralized delivery control</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip">{user?.role?.replace('_', ' ')}</span>
            <button className="btn-ghost" onClick={toggleTheme} aria-label="Toggle theme">
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="btn-ghost" onClick={logout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
