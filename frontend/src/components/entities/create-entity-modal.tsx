'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X, Building2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { Entity } from '@/types';

interface CreateEntityModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  editEntity?: Entity | null;
}

export function CreateEntityModal({ open, onClose, projectId, editEntity }: CreateEntityModalProps) {
  const { addEntity, updateEntity, entities, users, currentUser } = useAppStore();
  const [formData, setFormData] = useState<Partial<Entity>>(editEntity || {
    projectId,
    name: '', code: '', country: '', timezone: 'UTC', currency: 'USD',
    language: 'English', startDate: '', endDate: '', status: 'active',
    owner: currentUser.name, ownerId: currentUser.id, description: '', notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Entity name is required';
    if (!formData.code?.trim()) newErrors.code = 'Entity code is required';
    if (!formData.country?.trim()) newErrors.country = 'Country is required';
    
    const duplicate = entities.find(e => 
      e.projectId === projectId && e.name.toLowerCase() === formData.name?.toLowerCase() && e.id !== editEntity?.id
    );
    if (duplicate) newErrors.name = 'An entity with this name already exists in this project';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) { toast.error('Please fix errors before submitting'); return; }
    if (editEntity) {
      updateEntity(editEntity.id, formData);
      toast.success('Entity updated successfully');
    } else {
      addEntity({ ...formData as Entity, id: `e${Date.now()}`, createdAt: new Date().toISOString() });
      toast.success('Entity created successfully');
    }
    onClose();
  };

  const update = (field: string, value: unknown) => {
    setFormData(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: '' }));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-card">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-base font-bold">{editEntity ? 'Edit Entity' : 'Create Entity'}</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Entity Name *</Label>
              <Input placeholder="Singapore Entity" value={formData.name || ''} onChange={e => update('name', e.target.value)} className={cn('mt-1', errors.name && 'border-red-500')} />
              {errors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
            </div>
            <div>
              <Label className="text-xs font-semibold">Entity Code *</Label>
              <Input placeholder="SGP-001" value={formData.code || ''} onChange={e => update('code', e.target.value.toUpperCase())} className={cn('mt-1', errors.code && 'border-red-500')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Country *</Label>
              <Input placeholder="Singapore" value={formData.country || ''} onChange={e => update('country', e.target.value)} className={cn('mt-1', errors.country && 'border-red-500')} />
            </div>
            <div>
              <Label className="text-xs font-semibold">Timezone</Label>
              <select value={formData.timezone || 'UTC'} onChange={e => update('timezone', e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                <option value="Asia/Singapore">Singapore (SGT)</option>
                <option value="Asia/Kolkata">India (IST)</option>
                <option value="Australia/Sydney">Sydney (AEST)</option>
                <option value="America/New_York">New York (EST)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Currency</Label>
              <select value={formData.currency || 'USD'} onChange={e => update('currency', e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                <option value="SGD">SGD</option><option value="INR">INR</option><option value="AUD">AUD</option>
                <option value="USD">USD</option><option value="GBP">GBP</option><option value="EUR">EUR</option>
              </select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Language</Label>
              <select value={formData.language || 'English'} onChange={e => update('language', e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                <option>English</option><option>German</option><option>French</option>
                <option>Spanish</option><option>Mandarin</option><option>Hindi</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Start Date</Label>
              <Input type="date" value={formData.startDate || ''} onChange={e => update('startDate', e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs font-semibold">End Date</Label>
              <Input type="date" value={formData.endDate || ''} onChange={e => update('endDate', e.target.value)} className="mt-1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold">Status</Label>
              <select value={formData.status || 'active'} onChange={e => update('status', e.target.value)} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                <option value="active">Active</option><option value="inactive">Inactive</option><option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <Label className="text-xs font-semibold">Entity Owner</Label>
              <select value={formData.ownerId || ''} onChange={e => {
                const user = users.find(u => u.id === e.target.value);
                if (user) { update('ownerId', user.id); update('owner', user.name); }
              }} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <Label className="text-xs font-semibold">Description</Label>
            <Textarea placeholder="Entity description..." value={formData.description || ''} onChange={e => update('description', e.target.value)} className="mt-1 resize-none" rows={2} />
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t border-border">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} className="gradient-primary border-0 text-white hover:opacity-90">
            {editEntity ? 'Update' : 'Create'} Entity
          </Button>
        </div>
      </div>
    </div>
  );
}
