'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  CheckSquare,
  Users,
  UsersRound,
  CalendarDays,
  BarChart3,
  Settings,
  Plug,
  Search,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/entities', label: 'Entities', icon: Building2 },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/teams', label: 'Teams', icon: UsersRound },
  { href: '/employees', label: 'Employees', icon: Users },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/reports', label: 'Reports', icon: BarChart3 },
  { href: '/integrations', label: 'Integrations', icon: Plug },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ userName }: { userName?: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-[260px] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--bg-elevated)]/90 px-4 py-5 backdrop-blur">
      <div className="mb-8 px-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-500 text-sm font-bold text-white shadow-soft">
            NX
          </div>
          <div>
            <p className="font-display text-xl leading-none">Nexus</p>
            <p className="mt-1 text-xs muted">Task Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                active
                  ? 'bg-[var(--brand-soft)] font-semibold text-[var(--brand)]'
                  : 'muted hover:bg-black/5 dark:hover:bg-white/5',
              )}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 space-y-2 border-t border-[var(--line)] pt-4">
        <Link href="/search" className="btn-ghost w-full justify-start">
          <Search size={16} /> Search
        </Link>
        <Link href="/notifications" className="btn-ghost w-full justify-start">
          <Bell size={16} /> Notifications
        </Link>
        <div className="rounded-xl bg-[var(--brand-soft)] px-3 py-3">
          <p className="text-xs muted">Signed in</p>
          <p className="mt-1 truncate text-sm font-medium">{userName || 'User'}</p>
        </div>
      </div>
    </aside>
  );
}
