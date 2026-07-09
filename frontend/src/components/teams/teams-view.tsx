'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Plus, Search, X, Edit, Trash2, UserPlus, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Team } from '@/types';
import { EmptyState } from '@/components/common/empty-state';

const teamColors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9'];

export function TeamsView() {
  const { teams, users, addTeam, updateTeam, deleteTeam, currentUser } = useAppStore();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTeam, setEditTeam] = useState<Team | null>(null);
  const [formData, setFormData] = useState<Partial<Team>>({
    name: '', description: '', managerId: currentUser.id, managerName: currentUser.name,
    memberIds: [], status: 'active', color: '#6366f1'
  });

  const filtered = teams.filter(t => 
    !search || t.name.toLowerCase().includes(search.toLowerCase())
  );

  const canManage = ['super_admin', 'manager'].includes(currentUser.role);

  const openCreate = () => {
    setEditTeam(null);
    setFormData({ name: '', description: '', managerId: currentUser.id, managerName: currentUser.name, memberIds: [], status: 'active', color: '#6366f1' });
    setCreateOpen(true);
  };

  const openEdit = (team: Team) => {
    setEditTeam(team);
    setFormData({ ...team });
    setCreateOpen(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim()) { toast.error('Team name is required'); return; }
    if (editTeam) {
      updateTeam(editTeam.id, formData);
      toast.success('Team updated successfully');
    } else {
      addTeam({
        ...formData as Team,
        id: `tm${Date.now()}`,
        createdAt: new Date().toISOString(),
      });
      toast.success('Team created successfully');
    }
    setCreateOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteTeam(id);
    toast.success('Team deleted');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Teams" description={`${teams.length} teams`} icon={Users}>
        {canManage && (
          <Button onClick={openCreate} className="gradient-primary border-0 text-white hover:opacity-90 gap-2">
            <Plus className="w-4 h-4" />New Team
          </Button>
        )}
      </PageHeader>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search teams..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 max-w-xs" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No teams found" description="Create your first team to collaborate" action={canManage ? { label: 'Create Team', onClick: openCreate } : undefined} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(team => {
            const teamMembers = users.filter(u => team.memberIds.includes(u.id));
            return (
              <div key={team.id} className="bg-card rounded-xl border border-border p-5 card-hover group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: team.color }}>
                      {team.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{team.name}</p>
                      <p className="text-xs text-muted-foreground">{teamMembers.length} members</p>
                    </div>
                  </div>
                  {canManage && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(team)}>
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => handleDelete(team.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </div>

                {team.description && (
                  <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{team.description}</p>
                )}

                {/* Members */}
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">Members</p>
                  <div className="flex items-center gap-1 flex-wrap">
                    {teamMembers.slice(0, 5).map(member => (
                      <Avatar key={member.id} className="w-7 h-7 border-2 border-background -ml-1 first:ml-0">
                        <AvatarFallback className="text-[9px] font-bold bg-primary/10 text-primary">
                          {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {teamMembers.length > 5 && (
                      <div className="w-7 h-7 rounded-full bg-muted border-2 border-background flex items-center justify-center -ml-1">
                        <span className="text-[9px] font-bold text-muted-foreground">+{teamMembers.length - 5}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manager */}
                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Manager:</span>
                    <span className="text-xs font-semibold text-foreground">{team.managerName}</span>
                  </div>
                  <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold',
                    team.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-muted text-muted-foreground'
                  )}>
                    {team.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCreateOpen(false)} />
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-base font-bold">{editTeam ? 'Edit Team' : 'Create Team'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setCreateOpen(false)}><X className="w-4 h-4" /></Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <Label className="text-xs font-semibold">Team Name *</Label>
                <Input placeholder="SAP Implementation Team" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Description</Label>
                <Input placeholder="Team description" value={formData.description || ''} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Manager</Label>
                <select
                  value={formData.managerId || ''}
                  onChange={e => {
                    const user = users.find(u => u.id === e.target.value);
                    if (user) setFormData(p => ({ ...p, managerId: user.id, managerName: user.name }));
                  }}
                  className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <Label className="text-xs font-semibold">Members</Label>
                <div className="mt-1 space-y-1.5 max-h-40 overflow-y-auto border border-border rounded-lg p-2">
                  {users.map(u => (
                    <label key={u.id} className="flex items-center gap-2 cursor-pointer p-1 hover:bg-muted/50 rounded">
                      <input
                        type="checkbox"
                        checked={formData.memberIds?.includes(u.id) || false}
                        onChange={e => {
                          const current = formData.memberIds || [];
                          setFormData(p => ({ ...p, memberIds: e.target.checked ? [...current, u.id] : current.filter(id => id !== u.id) }));
                        }}
                        className="rounded"
                      />
                      <span className="text-xs font-medium">{u.name}</span>
                      <span className="text-xs text-muted-foreground ml-auto">{u.designation}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold">Color</Label>
                <div className="flex gap-2 mt-1">
                  {teamColors.map(color => (
                    <button key={color} onClick={() => setFormData(p => ({ ...p, color }))}
                      className={cn('w-7 h-7 rounded-lg transition-transform hover:scale-110', formData.color === color && 'ring-2 ring-offset-2 ring-foreground scale-110')}
                      style={{ background: color }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t border-border">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="gradient-primary border-0 text-white hover:opacity-90">
                {editTeam ? 'Update' : 'Create'} Team
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
