'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, LogOut, Moon, Search, Settings as SettingsIcon, Sun, User as UserIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { useSocket } from '@/lib/use-socket';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/shared/user-avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatDateTime } from '@/lib/utils';
import type { Notification } from '@/lib/types';

export function Topbar() {
  const { user, logout } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useSocket((event) => {
    if (event === 'notification:new') {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data,
    refetchInterval: 30000,
  });

  const { data: searchResults } = useQuery({
    queryKey: ['global-search', search],
    queryFn: async () => (await api.get('/search', { params: { q: search } })).data,
    enabled: search.trim().length > 1,
  });

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  return (
    <header className="flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur lg:px-6">
      <div ref={searchRef} className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
          placeholder="Search projects, tasks, people, entities…"
          className="pl-9"
        />
        {searchOpen && search.trim().length > 1 && searchResults && (
          <div className="absolute left-0 top-11 z-40 w-full rounded-xl border border-border bg-popover p-2 shadow-elevated animate-fade-in">
            {['projects', 'tasks', 'employees', 'entities'].every(
              (key) => (searchResults[key] ?? []).length === 0,
            ) ? (
              <p className="p-3 text-sm text-muted-foreground">No results found.</p>
            ) : (
              <div className="max-h-96 overflow-y-auto scrollbar-thin">
                {searchResults.projects?.length > 0 && (
                  <SearchGroup title="Projects">
                    {searchResults.projects.map((p: any) => (
                      <Link key={p.id} href={`/projects/${p.id}`} className="search-row" onClick={() => setSearchOpen(false)}>
                        {p.name} <span className="text-muted-foreground">· {p.code}</span>
                      </Link>
                    ))}
                  </SearchGroup>
                )}
                {searchResults.tasks?.length > 0 && (
                  <SearchGroup title="Tasks">
                    {searchResults.tasks.map((t: any) => (
                      <Link key={t.id} href={`/tasks/${t.id}`} className="search-row" onClick={() => setSearchOpen(false)}>
                        {t.title} <span className="text-muted-foreground">· {t.taskNumber}</span>
                      </Link>
                    ))}
                  </SearchGroup>
                )}
                {searchResults.employees?.length > 0 && (
                  <SearchGroup title="People">
                    {searchResults.employees.map((e: any) => (
                      <Link key={e.id} href="/employees" className="search-row" onClick={() => setSearchOpen(false)}>
                        {e.name} <span className="text-muted-foreground">· {e.email}</span>
                      </Link>
                    ))}
                  </SearchGroup>
                )}
                {searchResults.entities?.length > 0 && (
                  <SearchGroup title="Entities">
                    {searchResults.entities.map((en: any) => (
                      <Link key={en.id} href={`/projects/${en.projectId}`} className="search-row" onClick={() => setSearchOpen(false)}>
                        {en.name} <span className="text-muted-foreground">· {en.country}</span>
                      </Link>
                    ))}
                  </SearchGroup>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        title="Toggle theme"
      >
        {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-96 p-0">
          <div className="flex items-center justify-between border-b border-border p-3">
            <p className="text-sm font-semibold">Notifications</p>
            <button onClick={markAllRead} className="text-xs text-primary hover:underline">
              Mark all read
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto scrollbar-thin">
            {!notifications || notifications.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">You&apos;re all caught up.</p>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className={`border-b border-border/60 p-3 text-sm ${!n.isRead ? 'bg-accent/40' : ''}`}>
                  <p className="font-medium">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{n.body}</p>}
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(n.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-accent">
            <UserAvatar name={user?.name} imageUrl={user?.profilePictureUrl} />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-none">{user?.name}</p>
              <p className="text-[11px] leading-none text-muted-foreground">{user?.role.replace('_', ' ')}</p>
            </div>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <UserIcon className="h-4 w-4" /> Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <SettingsIcon className="h-4 w-4" /> Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
            <LogOut className="h-4 w-4" /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

function SearchGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <p className="px-2 py-1 text-[11px] font-semibold uppercase text-muted-foreground">{title}</p>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}
