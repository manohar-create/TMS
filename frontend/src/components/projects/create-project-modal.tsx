'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X, Plus, FolderKanban, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Project, ProjectStatus, ProjectPriority, ProjectType } from '@/types';

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  editProject?: Project | null;
}

const projectColors = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', 
  '#0ea5e9', '#14b8a6', '#f97316', '#84cc16', '#ef4444'
];

const REQUIRED_FIELDS = ['name', 'code', 'customerName', 'country', 'startDate', 'endDate', 'manager'];

export function CreateProjectModal({ open, onClose, editProject }: CreateProjectModalProps) {
  const { addProject, updateProject, projects, users, currentUser } = useAppStore();
  
  const [formData, setFormData] = useState<Partial<Project>>(editProject || {
    name: '', code: '', customerName: '', client: '', country: '', state: '', city: '',
    startDate: '', endDate: '', manager: currentUser.name, managerId: currentUser.id,
    status: 'planning', type: 'implementation', priority: 'medium',
    budget: undefined, currency: 'USD', progress: 0, description: '',
    color: '#6366f1', tags: [], notes: '', employeeIds: [], departments: [],
    modulesIncluded: [],
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [currentTab, setCurrentTab] = useState<'basic' | 'details' | 'team'>('basic');

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Project name is required';
    if (!formData.code?.trim()) newErrors.code = 'Project code is required';
    if (!formData.customerName?.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.country?.trim()) newErrors.country = 'Country is required';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    
    // Check duplicate name
    const duplicate = projects.find(p => 
      p.name.toLowerCase() === formData.name?.toLowerCase() && p.id !== editProject?.id
    );
    if (duplicate) newErrors.name = 'A project with this name already exists';
    
    // Check duplicate code
    const duplicateCode = projects.find(p => 
      p.code.toLowerCase() === formData.code?.toLowerCase() && p.id !== editProject?.id
    );
    if (duplicateCode) newErrors.code = 'A project with this code already exists';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) {
      toast.error('Please fix the errors before submitting');
      return;
    }
    
    if (editProject) {
      updateProject(editProject.id, { ...formData, updatedAt: new Date().toISOString() });
      toast.success('Project updated successfully!');
    } else {
      const newProject: Project = {
        ...formData as Project,
        id: `p${Date.now()}`,
        totalTasks: 0,
        completedTasks: 0,
        progress: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      addProject(newProject);
      
      // Auto-generate implementation tasks
      toast.success('Project created! Auto-generating implementation tasks...');
      setTimeout(() => {
        toast.info('8 implementation tasks have been created automatically');
      }, 1500);
    }
    onClose();
  };

  const update = (field: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <FolderKanban className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">
                {editProject ? 'Edit Project' : 'Create New Project'}
              </h2>
              <p className="text-xs text-muted-foreground">Fill in project details below</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border px-6">
          {(['basic', 'details', 'team'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setCurrentTab(tab)}
              className={cn(
                'px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors',
                currentTab === tab 
                  ? 'border-primary text-primary' 
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {tab === 'basic' ? 'Basic Info' : tab === 'details' ? 'Details' : 'Team & Access'}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {currentTab === 'basic' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="text-xs font-semibold">Project Name *</Label>
                  <Input
                    id="name"
                    placeholder="SAP SuccessFactors Implementation"
                    value={formData.name || ''}
                    onChange={e => update('name', e.target.value)}
                    className={cn('mt-1', errors.name && 'border-red-500')}
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="code" className="text-xs font-semibold">Project Code *</Label>
                  <Input
                    id="code"
                    placeholder="SAP-SF-001"
                    value={formData.code || ''}
                    onChange={e => update('code', e.target.value.toUpperCase())}
                    className={cn('mt-1', errors.code && 'border-red-500')}
                  />
                  {errors.code && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.code}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Customer Name *</Label>
                  <Input
                    placeholder="Global Corp Ltd"
                    value={formData.customerName || ''}
                    onChange={e => update('customerName', e.target.value)}
                    className={cn('mt-1', errors.customerName && 'border-red-500')}
                  />
                  {errors.customerName && <p className="text-xs text-red-500 mt-1">{errors.customerName}</p>}
                </div>
                <div>
                  <Label className="text-xs font-semibold">Client</Label>
                  <Input
                    placeholder="Client Name"
                    value={formData.client || ''}
                    onChange={e => update('client', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Country *</Label>
                  <Input
                    placeholder="Singapore"
                    value={formData.country || ''}
                    onChange={e => update('country', e.target.value)}
                    className={cn('mt-1', errors.country && 'border-red-500')}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">State</Label>
                  <Input
                    placeholder="State/Province"
                    value={formData.state || ''}
                    onChange={e => update('state', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">City</Label>
                  <Input
                    placeholder="City"
                    value={formData.city || ''}
                    onChange={e => update('city', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Start Date *</Label>
                  <Input
                    type="date"
                    value={formData.startDate || ''}
                    onChange={e => update('startDate', e.target.value)}
                    className={cn('mt-1', errors.startDate && 'border-red-500')}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">End Date *</Label>
                  <Input
                    type="date"
                    value={formData.endDate || ''}
                    onChange={e => update('endDate', e.target.value)}
                    className={cn('mt-1', errors.endDate && 'border-red-500')}
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Project Color</Label>
                <div className="flex items-center gap-2 mt-2">
                  {projectColors.map(color => (
                    <button
                      key={color}
                      onClick={() => update('color', color)}
                      className={cn(
                        'w-7 h-7 rounded-lg transition-transform hover:scale-110',
                        formData.color === color && 'ring-2 ring-offset-2 ring-foreground scale-110'
                      )}
                      style={{ background: color }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {currentTab === 'details' && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Status</Label>
                  <select
                    value={formData.status || 'planning'}
                    onChange={e => update('status', e.target.value as ProjectStatus)}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  >
                    <option value="planning">Planning</option>
                    <option value="active">Active</option>
                    <option value="on_hold">On Hold</option>
                    <option value="delayed">Delayed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Type</Label>
                  <select
                    value={formData.type || 'implementation'}
                    onChange={e => update('type', e.target.value as ProjectType)}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  >
                    <option value="implementation">Implementation</option>
                    <option value="support">Support</option>
                    <option value="consulting">Consulting</option>
                    <option value="development">Development</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Priority</Label>
                  <select
                    value={formData.priority || 'medium'}
                    onChange={e => update('priority', e.target.value as ProjectPriority)}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Budget</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={formData.budget || ''}
                    onChange={e => update('budget', parseFloat(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Currency</Label>
                  <select
                    value={formData.currency || 'USD'}
                    onChange={e => update('currency', e.target.value)}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="SGD">SGD</option>
                    <option value="INR">INR</option>
                    <option value="AUD">AUD</option>
                  </select>
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Description</Label>
                <Textarea
                  placeholder="Enter project description..."
                  value={formData.description || ''}
                  onChange={e => update('description', e.target.value)}
                  className="mt-1 resize-none"
                  rows={3}
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Modules Included</Label>
                <Input
                  placeholder="e.g. Employee Central, Recruiting (comma separated)"
                  value={formData.modulesIncluded?.join(', ') || ''}
                  onChange={e => update('modulesIncluded', e.target.value.split(',').map(m => m.trim()).filter(Boolean))}
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Tags</Label>
                <Input
                  placeholder="e.g. SAP, HR, Cloud (comma separated)"
                  value={formData.tags?.join(', ') || ''}
                  onChange={e => update('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Notes</Label>
                <Textarea
                  placeholder="Internal notes..."
                  value={formData.notes || ''}
                  onChange={e => update('notes', e.target.value)}
                  className="mt-1 resize-none"
                  rows={2}
                />
              </div>
            </>
          )}

          {currentTab === 'team' && (
            <>
              <div>
                <Label className="text-xs font-semibold">Project Manager</Label>
                <select
                  value={formData.managerId || ''}
                  onChange={e => {
                    const user = users.find(u => u.id === e.target.value);
                    if (user) { update('managerId', user.id); update('manager', user.name); }
                  }}
                  className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                >
                  {users.filter(u => ['manager', 'super_admin'].includes(u.role)).map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.designation})</option>
                  ))}
                </select>
              </div>

              <div>
                <Label className="text-xs font-semibold">Team Members</Label>
                <p className="text-xs text-muted-foreground mb-2">Select employees who can access this project</p>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-border rounded-lg p-3">
                  {users.map(user => (
                    <label key={user.id} className="flex items-center gap-3 cursor-pointer hover:bg-muted/50 rounded-md p-1.5 transition-colors">
                      <input
                        type="checkbox"
                        checked={formData.employeeIds?.includes(user.id) || false}
                        onChange={e => {
                          const current = formData.employeeIds || [];
                          update('employeeIds', e.target.checked 
                            ? [...current, user.id]
                            : current.filter(id => id !== user.id)
                          );
                        }}
                        className="rounded"
                      />
                      <div>
                        <p className="text-xs font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.designation} · {user.department}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Departments</Label>
                <Input
                  placeholder="e.g. HR, Finance, IT (comma separated)"
                  value={formData.departments?.join(', ') || ''}
                  onChange={e => update('departments', e.target.value.split(',').map(d => d.trim()).filter(Boolean))}
                  className="mt-1"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="flex items-center gap-2">
            {(['basic', 'details', 'team'] as const).map((tab, i) => (
              <div key={tab} className={cn(
                'w-2 h-2 rounded-full transition-colors',
                currentTab === tab ? 'bg-primary' : 'bg-muted'
              )} />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            {currentTab !== 'team' && (
              <Button
                variant="outline"
                onClick={() => setCurrentTab(currentTab === 'basic' ? 'details' : 'team')}
              >
                Next
              </Button>
            )}
            <Button onClick={handleSubmit} className="gradient-primary border-0 text-white hover:opacity-90">
              {editProject ? 'Update Project' : 'Create Project'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
