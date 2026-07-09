'use client';

import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Bell, CheckCheck, AlertTriangle, MessageSquare, Calendar, CheckSquare, FolderKanban, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import Link from 'next/link';
import type { Notification } from '@/types';

const notificationTypeConfig = {
  task_assigned: { icon: UserCheck, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
  comment_added: { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  due_tomorrow: { icon: Calendar, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/30' },
  task_completed: { icon: CheckSquare, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  approval_required: { icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/30' },
  overdue: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950/30' },
  project_updated: { icon: FolderKanban, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/30' },
  mention: { icon: Bell, color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-950/30' },
};

export function NotificationsView() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Notifications" description={`${unreadCount} unread notifications`} icon={Bell}>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead} className="gap-2">
            <CheckCheck className="w-4 h-4" />Mark All Read
          </Button>
        )}
      </PageHeader>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-base font-semibold text-foreground">No notifications</p>
            <p className="text-sm text-muted-foreground">You're all caught up!</p>
          </div>
        ) : (
          notifications.map(notification => {
            const config = notificationTypeConfig[notification.type] || notificationTypeConfig.task_assigned;
            const Icon = config.icon;
            return (
              <div
                key={notification.id}
                onClick={() => markNotificationRead(notification.id)}
                className={cn(
                  'flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer',
                  !notification.read
                    ? 'bg-primary/5 border-primary/20 hover:bg-primary/10'
                    : 'bg-card border-border hover:bg-muted/30'
                )}
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', config.bg)}>
                  <Icon className={cn('w-5 h-5', config.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn('text-sm font-semibold', !notification.read ? 'text-foreground' : 'text-muted-foreground')}>
                      {notification.title}
                    </p>
                    {!notification.read && (
                      <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</p>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {format(new Date(notification.createdAt), 'MMM d, h:mm a')}
                  </p>
                </div>
                {notification.link && (
                  <Link href={notification.link} onClick={e => e.stopPropagation()}>
                    <Button variant="ghost" size="sm" className="text-xs flex-shrink-0">View</Button>
                  </Link>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
