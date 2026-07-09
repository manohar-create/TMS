'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserCheck, Plus, Search, X, Edit, Mail, MapPin, Building, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { User, UserRole } from '@/types';

const roleColors: Record<UserRole, string> = {
  super_admin: 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-red-200 dark:border-red-800',
  manager: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400 border-violet-200 dark:border-violet-800',
  team_lead: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  employee: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
};

const roleLabels: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  manager: 'Manager',
  team_lead: 'Team Lead',
  employee: 'Employee',
};

export function EmployeesView() {
  const { users, addUser, updateUser, currentUser } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | 'all'>('all');
  const [filterDept, setFilterDept] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({
    name: '', email: '', role: 'employee', department: '', designation: '',
    country: '', timezone: 'UTC', status: 'active'
  });

  const canManage = ['super_admin', 'manager'].includes(currentUser.role);
  
  const departments = [...new Set(users.map(u => u.department).filter(Boolean))];
  
  const filtered = users.filter(u => {
    const matchSearch = !search || 
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.department?.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchDept = filterDept === 'all' || u.department === filterDept;
    return matchSearch && matchRole && matchDept;
  });

  const handleSave = () => {
    if (!formData.name?.trim() || !formData.email?.trim()) {
      toast.error('Name and email are required');
      return;
    }
    if (editUser) {
      updateUser(editUser.id, formData);
      toast.success('Employee updated successfully');
    } else {
      addUser({
        ...formData as User,
        id: `u${Date.now()}`,
        employeeId: `EMP${String(users.length + 1).padStart(3, '0')}`,
        status: 'active',
        createdAt: new Date().toISOString(),
      } as User);
      toast.success('Employee added successfully');
    }
    setCreateOpen(false);
    setEditUser(null);
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) { toast.error('Email is required'); return; }
    toast.success(`Invitation sent to ${inviteEmail}`);
    setInviteEmail('');
    setInviteOpen(false);
  };

  const openEdit = (user: User) => {
    setEditUser(user);
    setFormData({ ...user });
    setCreateOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Employees" description={`${users.length} team members`} icon={UserCheck}>
        {canManage && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setInviteOpen(true)} className="gap-2">
              <Mail className="w-4 h-4" />Invite
            </Button>
            <Button onClick={() => { setEditUser(null); setFormData({ name: '', email: '', role: 'employee', department: '', designation: '', country: '', timezone: 'UTC', status: 'active' }); setCreateOpen(true); }}
              className="gradient-primary border-0 text-white hover:opacity-90 gap-2">
              <Plus className="w-4 h-4" />Add Employee
            </Button>
          </div>
        )}
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['super_admin', 'manager', 'team_lead', 'employee'] as UserRole[]).map(role => (
          <div key={role} className="bg-card rounded-xl border border-border p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{users.filter(u => u.role === role).length}</p>
            <p className="text-xs text-muted-foreground mt-1">{roleLabels[role]}s</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value as UserRole | 'all')}
          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground">
          <option value="all">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="manager">Manager</option>
          <option value="team_lead">Team Lead</option>
          <option value="employee">Employee</option>
        </select>
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground">
          <option value="all">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Employee Grid */}
      {filtered.length === 0 ? (
        <EmptyState icon={UserCheck} title="No employees found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(user => (
            <div key={user.id} className="bg-card rounded-xl border border-border p-5 card-hover group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="text-sm font-bold gradient-primary text-white">
                      {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.employeeId}</p>
                  </div>
                </div>
                {canManage && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => openEdit(user)}>
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Building className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{user.designation}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Shield className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{user.department}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{user.country}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold border', roleColors[user.role])}>
                  {roleLabels[user.role]}
                </span>
                <span className={cn(
                  'px-2 py-0.5 rounded-full text-[10px] font-semibold',
                  user.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' :
                  user.status === 'invited' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400' :
                  'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                )}>
                  {user.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCreateOpen(false)} />
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card">
              <h2 className="text-base font-bold">{editUser ? 'Edit Employee' : 'Add Employee'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setCreateOpen(false)}><X className="w-4 h-4" /></Button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Full Name *</Label>
                  <Input placeholder="John Doe" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Email *</Label>
                  <Input type="email" placeholder="john@company.com" value={formData.email || ''} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="mt-1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Role</Label>
                  <select value={formData.role || 'employee'} onChange={e => setFormData(p => ({ ...p, role: e.target.value as UserRole }))}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                    <option value="super_admin">Super Admin</option>
                    <option value="manager">Manager</option>
                    <option value="team_lead">Team Lead</option>
                    <option value="employee">Employee</option>
                  </select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Status</Label>
                  <select value={formData.status || 'active'} onChange={e => setFormData(p => ({ ...p, status: e.target.value as User['status'] }))}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="invited">Invited</option>
                  </select>
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold">Department</Label>
                <Input placeholder="SAP Consulting" value={formData.department || ''} onChange={e => setFormData(p => ({ ...p, department: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Designation</Label>
                <Input placeholder="Senior Consultant" value={formData.designation || ''} onChange={e => setFormData(p => ({ ...p, designation: e.target.value }))} className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Country</Label>
                  <Input placeholder="Singapore" value={formData.country || ''} onChange={e => setFormData(p => ({ ...p, country: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Timezone</Label>
                  <select value={formData.timezone || 'UTC'} onChange={e => setFormData(p => ({ ...p, timezone: e.target.value }))}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">New York (EST)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Asia/Singapore">Singapore (SGT)</option>
                    <option value="Asia/Kolkata">India (IST)</option>
                    <option value="Australia/Sydney">Sydney (AEST)</option>
                    <option value="Asia/Seoul">Seoul (KST)</option>
                  </select>
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold">Reporting Manager</Label>
                <select value={formData.reportingManager || ''} onChange={e => setFormData(p => ({ ...p, reportingManager: e.target.value }))}
                  className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                  <option value="">No Manager</option>
                  {users.filter(u => ['super_admin', 'manager', 'team_lead'].includes(u.role)).map(u => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t border-border">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} className="gradient-primary border-0 text-white hover:opacity-90">
                {editUser ? 'Update' : 'Add'} Employee
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setInviteOpen(false)} />
          <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-base font-bold">Invite Employee</h2>
              <Button variant="ghost" size="icon" onClick={() => setInviteOpen(false)}><X className="w-4 h-4" /></Button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-xs text-muted-foreground">Send an invitation email to a new team member. They will receive a link to set up their account.</p>
              <div>
                <Label className="text-xs font-semibold">Email Address *</Label>
                <Input type="email" placeholder="colleague@company.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Role</Label>
                <select className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                  <option value="employee">Employee</option>
                  <option value="team_lead">Team Lead</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t border-border">
              <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button onClick={handleInvite} className="gradient-primary border-0 text-white hover:opacity-90">
                Send Invitation
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
