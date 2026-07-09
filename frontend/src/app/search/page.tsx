'use client';

import { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/common/status-badge';
import { PriorityBadge } from '@/components/common/priority-badge';
import { Search, FolderKanban, CheckSquare, Users, Building2 } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function SearchContent() {
  const { projects, tasks, users, entities } = useAppStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'projects' | 'tasks' | 'employees' | 'entities'>('all');

  const results = useMemo(() => {
    if (!query.trim()) return { projects: [], tasks: [], users: [], entities: [] };
    const q = query.toLowerCase();
    return {
      projects: projects.filter(p => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.customerName.toLowerCase().includes(q) || p.country.toLowerCase().includes(q)),
      tasks: tasks.filter(t => t.title.toLowerCase().includes(q) || t.taskId.toLowerCase().includes(q) || t.assigneeName.toLowerCase().includes(q) || t.projectName.toLowerCase().includes(q)),
      users: users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.department?.toLowerCase().includes(q) || u.designation?.toLowerCase().includes(q)),
      entities: entities.filter(e => e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q) || e.country.toLowerCase().includes(q)),
    };
  }, [query, projects, tasks, users, entities]);

  const total = results.projects.length + results.tasks.length + results.users.length + results.entities.length;

  return (
    <div className="space-y-6">
      <PageHeader title="Global Search" description="Search across projects, tasks, employees, and entities" icon={Search} />
      
      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="Search everything..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="pl-12 h-12 text-base"
          autoFocus
        />
      </div>

      {query && (
        <div className="flex items-center gap-2">
          {['all', 'projects', 'tasks', 'employees', 'entities'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat as typeof category)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors',
                category === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              {cat}
              {cat !== 'all' && (
                <span className="ml-1 opacity-70">
                  ({cat === 'projects' ? results.projects.length : cat === 'tasks' ? results.tasks.length : cat === 'employees' ? results.users.length : results.entities.length})
                </span>
              )}
            </button>
          ))}
          <span className="text-xs text-muted-foreground ml-2">{total} results</span>
        </div>
      )}

      {!query && (
        <div className="text-center py-16">
          <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-base font-semibold text-foreground">Start searching</p>
          <p className="text-sm text-muted-foreground mt-1">Search for projects, tasks, employees, or entities</p>
        </div>
      )}

      {query && total === 0 && (
        <div className="text-center py-16">
          <p className="text-base font-semibold text-foreground">No results for "{query}"</p>
          <p className="text-sm text-muted-foreground mt-1">Try a different search term</p>
        </div>
      )}

      {/* Results */}
      {query && total > 0 && (
        <div className="space-y-6">
          {/* Projects */}
          {(category === 'all' || category === 'projects') && results.projects.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <FolderKanban className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-bold text-foreground">Projects ({results.projects.length})</h3>
              </div>
              <div className="space-y-2">
                {results.projects.map(p => (
                  <Link key={p.id} href={`/projects/${p.id}`}>
                    <div className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border hover:border-primary/30 transition-colors">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: p.color }}>{p.code.slice(0, 2)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.customerName} · {p.country}</p>
                      </div>
                      <StatusBadge status={p.status} type="project" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          {(category === 'all' || category === 'tasks') && results.tasks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CheckSquare className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-bold text-foreground">Tasks ({results.tasks.length})</h3>
              </div>
              <div className="space-y-2">
                {results.tasks.map(t => (
                  <Link key={t.id} href={`/tasks/${t.id}`}>
                    <div className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border hover:border-primary/30 transition-colors">
                      <span className="font-mono text-xs text-muted-foreground flex-shrink-0">{t.taskId}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{t.title}</p>
                        <p className="text-xs text-muted-foreground">{t.projectName} · {t.assigneeName}</p>
                      </div>
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Employees */}
          {(category === 'all' || category === 'employees') && results.users.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-bold text-foreground">Employees ({results.users.length})</h3>
              </div>
              <div className="space-y-2">
                {results.users.map(u => (
                  <div key={u.id} className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border">
                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.designation} · {u.department}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{u.country}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Entities */}
          {(category === 'all' || category === 'entities') && results.entities.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <h3 className="text-sm font-bold text-foreground">Entities ({results.entities.length})</h3>
              </div>
              <div className="space-y-2">
                {results.entities.map(e => (
                  <div key={e.id} className="flex items-center gap-3 p-3 bg-card rounded-xl border border-border">
                    <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{e.code.slice(0, 2)}</div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{e.name}</p>
                      <p className="text-xs text-muted-foreground">{e.country} · {e.currency}</p>
                    </div>
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold', e.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-muted text-muted-foreground')}>
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return <AppLayout><SearchContent /></AppLayout>;
}
