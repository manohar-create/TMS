'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  Plug,
  Settings,
  Users,
  UsersRound,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth-context';
import type { UserRole } from '@/lib/types';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', href: '/projects', icon: FolderKanban },
  { label: 'Tasks', href: '/tasks', icon: ListChecks },
  { label: 'Teams', href: '/teams', icon: UsersRound },
  { label: 'Employees', href: '/employees', icon: Users, roles: ['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD'] },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Reports', href: '/reports', icon: BarChart3, roles: ['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD'] },
  { label: 'Integrations', href: '/integrations', icon: Plug, roles: ['SUPER_ADMIN', 'MANAGER'] },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const items = NAV_ITEMS.filter((item) => !item.roles || (user && item.roles.includes(user.role)));

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card/60 px-3 py-4 lg:flex">
      <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
          T
        </div>
        <div>
          <p className="text-sm font-bold leading-none">TaskFlow</p>
          <p className="text-[11px] leading-none text-muted-foreground">Enterprise</p>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5">
        {items.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="rounded-lg bg-muted/60 p-3">
        <p className="text-xs font-semibold text-foreground/80">Need Outlook / Teams sync?</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Connect Microsoft 365 from Integrations to auto-capture tasks from email and chat.
        </p>
      </div>
    </aside>
  );
}
