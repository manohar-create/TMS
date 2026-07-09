'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { 
  Calendar, ChevronLeft, ChevronRight, Plus, 
  CheckSquare, Flag, Coffee, Users, AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, parseISO, addMonths, subMonths } from 'date-fns';
import { mockCalendarEvents } from '@/lib/mock-data';
import Link from 'next/link';

const eventTypeConfig = {
  task: { color: 'bg-indigo-500', icon: CheckSquare, label: 'Task' },
  milestone: { color: 'bg-purple-500', icon: Flag, label: 'Milestone' },
  leave: { color: 'bg-amber-500', icon: Coffee, label: 'Leave' },
  meeting: { color: 'bg-emerald-500', icon: Users, label: 'Meeting' },
  deadline: { color: 'bg-red-500', icon: AlertTriangle, label: 'Deadline' },
};

export function CalendarView() {
  const { tasks } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad the start
  const startPadding = monthStart.getDay();
  const paddedDays = [...Array(startPadding).fill(null), ...daysInMonth];

  // Create calendar events from tasks + mock events
  const taskEvents = tasks.map(t => ({
    id: t.id,
    title: t.title,
    start: t.startDate || t.dueDate,
    end: t.dueDate,
    type: 'task' as const,
    color: t.priority === 'critical' ? '#ef4444' : t.priority === 'high' ? '#f59e0b' : '#6366f1',
    taskId: t.id,
  }));

  const allEvents = [...mockCalendarEvents, ...taskEvents.filter(te => !mockCalendarEvents.find(e => e.taskId === te.taskId))];

  const getEventsForDay = (day: Date) => {
    return allEvents.filter(event => {
      const eventDate = parseISO(event.start);
      return isSameDay(eventDate, day);
    });
  };

  const selectedDayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      <PageHeader title="Calendar" description="View tasks, milestones, and deadlines" icon={Calendar}>
        <div className="flex items-center gap-2">
          <div className="flex items-center border border-border rounded-lg overflow-hidden">
            {(['month', 'week', 'day'] as const).map(mode => (
              <Button key={mode} variant={viewMode === mode ? 'default' : 'ghost'} size="sm"
                className="rounded-none h-8 capitalize" onClick={() => setViewMode(mode)}>
                {mode}
              </Button>
            ))}
          </div>
          <Button className="gradient-primary border-0 text-white hover:opacity-90 gap-2 h-8" size="sm">
            <Plus className="w-3.5 h-3.5" />New Event
          </Button>
        </div>
      </PageHeader>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        {Object.entries(eventTypeConfig).map(([type, config]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className={cn('w-2.5 h-2.5 rounded-full', config.color)} />
            <span className="text-xs text-muted-foreground">{config.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3 bg-card rounded-xl border border-border overflow-hidden">
          {/* Calendar Navigation */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h2 className="text-base font-bold text-foreground">
              {format(currentDate, 'MMMM yyyy')}
            </h2>
            <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Week Days Header */}
          <div className="grid grid-cols-7 border-b border-border">
            {weekDays.map(day => (
              <div key={day} className="p-2 text-center text-xs font-semibold text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {paddedDays.map((day, i) => {
              if (!day) return <div key={`pad-${i}`} className="min-h-[100px] border-b border-r border-border/50 bg-muted/20" />;
              
              const dayEvents = getEventsForDay(day);
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const today = isToday(day);

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    'min-h-[100px] border-b border-r border-border/50 p-1.5 cursor-pointer transition-colors',
                    !isSameMonth(day, currentDate) && 'bg-muted/20 text-muted-foreground',
                    isSelected && 'bg-primary/5 border-primary/30',
                    today && 'bg-primary/5'
                  )}
                >
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold mb-1',
                    today ? 'bg-primary text-primary-foreground' : 'text-foreground'
                  )}>
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map(event => {
                      const typeConfig = eventTypeConfig[event.type as keyof typeof eventTypeConfig];
                      return (
                        <div
                          key={event.id}
                          className={cn('text-[9px] px-1.5 py-0.5 rounded text-white truncate font-medium', typeConfig.color)}
                        >
                          {event.title}
                        </div>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <p className="text-[9px] text-muted-foreground pl-1">+{dayEvents.length - 3} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Mini Calendar / Selected Day Events */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-bold text-foreground mb-3">
              {selectedDay ? format(selectedDay, 'MMMM d, yyyy') : 'Select a date'}
            </h3>
            {selectedDay ? (
              selectedDayEvents.length === 0 ? (
                <p className="text-xs text-muted-foreground">No events on this day</p>
              ) : (
                <div className="space-y-2">
                  {selectedDayEvents.map(event => {
                    const typeConfig = eventTypeConfig[event.type as keyof typeof eventTypeConfig];
                    const EventIcon = typeConfig.icon;
                    return (
                      <div key={event.id} className="flex items-start gap-2 p-2 rounded-lg bg-muted/50">
                        <EventIcon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{event.title}</p>
                          <p className="text-[10px] text-muted-foreground capitalize">{event.type}</p>
                        </div>
                        <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', typeConfig.color)} />
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <p className="text-xs text-muted-foreground">Click on a date to view events</p>
            )}
          </div>

          {/* Today's Events */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-bold text-foreground mb-3">Today's Schedule</h3>
            {getEventsForDay(new Date()).length === 0 ? (
              <p className="text-xs text-muted-foreground">No events today</p>
            ) : (
              <div className="space-y-2">
                {getEventsForDay(new Date()).slice(0, 5).map(event => {
                  const typeConfig = eventTypeConfig[event.type as keyof typeof eventTypeConfig];
                  return (
                    <div key={event.id} className={cn('flex items-center gap-2 p-2 rounded-lg border-l-2 bg-muted/30')}
                      style={{ borderColor: event.color || '#6366f1' }}>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{event.title}</p>
                        <p className="text-[10px] text-muted-foreground capitalize">{event.type}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-bold text-foreground mb-3">Upcoming This Month</h3>
            <div className="space-y-2">
              {tasks
                .filter(t => t.status !== 'completed' && t.dueDate)
                .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                .slice(0, 5)
                .map(task => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="flex items-center gap-2 p-2 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer">
                      <div className={cn('w-2 h-2 rounded-full flex-shrink-0',
                        task.priority === 'critical' ? 'bg-red-500' :
                        task.priority === 'high' ? 'bg-orange-500' :
                        task.priority === 'medium' ? 'bg-blue-500' : 'bg-green-500'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{task.title}</p>
                        <p className="text-[10px] text-muted-foreground">{format(new Date(task.dueDate), 'MMM d')}</p>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
