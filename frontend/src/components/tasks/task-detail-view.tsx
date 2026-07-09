'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { Task, TaskComment } from '@/types';
import { PriorityBadge } from '@/components/common/priority-badge';
import { StatusBadge } from '@/components/common/status-badge';
import { ProgressBar } from '@/components/common/progress-bar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  CheckSquare, Calendar, Clock, User, Paperclip, MessageSquare,
  History, Link2, Mail, MessageCircle, ArrowLeft, Edit, Trash2,
  Play, Pause, Check, X, Plus, ChevronRight, Flag, Tag,
  AlertCircle, BarChart2, ThumbsUp
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import Link from 'next/link';

interface TaskDetailViewProps {
  task: Task;
}

const tabs = ['Details', 'Comments', 'Checklist', 'Attachments', 'History', 'Time Tracking'];

export function TaskDetailView({ task }: TaskDetailViewProps) {
  const { updateTask, currentUser, users } = useAppStore();
  const [activeTab, setActiveTab] = useState('Details');
  const [newComment, setNewComment] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [editingStatus, setEditingStatus] = useState(false);
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const handleStatusChange = (newStatus: Task['status']) => {
    updateTask(task.id, { status: newStatus, updatedAt: new Date().toISOString() });
    setEditingStatus(false);
    toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
  };

  const handleCompletionChange = (value: number) => {
    updateTask(task.id, { completionPercent: value });
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const comment: TaskComment = {
      id: `c${Date.now()}`,
      taskId: task.id,
      userId: currentUser.id,
      userName: currentUser.name,
      content: newComment,
      createdAt: new Date().toISOString(),
    };
    const updatedComments = [...(task.comments || []), comment];
    updateTask(task.id, { comments: updatedComments });
    setNewComment('');
    toast.success('Comment added');
  };

  const handleChecklistToggle = (itemId: string) => {
    const updated = (task.checklist || []).map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    updateTask(task.id, { checklist: updated });
  };

  const handleAddChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    const item = { id: `cl${Date.now()}`, text: newChecklistItem, completed: false };
    updateTask(task.id, { checklist: [...(task.checklist || []), item] });
    setNewChecklistItem('');
  };

  const handleApprove = () => {
    updateTask(task.id, { approvalStatus: 'approved', status: 'completed', completionPercent: 100 });
    toast.success('Task approved and marked as completed!');
  };

  const handleReject = () => {
    updateTask(task.id, { approvalStatus: 'rejected', status: 'open' });
    toast.error('Task rejected and reopened');
  };

  const checklist = task.checklist || [];
  const completedChecklist = checklist.filter(c => c.completed).length;
  const comments = task.comments || [];

  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-in-up">
      {/* Back + Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/tasks" className="hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          Tasks
        </Link>
        <ChevronRight className="w-3 h-3" />
        <Link href={`/projects/${task.projectId}`} className="hover:text-foreground">{task.projectName}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-foreground font-medium truncate">{task.taskId}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Task Header */}
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-xs text-muted-foreground">{task.taskId}</span>
                  <PriorityBadge priority={task.priority} />
                  {task.source !== 'manual' && (
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground">
                      {task.source === 'email' ? <Mail className="w-3 h-3" /> : <MessageCircle className="w-3 h-3" />}
                      {task.source}
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold text-foreground mb-3">{task.title}</h1>
                {task.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">{task.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {editingStatus ? (
                  <select
                    value={task.status}
                    onChange={e => handleStatusChange(e.target.value as Task['status'])}
                    onBlur={() => setEditingStatus(false)}
                    autoFocus
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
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
                ) : (
                  <button onClick={() => setEditingStatus(true)}>
                    <StatusBadge status={task.status} />
                  </button>
                )}
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Completion</span>
                <span className="text-sm font-bold text-foreground">{task.completionPercent}%</span>
              </div>
              <ProgressBar value={task.completionPercent} size="lg" />
              <input
                type="range"
                min={0}
                max={100}
                value={task.completionPercent}
                onChange={e => handleCompletionChange(parseInt(e.target.value))}
                className="w-full h-1 appearance-none rounded-full cursor-pointer bg-transparent"
              />
            </div>

            {/* Tags */}
            {task.tags && task.tags.length > 0 && (
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                {task.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}

            {/* Approval */}
            {task.approvalRequired && (
              <div className={cn(
                'mt-4 p-3 rounded-lg border flex items-center justify-between',
                task.approvalStatus === 'pending' ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800' :
                task.approvalStatus === 'approved' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800' :
                'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
              )}>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-xs font-semibold">
                    Approval {task.approvalStatus === 'pending' ? 'Required' : task.approvalStatus || 'Required'}
                  </span>
                </div>
                {task.approvalStatus === 'pending' && ['super_admin', 'manager', 'team_lead'].includes(currentUser.role) && (
                  <div className="flex items-center gap-2">
                    <Button size="sm" className="h-7 text-xs bg-emerald-500 hover:bg-emerald-600 text-white border-0" onClick={handleApprove}>
                      <Check className="w-3 h-3 mr-1" />Approve
                    </Button>
                    <Button size="sm" variant="outline" className="h-7 text-xs text-red-500" onClick={handleReject}>
                      <X className="w-3 h-3 mr-1" />Reject
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="flex border-b border-border overflow-x-auto scrollbar-hidden">
              {tabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors border-b-2',
                    activeTab === tab
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab === 'Comments' && <MessageSquare className="w-3.5 h-3.5" />}
                  {tab === 'Checklist' && <CheckSquare className="w-3.5 h-3.5" />}
                  {tab === 'Attachments' && <Paperclip className="w-3.5 h-3.5" />}
                  {tab === 'History' && <History className="w-3.5 h-3.5" />}
                  {tab}
                  {tab === 'Comments' && comments.length > 0 && (
                    <span className="bg-primary/10 text-primary rounded-full px-1.5 py-0.5 text-[10px]">{comments.length}</span>
                  )}
                  {tab === 'Checklist' && checklist.length > 0 && (
                    <span className="bg-primary/10 text-primary rounded-full px-1.5 py-0.5 text-[10px]">{completedChecklist}/{checklist.length}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-5">
              {/* Comments Tab */}
              {activeTab === 'Comments' && (
                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">No comments yet. Be the first to comment!</p>
                  ) : (
                    comments.map(comment => (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                            {comment.userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 bg-muted/50 rounded-xl p-3">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-foreground">{comment.userName}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {format(new Date(comment.createdAt), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-foreground">{comment.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <div className="flex gap-3 mt-4 pt-4 border-t border-border">
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className="text-xs font-bold gradient-primary text-white">
                        {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Add a comment..."
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        className="resize-none text-sm"
                        rows={2}
                      />
                      <Button
                        size="sm"
                        className="mt-2 gradient-primary border-0 text-white hover:opacity-90"
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                      >
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Checklist Tab */}
              {activeTab === 'Checklist' && (
                <div className="space-y-3">
                  {checklist.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted-foreground">{completedChecklist} of {checklist.length} completed</span>
                        <span className="text-xs font-bold text-primary">{Math.round((completedChecklist / checklist.length) * 100)}%</span>
                      </div>
                      <ProgressBar value={completedChecklist} max={checklist.length} size="sm" />
                    </div>
                  )}
                  {checklist.map(item => (
                    <label key={item.id} className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleChecklistToggle(item.id)}
                        className="w-4 h-4 rounded"
                      />
                      <span className={cn(
                        'text-sm flex-1',
                        item.completed && 'line-through text-muted-foreground'
                      )}>
                        {item.text}
                      </span>
                      {item.completed && <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />}
                    </label>
                  ))}
                  <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                    <Input
                      placeholder="Add checklist item..."
                      value={newChecklistItem}
                      onChange={e => setNewChecklistItem(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddChecklistItem()}
                      className="text-sm"
                    />
                    <Button variant="outline" onClick={handleAddChecklistItem}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Details Tab */}
              {activeTab === 'Details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Task ID</p>
                      <p className="font-mono font-bold text-foreground">{task.taskId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Type</p>
                      <p className="font-semibold capitalize text-foreground">{task.type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Module</p>
                      <p className="font-semibold text-foreground">{task.module || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Sprint</p>
                      <p className="font-semibold text-foreground">{task.sprint || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Source</p>
                      <p className="font-semibold capitalize text-foreground">{task.source?.replace('_', ' ')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Recurring</p>
                      <p className="font-semibold text-foreground">{task.isRecurring ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Estimated Hours</p>
                      <p className="font-semibold text-foreground">{task.estimatedHours || '—'} hrs</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Actual Hours</p>
                      <p className="font-semibold text-foreground">{task.actualHours || '—'} hrs</p>
                    </div>
                  </div>
                  {task.linkedEmailId && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-500" />
                        <span className="text-xs font-medium text-blue-700 dark:text-blue-400">Linked Email: {task.linkedEmailId}</span>
                      </div>
                    </div>
                  )}
                  {task.linkedTeamsMessageId && (
                    <div className="p-3 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-4 h-4 text-purple-500" />
                        <span className="text-xs font-medium text-purple-700 dark:text-purple-400">Linked Teams Message: {task.linkedTeamsMessageId}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Attachments Tab */}
              {activeTab === 'Attachments' && (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                    <Paperclip className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground">Drop files here or click to upload</p>
                    <p className="text-xs text-muted-foreground mt-1">Supports: PDF, Excel, Images, Videos, ZIP</p>
                  </div>
                  {(!task.attachments || task.attachments.length === 0) && (
                    <p className="text-sm text-muted-foreground text-center">No attachments yet</p>
                  )}
                </div>
              )}

              {/* History Tab */}
              {activeTab === 'History' && (
                <div className="space-y-3">
                  {[
                    { action: 'Task created', user: task.createdByName, time: task.createdAt, color: 'bg-emerald-500' },
                    { action: 'Status changed to In Progress', user: task.assigneeName, time: task.updatedAt, color: 'bg-blue-500' },
                  ].map((event, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <div className={cn('w-2 h-2 rounded-full mt-2 flex-shrink-0', event.color)} />
                      <div>
                        <p className="text-xs font-medium text-foreground">{event.action}</p>
                        <p className="text-xs text-muted-foreground">by {event.user} · {format(new Date(event.time), 'MMM d, h:mm a')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Time Tracking Tab */}
              {activeTab === 'Time Tracking' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                    <div>
                      <p className="text-xs text-muted-foreground">Estimated</p>
                      <p className="text-lg font-bold text-foreground">{task.estimatedHours || 0}h</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Logged</p>
                      <p className="text-lg font-bold text-primary">{task.actualHours || 0}h</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Remaining</p>
                      <p className="text-lg font-bold text-emerald-500">{Math.max(0, (task.estimatedHours || 0) - (task.actualHours || 0))}h</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => { setIsTracking(!isTracking); toast.info(isTracking ? 'Timer stopped' : 'Timer started'); }}
                      className={cn(isTracking ? 'bg-red-500 hover:bg-red-600' : 'gradient-primary', 'border-0 text-white')}
                    >
                      {isTracking ? <><Pause className="w-4 h-4 mr-1" />Stop</> : <><Play className="w-4 h-4 mr-1" />Start</>}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">No time entries yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Task Meta */}
          <div className="bg-card rounded-xl border border-border p-4 space-y-4">
            <h3 className="text-sm font-bold text-foreground">Task Details</h3>
            
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <User className="w-3 h-3" />Assignee
                </p>
                <div className="flex items-center gap-2">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                      {task.assigneeName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{task.assigneeName}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <User className="w-3 h-3" />Reporter
                </p>
                <div className="flex items-center gap-2">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="text-xs font-bold bg-muted text-muted-foreground">
                      {task.reporterName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-xs font-semibold text-foreground">{task.reporterName}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />Start Date
                </p>
                <p className="text-xs font-semibold text-foreground">
                  {task.startDate ? format(new Date(task.startDate), 'MMM d, yyyy') : '—'}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />Due Date
                </p>
                <p className="text-xs font-semibold text-foreground">
                  {format(new Date(task.dueDate), 'MMM d, yyyy')}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Clock className="w-3 h-3" />Estimated
                </p>
                <p className="text-xs font-semibold text-foreground">{task.estimatedHours || '—'} hours</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Project</p>
                <Link href={`/projects/${task.projectId}`} className="text-xs font-semibold text-primary hover:underline">
                  {task.projectName}
                </Link>
              </div>

              {task.module && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Module</p>
                  <p className="text-xs font-semibold text-foreground">{task.module}</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Status Update */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-bold text-foreground mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => handleStatusChange('in_progress')}
              >
                <Play className="w-3 h-3 mr-1" />Start
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => handleStatusChange('blocked')}
              >
                <X className="w-3 h-3 mr-1" />Block
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => handleStatusChange('completed')}
              >
                <Check className="w-3 h-3 mr-1" />Complete
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => handleStatusChange('waiting')}
              >
                <Pause className="w-3 h-3 mr-1" />Wait
              </Button>
            </div>
          </div>

          {/* Created Info */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-3">Created By</h3>
            <div className="flex items-center gap-2">
              <Avatar className="w-7 h-7">
                <AvatarFallback className="text-xs font-bold bg-muted text-muted-foreground">
                  {task.createdByName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xs font-semibold text-foreground">{task.createdByName}</p>
                <p className="text-[10px] text-muted-foreground">{format(new Date(task.createdAt), 'MMM d, yyyy')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
