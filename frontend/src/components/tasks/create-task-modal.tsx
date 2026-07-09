'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X, CheckSquare, AlertCircle, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Task, TaskStatus, TaskPriority, TaskSource } from '@/types';

interface CreateTaskModalProps {
  open: boolean;
  onClose: () => void;
  editTask?: Task | null;
  defaultProjectId?: string;
}

export function CreateTaskModal({ open, onClose, editTask, defaultProjectId }: CreateTaskModalProps) {
  const { addTask, updateTask, tasks, projects, users, currentUser } = useAppStore();
  
  const [formData, setFormData] = useState<Partial<Task>>(editTask || {
    title: '',
    description: '',
    projectId: defaultProjectId || projects[0]?.id || '',
    projectName: projects.find(p => p.id === (defaultProjectId || projects[0]?.id))?.name || '',
    type: 'task',
    assigneeId: currentUser.id,
    assigneeName: currentUser.name,
    reporterId: currentUser.id,
    reporterName: currentUser.name,
    createdById: currentUser.id,
    createdByName: currentUser.name,
    dueDate: '',
    startDate: '',
    estimatedHours: undefined,
    priority: 'medium',
    status: 'new',
    source: 'manual',
    tags: [],
    completionPercent: 0,
    approvalRequired: false,
    isRecurring: false,
    checklist: [],
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title?.trim()) newErrors.title = 'Task title is required';
    if (!formData.dueDate) newErrors.dueDate = 'Due date is required';
    if (!formData.projectId) newErrors.projectId = 'Project is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateTaskId = () => {
    const prefix = 'TSK';
    const num = tasks.length + 1;
    return `${prefix}-${String(num + 10).padStart(3, '0')}`;
  };

  const handleSubmit = () => {
    if (!validate()) {
      toast.error('Please fix the errors before submitting');
      return;
    }
    
    const project = projects.find(p => p.id === formData.projectId);
    const assignee = users.find(u => u.id === formData.assigneeId);
    
    if (editTask) {
      updateTask(editTask.id, { ...formData, updatedAt: new Date().toISOString() });
      toast.success('Task updated successfully!');
    } else {
      const newTask: Task = {
        ...formData as Task,
        id: `t${Date.now()}`,
        taskId: generateTaskId(),
        projectName: project?.name || '',
        assigneeName: assignee?.name || currentUser.name,
        reporterName: currentUser.name,
        createdByName: currentUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      addTask(newTask);
      toast.success('Task created successfully!');
    }
    onClose();
  };

  const update = (field: string, value: unknown) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'projectId') {
        const project = projects.find(p => p.id === value);
        updated.projectName = project?.name || '';
      }
      return updated;
    });
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const addChecklistItem = () => {
    if (newChecklistItem.trim()) {
      const item = { id: `cl${Date.now()}`, text: newChecklistItem.trim(), completed: false };
      update('checklist', [...(formData.checklist || []), item]);
      setNewChecklistItem('');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-base font-bold text-foreground">
              {editTask ? 'Edit Task' : 'Create New Task'}
            </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <Label className="text-xs font-semibold">Task Title *</Label>
            <Input
              placeholder="Enter task title..."
              value={formData.title || ''}
              onChange={e => update('title', e.target.value)}
              className={cn('mt-1', errors.title && 'border-red-500')}
              autoFocus
            />
            {errors.title && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.title}</p>}
          </div>

          <div>
            <Label className="text-xs font-semibold">Description</Label>
            <Textarea
              placeholder="Describe the task..."
              value={formData.description || ''}
              onChange={e => update('description', e.target.value)}
              className="mt-1 resize-none"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Project *</Label>
              <select
                value={formData.projectId || ''}
                onChange={e => update('projectId', e.target.value)}
                className={cn('mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm', errors.projectId && 'border-red-500')}
              >
                <option value="">Select Project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Task Type</Label>
              <select
                value={formData.type || 'task'}
                onChange={e => update('type', e.target.value)}
                className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="task">Task</option>
                <option value="bug">Bug</option>
                <option value="feature">Feature</option>
                <option value="story">Story</option>
                <option value="epic">Epic</option>
                <option value="milestone">Milestone</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Priority</Label>
              <select
                value={formData.priority || 'medium'}
                onChange={e => update('priority', e.target.value as TaskPriority)}
                className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="critical">🔴 Critical</option>
                <option value="high">🟠 High</option>
                <option value="medium">🔵 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Status</Label>
              <select
                value={formData.status || 'new'}
                onChange={e => update('status', e.target.value as TaskStatus)}
                className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="new">New</option>
                <option value="open">Open</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="waiting">Waiting</option>
                <option value="blocked">Blocked</option>
                <option value="completed">Completed</option>
                <option value="closed">Closed</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold">Assignee</Label>
            <select
              value={formData.assigneeId || ''}
              onChange={e => {
                const user = users.find(u => u.id === e.target.value);
                if (user) { update('assigneeId', user.id); update('assigneeName', user.name); }
              }}
              className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
            >
              {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.designation})</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Start Date</Label>
              <Input type="date" value={formData.startDate || ''} onChange={e => update('startDate', e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs font-semibold">Due Date *</Label>
              <Input
                type="date"
                value={formData.dueDate || ''}
                onChange={e => update('dueDate', e.target.value)}
                className={cn('mt-1', errors.dueDate && 'border-red-500')}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Estimated Hours</Label>
              <Input type="number" placeholder="0" value={formData.estimatedHours || ''} onChange={e => update('estimatedHours', parseFloat(e.target.value))} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs font-semibold">Task Source</Label>
              <select
                value={formData.source || 'manual'}
                onChange={e => update('source', e.target.value as TaskSource)}
                className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
              >
                <option value="manual">Manual</option>
                <option value="project">Project</option>
                <option value="email">Email</option>
                <option value="teams">Microsoft Teams</option>
                <option value="excel_import">Excel Import</option>
                <option value="api">API</option>
                <option value="recurring">Recurring</option>
              </select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold">Tags</Label>
            <Input
              placeholder="e.g. configuration, testing (comma separated)"
              value={formData.tags?.join(', ') || ''}
              onChange={e => update('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
              className="mt-1"
            />
          </div>

          {/* Checklist */}
          <div>
            <Label className="text-xs font-semibold">Checklist</Label>
            <div className="mt-1 space-y-1.5">
              {formData.checklist?.map(item => (
                <div key={item.id} className="flex items-center gap-2 group">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={e => {
                      const updated = (formData.checklist || []).map(cl => 
                        cl.id === item.id ? { ...cl, completed: e.target.checked } : cl
                      );
                      update('checklist', updated);
                    }}
                    className="rounded"
                  />
                  <span className={cn('text-xs flex-1', item.completed && 'line-through text-muted-foreground')}>
                    {item.text}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 opacity-0 group-hover:opacity-100"
                    onClick={() => update('checklist', (formData.checklist || []).filter(cl => cl.id !== item.id))}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Add checklist item..."
                  value={newChecklistItem}
                  onChange={e => setNewChecklistItem(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addChecklistItem()}
                  className="text-xs h-7"
                />
                <Button variant="outline" size="icon" className="h-7 w-7 flex-shrink-0" onClick={addChecklistItem}>
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.approvalRequired || false}
                onChange={e => update('approvalRequired', e.target.checked)}
                className="rounded"
              />
              <span className="text-xs font-medium">Requires Approval</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isRecurring || false}
                onChange={e => update('isRecurring', e.target.checked)}
                className="rounded"
              />
              <span className="text-xs font-medium">Recurring Task</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-border">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} className="gradient-primary border-0 text-white hover:opacity-90">
            {editTask ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </div>
    </div>
  );
}
