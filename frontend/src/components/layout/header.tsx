'use client';

import { useAppStore } from '@/store/app-store';
import { Bell, Search, Plus, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Link from 'next/link';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { CreateTaskModal } from '@/components/tasks/create-task-modal';

export function Header() {
  const { currentUser, notifications, sidebarCollapsed } = useAppStore();
  const unreadCount = notifications.filter(n => !n.read).length;
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <>
      <header className={cn(
        'fixed top-0 right-0 h-16 z-30 flex items-center px-6 gap-4',
        'bg-background/95 backdrop-blur-sm border-b border-border',
        'transition-all duration-300',
        sidebarCollapsed ? 'left-16' : 'left-64'
      )}>
        {/* Greeting */}
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">
            {greeting}, <span className="text-primary">{currentUser.name.split(' ')[0]}</span>!
          </p>
          <p className="text-xs text-muted-foreground">
            {format(now, 'EEEE, MMMM d, yyyy')} · {format(now, 'h:mm a')}
          </p>
        </div>

        {/* Quick actions */}
        <div className="flex items-center gap-2">
          {/* Quick Search */}
          <Link href="/search">
            <Button variant="outline" size="sm" className="gap-2 hidden md:flex">
              <Search className="w-4 h-4" />
              <span className="text-muted-foreground text-sm">Search...</span>
              <kbd className="hidden lg:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </Button>
          </Link>

          {/* Create Task */}
          <Button 
            onClick={() => setCreateTaskOpen(true)}
            size="sm" 
            className="gap-2 gradient-primary border-0 text-white hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Task</span>
          </Button>

          {/* Notifications */}
          <Link href="/notifications">
            <Button variant="outline" size="icon" className="relative">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1.5 -right-1.5 h-5 min-w-5 p-0 flex items-center justify-center text-[10px] bg-red-500 text-white border-background border-2">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>
          </Link>

          {/* User menu */}
          <div className="flex items-center gap-2 cursor-pointer group">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="text-xs font-bold gradient-primary text-white">
                {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-xs font-semibold text-foreground leading-none">{currentUser.name}</p>
              <p className="text-xs text-muted-foreground capitalize mt-0.5">{currentUser.role.replace('_', ' ')}</p>
            </div>
            <ChevronDown className="w-3 h-3 text-muted-foreground hidden md:block" />
          </div>
        </div>
      </header>

      <CreateTaskModal open={createTaskOpen} onClose={() => setCreateTaskOpen(false)} />
    </>
  );
}
