'use client';

import {
  BarChart3, Building2, Calendar, CheckSquare, ClipboardList, FolderKanban,
  Inbox, LayoutDashboard, ListTodo, Settings, Users, UsersRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/entities', label: 'Entities', icon: Building2 },
  { href: '/tasks', label: 'Tasks', icon: ClipboardList },
  { href: '/my-tasks', label: 'My Tasks', icon: ListTodo },
  { href: '/teams', label: 'Teams', icon: UsersRound },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/inbox', label: 'Inbox', icon: Inbox, badge: 'AI' },
  { href: '/reports', label: 'Reports', icon: BarChart3, minRole: 'TEAM_LEAD' },
  { href: '/people', label: 'People', icon: Users, minRole: 'MANAGER' },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const visible = NAV.filter((item) => {
    if (!item.minRole) return true;
    if (user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER') return true;
    if (item.minRole === 'TEAM_LEAD') return user?.role === 'TEAM_LEAD';
    return false;
  });

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-sidebar text-white md:flex">
      <Link href="/dashboard" className="flex h-16 items-center gap-2.5 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500">
          <CheckSquare className="h-4.5 w-4.5" size={18} />
        </span>
        <span className="text-lg font-bold tracking-tight">TaskFlow</span>
      </Link>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2 scrollbar-thin">
        {visible.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-indigo-500/90 text-white'
                  : 'text-white/60 hover:bg-white/10 hover:text-white',
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
              {item.badge && (
                <span className="ml-auto rounded bg-indigo-400/30 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 text-xs text-white/40">
        {user?.role && (
          <span className="rounded bg-white/10 px-2 py-1 font-medium text-white/70">
            {user.role.replace('_', ' ')}
          </span>
        )}
      </div>
    </aside>
  );
}
