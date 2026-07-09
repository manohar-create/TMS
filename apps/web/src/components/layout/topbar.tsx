'use client';

import {
  Bell, Building2, CheckCheck, ClipboardList, FolderKanban, LogOut,
  Moon, Search, Sun, User as UserIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown';
import { api, getToken } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { cn, relativeTime } from '@/lib/utils';

export function Topbar() {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();

  // ── Global search ──
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) { setResults(null); return; }
    const t = setTimeout(() => {
      api(`/search?q=${encodeURIComponent(query)}`).then(setResults).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // ── Notifications (Socket.IO real-time) ──
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef<Socket | null>(null);

  const loadNotifications = useCallback(() => {
    api('/notifications').then(setNotifications).catch(() => {});
    api<{ count: number }>('/notifications/unread-count').then((r) => setUnread(r.count)).catch(() => {});
  }, []);

  useEffect(() => {
    loadNotifications();
    const token = getToken();
    if (!token) return;
    const socket = io({ path: '/socket.io', auth: { token }, transports: ['websocket', 'polling'] });
    socket.on('notification', (n: any) => {
      setNotifications((prev) => [n, ...prev].slice(0, 50));
      setUnread((c) => c + 1);
      toast(n.title, { description: n.body });
    });
    socketRef.current = socket;
    return () => { socket.disconnect(); };
  }, [loadNotifications]);

  const markAllRead = async () => {
    await api('/notifications/read-all', { method: 'PATCH' });
    setUnread(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const openNotification = async (n: any) => {
    if (!n.read) {
      api(`/notifications/${n.id}/read`, { method: 'PATCH' }).catch(() => {});
      setUnread((c) => Math.max(0, c - 1));
    }
    if (n.link) router.push(n.link);
  };

  const goto = (path: string) => {
    setSearchOpen(false);
    setQuery('');
    router.push(path);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur md:px-6">
      {/* Search */}
      <div ref={searchRef} className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onFocus={() => setSearchOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setSearchOpen(true); }}
          placeholder="Search projects, tasks, people, entities…"
          className="h-9 w-full rounded-lg border bg-card pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {searchOpen && results && (
          <div className="absolute top-11 z-50 max-h-96 w-full overflow-y-auto rounded-lg border bg-popover p-2 shadow-lg scrollbar-thin animate-fade-in">
            {(['projects', 'tasks', 'users', 'entities'] as const).every((k) => results[k]?.length === 0) && (
              <p className="p-3 text-sm text-muted-foreground">No results for “{query}”</p>
            )}
            {results.projects?.length > 0 && (
              <SearchGroup label="Projects">
                {results.projects.map((p: any) => (
                  <SearchItem key={p.id} icon={<FolderKanban className="h-4 w-4" style={{ color: p.color }} />}
                    title={p.name} meta={`${p.code} · ${p.country ?? ''}`} onClick={() => goto(`/projects/${p.id}`)} />
                ))}
              </SearchGroup>
            )}
            {results.tasks?.length > 0 && (
              <SearchGroup label="Tasks">
                {results.tasks.map((t: any) => (
                  <SearchItem key={t.id} icon={<ClipboardList className="h-4 w-4 text-muted-foreground" />}
                    title={t.title} meta={`TF-${t.taskNumber} · ${t.project?.name ?? 'No project'}`} onClick={() => goto(`/tasks/${t.id}`)} />
                ))}
              </SearchGroup>
            )}
            {results.users?.length > 0 && (
              <SearchGroup label="People">
                {results.users.map((u: any) => (
                  <SearchItem key={u.id} icon={<Avatar name={u.name} size="xs" />}
                    title={u.name} meta={`${u.email} · ${u.department ?? ''}`} onClick={() => goto('/people')} />
                ))}
              </SearchGroup>
            )}
            {results.entities?.length > 0 && (
              <SearchGroup label="Entities">
                {results.entities.map((en: any) => (
                  <SearchItem key={en.id} icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
                    title={en.name} meta={`${en.code} · ${en.project?.name ?? ''}`} onClick={() => goto(`/entities/${en.id}`)} />
                ))}
              </SearchGroup>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Theme toggle */}
        <Button
          variant="ghost" size="icon" aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="hidden dark:block" />
          <Moon className="dark:hidden" />
        </Button>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
              <Bell />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-96">
            <div className="flex items-center justify-between px-2 py-1.5">
              <span className="text-sm font-semibold">Notifications</span>
              <button onClick={markAllRead} className="flex items-center gap-1 text-xs text-primary hover:underline">
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            </div>
            <DropdownMenuSeparator />
            <div className="max-h-96 overflow-y-auto scrollbar-thin">
              {notifications.length === 0 && (
                <p className="p-4 text-center text-sm text-muted-foreground">You&apos;re all caught up 🎉</p>
              )}
              {notifications.map((n) => (
                <DropdownMenuItem key={n.id} onClick={() => openNotification(n)} className="flex-col items-start gap-0.5 py-2">
                  <span className={cn('text-sm', !n.read && 'font-semibold')}>{n.title}</span>
                  {n.body && <span className="line-clamp-1 text-xs text-muted-foreground">{n.body}</span>}
                  <span className="text-[11px] text-muted-foreground">{relativeTime(n.createdAt)}</span>
                </DropdownMenuItem>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-accent">
              <Avatar name={user?.name} src={user?.avatarUrl} size="sm" />
              <span className="hidden text-sm font-medium lg:block">{user?.name}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings"><UserIcon /> Profile & Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function SearchGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function SearchItem({ icon, title, meta, onClick }: {
  icon: React.ReactNode; title: string; meta?: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent"
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        {meta && <span className="block truncate text-xs text-muted-foreground">{meta}</span>}
      </span>
    </button>
  );
}
