'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/app-store';
import {
  LayoutDashboard, FolderKanban, CheckSquare, Users, Building2,
  BarChart3, Calendar, Settings, Bell, Search, ChevronLeft,
  ChevronRight, Layers, UserCheck, FileText, Zap, Shield,
  LogOut, Moon, Sun, ChevronDown
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/search', label: 'Search', icon: Search },
      { href: '/notifications', label: 'Notifications', icon: Bell, badge: true },
    ]
  },
  {
    label: 'Work',
    items: [
      { href: '/projects', label: 'Projects', icon: FolderKanban },
      { href: '/tasks', label: 'Tasks', icon: CheckSquare },
      { href: '/calendar', label: 'Calendar', icon: Calendar },
    ]
  },
  {
    label: 'Organization',
    items: [
      { href: '/entities', label: 'Entities', icon: Building2 },
      { href: '/teams', label: 'Teams', icon: Users },
      { href: '/employees', label: 'Employees', icon: UserCheck },
    ]
  },
  {
    label: 'Analytics',
    items: [
      { href: '/reports', label: 'Reports', icon: BarChart3 },
      { href: '/audit-logs', label: 'Audit Logs', icon: Shield },
    ]
  },
  {
    label: 'Configuration',
    items: [
      { href: '/integrations', label: 'Integrations', icon: Zap },
      { href: '/settings', label: 'Settings', icon: Settings },
    ]
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed, theme, setTheme, currentUser, notifications, logout } = useAppStore();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const toggleGroup = (label: string) => {
    setExpandedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  const isGroupCollapsed = (label: string) => {
    return expandedGroups[label] === false;
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300',
        'bg-sidebar border-r border-sidebar-border',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-sidebar-border flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
            <Layers className="w-4 h-4 text-white" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-sidebar-foreground truncate">TaskMaster</p>
              <p className="text-xs text-sidebar-foreground/50 truncate">Enterprise</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="ml-auto p-1 rounded-md text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-2">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            {!sidebarCollapsed && (
              <button
                onClick={() => toggleGroup(group.label)}
                className="w-full flex items-center justify-between px-3 py-1 mb-1"
              >
                <span className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">
                  {group.label}
                </span>
                <ChevronDown 
                  className={cn(
                    "w-3 h-3 text-sidebar-foreground/40 transition-transform",
                    isGroupCollapsed(group.label) && "-rotate-90"
                  )} 
                />
              </button>
            )}
            {!isGroupCollapsed(group.label) && (
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                        'relative group',
                        isActive
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent'
                      )}
                      title={sidebarCollapsed ? item.label : undefined}
                    >
                      <item.icon className={cn('w-4 h-4 flex-shrink-0', isActive && 'text-sidebar-primary-foreground')} />
                      {!sidebarCollapsed && (
                        <span className="flex-1 truncate">{item.label}</span>
                      )}
                      {item.badge && unreadCount > 0 && (
                        <Badge 
                          className={cn(
                            'h-5 text-xs font-bold',
                            isActive ? 'bg-white text-sidebar-primary' : 'bg-red-500 text-white',
                            sidebarCollapsed && 'absolute -top-1 -right-1 w-4 h-4 flex items-center justify-center p-0 text-[10px]'
                          )}
                        >
                          {unreadCount}
                        </Badge>
                      )}
                      {sidebarCollapsed && (
                        <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-sidebar-border p-3 space-y-2 flex-shrink-0">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm',
            'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors'
          )}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 flex-shrink-0" />
          ) : (
            <Moon className="w-4 h-4 flex-shrink-0" />
          )}
          {!sidebarCollapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* User profile */}
        <div className={cn(
          'flex items-center gap-3 px-2 py-2 rounded-lg',
          'hover:bg-sidebar-accent cursor-pointer transition-colors group'
        )}>
          <Avatar className="w-8 h-8 flex-shrink-0">
            <AvatarFallback className="text-xs font-bold gradient-primary text-white">
              {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          {!sidebarCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-sidebar-foreground truncate">{currentUser.name}</p>
                <p className="text-xs text-sidebar-foreground/50 truncate capitalize">{currentUser.role.replace('_', ' ')}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7 opacity-0 group-hover:opacity-100 text-sidebar-foreground/60 hover:text-red-400"
                onClick={logout}
              >
                <LogOut className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
