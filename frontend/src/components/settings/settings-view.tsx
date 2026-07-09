'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Settings, User, Shield, Bell, Zap, Palette, Globe, 
  Key, Database, FileText, Clock, Users, CheckSquare,
  Moon, Sun, Monitor, Mail, MessageSquare, Check, X, RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useAppStore as useStore } from '@/store/app-store';

const settingsSections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'integrations', label: 'Integrations', icon: Zap },
  { id: 'permissions', label: 'Roles & Permissions', icon: Shield },
  { id: 'working_hours', label: 'Working Hours', icon: Clock },
  { id: 'widgets', label: 'Dashboard Widgets', icon: Monitor },
  { id: 'api_keys', label: 'API Keys', icon: Key },
  { id: 'audit', label: 'Audit Logs', icon: FileText },
  { id: 'backup', label: 'Backup', icon: Database },
];

export function SettingsView() {
  const { currentUser, theme, setTheme, dashboardWidgets, toggleWidget, updateUser } = useAppStore();
  const [activeSection, setActiveSection] = useState('profile');
  const [outlookConnected, setOutlookConnected] = useState(false);
  const [teamsConnected, setTeamsConnected] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true, teams: true, inApp: true, push: true, desktop: false,
    taskAssigned: true, commentAdded: true, dueTomorrow: true, taskCompleted: false, approvalRequired: true, overdue: true, projectUpdated: true,
  });
  const [formData, setFormData] = useState({
    name: currentUser.name,
    email: currentUser.email,
    designation: currentUser.designation || '',
    department: currentUser.department || '',
    country: currentUser.country || '',
    timezone: currentUser.timezone || 'UTC',
  });

  const handleSaveProfile = () => {
    updateUser(currentUser.id, formData);
    toast.success('Profile updated successfully!');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your account and preferences" icon={Settings} />
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="bg-card rounded-xl border border-border p-2">
          <nav className="space-y-0.5">
            {settingsSections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  activeSection === section.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <section.icon className="w-4 h-4 flex-shrink-0" />
                {section.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 bg-card rounded-xl border border-border p-6">
          {/* Profile */}
          {activeSection === 'profile' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Profile Settings</h3>
                <p className="text-sm text-muted-foreground mt-1">Update your personal information</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-semibold">Full Name</Label>
                  <Input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Email</Label>
                  <Input type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Designation</Label>
                  <Input value={formData.designation} onChange={e => setFormData(p => ({ ...p, designation: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Department</Label>
                  <Input value={formData.department} onChange={e => setFormData(p => ({ ...p, department: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Country</Label>
                  <Input value={formData.country} onChange={e => setFormData(p => ({ ...p, country: e.target.value }))} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Timezone</Label>
                  <select value={formData.timezone} onChange={e => setFormData(p => ({ ...p, timezone: e.target.value }))}
                    className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm">
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">New York (EST)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Asia/Singapore">Singapore (SGT)</option>
                    <option value="Asia/Kolkata">India (IST)</option>
                    <option value="Australia/Sydney">Sydney (AEST)</option>
                  </select>
                </div>
              </div>
              <Button onClick={handleSaveProfile} className="gradient-primary border-0 text-white hover:opacity-90">
                Save Changes
              </Button>
            </div>
          )}

          {/* Notifications */}
          {activeSection === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Notification Settings</h3>
                <p className="text-sm text-muted-foreground mt-1">Configure how you receive notifications</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Notification Channels</h4>
                <div className="space-y-3">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email', icon: Mail },
                    { key: 'teams', label: 'Microsoft Teams', desc: 'Get updates in Teams channels', icon: MessageSquare },
                    { key: 'inApp', label: 'In-App Notifications', desc: 'Show notifications in the app', icon: Bell },
                    { key: 'push', label: 'Push Notifications', desc: 'Mobile push notifications', icon: Bell },
                    { key: 'desktop', label: 'Desktop Notifications', desc: 'Browser desktop notifications', icon: Monitor },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex items-center gap-3">
                        <item.icon className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{item.label}</p>
                          <p className="text-xs text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications[item.key as keyof typeof notifications] as boolean}
                        onCheckedChange={v => setNotifications(p => ({ ...p, [item.key]: v }))}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Notification Events</h4>
                <div className="space-y-2">
                  {[
                    { key: 'taskAssigned', label: 'Task Assigned to Me' },
                    { key: 'commentAdded', label: 'Comment Added' },
                    { key: 'dueTomorrow', label: 'Task Due Tomorrow' },
                    { key: 'taskCompleted', label: 'Task Completed' },
                    { key: 'approvalRequired', label: 'Approval Required' },
                    { key: 'overdue', label: 'Overdue Tasks' },
                    { key: 'projectUpdated', label: 'Project Updated' },
                  ].map(item => (
                    <label key={item.key} className="flex items-center justify-between p-3 hover:bg-muted/30 rounded-lg cursor-pointer transition-colors">
                      <span className="text-sm text-foreground">{item.label}</span>
                      <Switch
                        checked={notifications[item.key as keyof typeof notifications] as boolean}
                        onCheckedChange={v => setNotifications(p => ({ ...p, [item.key]: v }))}
                      />
                    </label>
                  ))}
                </div>
              </div>
              <Button className="gradient-primary border-0 text-white hover:opacity-90" onClick={() => toast.success('Notification settings saved!')}>
                Save Preferences
              </Button>
            </div>
          )}

          {/* Appearance */}
          {activeSection === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Appearance</h3>
                <p className="text-sm text-muted-foreground mt-1">Customize the look and feel of the application</p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Theme</h4>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: 'light', label: 'Light', icon: Sun },
                    { value: 'dark', label: 'Dark', icon: Moon },
                    { value: 'system', label: 'System', icon: Monitor },
                  ].map(themeOpt => (
                    <button
                      key={themeOpt.value}
                      onClick={() => setTheme(themeOpt.value as 'light' | 'dark' | 'system')}
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                        theme === themeOpt.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                      )}
                    >
                      <themeOpt.icon className={cn('w-5 h-5', theme === themeOpt.value ? 'text-primary' : 'text-muted-foreground')} />
                      <span className={cn('text-xs font-semibold', theme === themeOpt.value ? 'text-primary' : 'text-foreground')}>{themeOpt.label}</span>
                      {theme === themeOpt.value && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Language</h4>
                <select className="w-full max-w-xs h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground">
                  <option value="en">English</option>
                  <option value="de">German</option>
                  <option value="fr">French</option>
                  <option value="es">Spanish</option>
                  <option value="ar">Arabic</option>
                </select>
              </div>
            </div>
          )}

          {/* Integrations */}
          {activeSection === 'integrations' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Integrations</h3>
                <p className="text-sm text-muted-foreground mt-1">Connect external services to enhance your workflow</p>
              </div>

              {/* Microsoft Outlook */}
              <div className="p-4 border border-border rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
                      <Mail className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Microsoft Outlook</p>
                      <p className="text-xs text-muted-foreground">Auto-create tasks from emails with action items</p>
                      {outlookConnected && (
                        <p className="text-xs text-emerald-500 mt-0.5 flex items-center gap-1"><Check className="w-3 h-3" />Connected</p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant={outlookConnected ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => { setOutlookConnected(!outlookConnected); toast.success(outlookConnected ? 'Outlook disconnected' : 'Outlook connected successfully!'); }}
                    className={cn(!outlookConnected && 'gradient-primary border-0 text-white hover:opacity-90')}
                  >
                    {outlookConnected ? 'Disconnect' : 'Connect'}
                  </Button>
                </div>
                {outlookConnected && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs font-medium text-foreground mb-2">AI Detection Keywords</p>
                    <div className="flex flex-wrap gap-1">
                      {['Task', 'Issue', 'Action Item', 'Follow Up', 'Deadline', 'Please do'].map(kw => (
                        <span key={kw} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">{kw}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Microsoft Teams */}
              <div className="p-4 border border-border rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/30 flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-purple-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Microsoft Teams</p>
                      <p className="text-xs text-muted-foreground">Convert Teams messages into tasks with one click</p>
                      {teamsConnected && (
                        <p className="text-xs text-emerald-500 mt-0.5 flex items-center gap-1"><Check className="w-3 h-3" />Connected</p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant={teamsConnected ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => { setTeamsConnected(!teamsConnected); toast.success(teamsConnected ? 'Teams disconnected' : 'Teams connected successfully!'); }}
                    className={cn(!teamsConnected && 'gradient-primary border-0 text-white hover:opacity-90')}
                  >
                    {teamsConnected ? 'Disconnect' : 'Connect'}
                  </Button>
                </div>
                {teamsConnected && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs font-medium text-foreground mb-2">AI Trigger Phrases</p>
                    <div className="flex flex-wrap gap-1">
                      {['Please do', 'Can you', 'Action:', 'Need by', 'Follow up', 'Deadline'].map(kw => (
                        <span key={kw} className="px-2 py-0.5 bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 text-xs rounded-full">{kw}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Azure AD */}
              <div className="p-4 border border-border rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/30 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-sky-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Microsoft Azure AD</p>
                      <p className="text-xs text-muted-foreground">Single Sign-On with Azure Active Directory</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Configure SSO</Button>
                </div>
              </div>
            </div>
          )}

          {/* Dashboard Widgets */}
          {activeSection === 'widgets' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Dashboard Widgets</h3>
                <p className="text-sm text-muted-foreground mt-1">Enable or disable widgets on your dashboard</p>
              </div>
              <div className="space-y-2">
                {dashboardWidgets.map(widget => (
                  <div key={widget.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-foreground">{widget.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{widget.type} · {widget.size}</p>
                    </div>
                    <Switch checked={widget.enabled} onCheckedChange={() => toggleWidget(widget.id)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* API Keys */}
          {activeSection === 'api_keys' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">API Keys</h3>
                <p className="text-sm text-muted-foreground mt-1">Manage API keys for external integrations</p>
              </div>
              <div className="space-y-4">
                <div className="p-4 border border-border rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-foreground">Production API Key</p>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">Active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input value="tm_prod_••••••••••••••••••••••••" readOnly className="font-mono text-xs" />
                    <Button variant="outline" size="sm"><RefreshCw className="w-3.5 h-3.5" /></Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Created: Jul 1, 2024 · Last used: Today</p>
                </div>
                <Button className="gradient-primary border-0 text-white hover:opacity-90 gap-2">
                  <Key className="w-4 h-4" />Generate New Key
                </Button>
              </div>
            </div>
          )}

          {/* Roles & Permissions */}
          {activeSection === 'permissions' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Roles & Permissions</h3>
                <p className="text-sm text-muted-foreground mt-1">Manage role-based access control</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-3 text-xs font-semibold text-muted-foreground">Permission</th>
                      <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Super Admin</th>
                      <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Manager</th>
                      <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Team Lead</th>
                      <th className="text-center p-3 text-xs font-semibold text-muted-foreground">Employee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Create Projects', true, true, false, false],
                      ['Delete Projects', true, false, false, false],
                      ['Create Entities', true, true, false, false],
                      ['Create Tasks', true, true, true, false],
                      ['Assign Tasks', true, true, true, false],
                      ['View All Tasks', true, true, false, false],
                      ['Approve Tasks', true, true, true, false],
                      ['Manage Users', true, true, false, false],
                      ['Configure Integrations', true, false, false, false],
                      ['View Reports', true, true, true, false],
                      ['View Analytics', true, true, true, false],
                      ['Upload Files', true, true, true, true],
                      ['Post Comments', true, true, true, true],
                    ].map(([perm, ...roles]) => (
                      <tr key={perm as string} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="p-3 text-xs font-medium text-foreground">{perm as string}</td>
                        {roles.map((allowed, i) => (
                          <td key={i} className="p-3 text-center">
                            {allowed ? (
                              <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                            ) : (
                              <X className="w-4 h-4 text-muted-foreground mx-auto" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Working Hours */}
          {activeSection === 'working_hours' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Working Hours</h3>
                <p className="text-sm text-muted-foreground mt-1">Configure business hours and working days</p>
              </div>
              <div className="space-y-3">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => (
                  <div key={day} className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
                    <Switch defaultChecked={i < 5} />
                    <span className="text-sm font-medium text-foreground w-24">{day}</span>
                    <div className="flex items-center gap-2">
                      <Input type="time" defaultValue="09:00" className="w-28" />
                      <span className="text-xs text-muted-foreground">to</span>
                      <Input type="time" defaultValue="18:00" className="w-28" />
                    </div>
                  </div>
                ))}
              </div>
              <Button className="gradient-primary border-0 text-white hover:opacity-90" onClick={() => toast.success('Working hours saved!')}>
                Save Settings
              </Button>
            </div>
          )}

          {/* Audit Logs */}
          {activeSection === 'audit' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Audit Logs</h3>
                <p className="text-sm text-muted-foreground mt-1">Track all system activities and changes</p>
              </div>
              <div className="space-y-2">
                {[
                  { user: 'Sarah Williams', action: 'Updated project status', entity: 'Oracle ERP Upgrade', time: '2 hours ago', type: 'update' },
                  { user: 'Michael Chen', action: 'Created task', entity: 'Requirements Gathering - EC', time: '4 hours ago', type: 'create' },
                  { user: 'Alex Johnson', action: 'Deleted task', entity: 'Old Configuration Task', time: '1 day ago', type: 'delete' },
                  { user: 'Priya Patel', action: 'Uploaded attachment', entity: 'UAT Testing - Recruiting Module', time: '2 days ago', type: 'create' },
                  { user: 'James Wilson', action: 'Changed role permission', entity: 'Employee Role', time: '3 days ago', type: 'update' },
                ].map((log, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0',
                      log.type === 'create' ? 'bg-emerald-500' : log.type === 'delete' ? 'bg-red-500' : 'bg-blue-500'
                    )} />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-foreground">{log.user} <span className="font-normal text-muted-foreground">{log.action}</span></p>
                      <p className="text-xs text-muted-foreground">{log.entity}</p>
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Backup */}
          {activeSection === 'backup' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-foreground">Backup & Recovery</h3>
                <p className="text-sm text-muted-foreground mt-1">Manage data backups and restoration</p>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">Last Backup</p>
                  <p className="text-xs text-muted-foreground mt-1">July 9, 2026 at 03:00 AM (Automatic)</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" className="gap-2" onClick={() => toast.success('Backup started...')}>
                    <Database className="w-4 h-4" />Create Backup Now
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <RefreshCw className="w-4 h-4" />Restore from Backup
                  </Button>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Auto-backup Schedule</h4>
                  <select className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground">
                    <option>Daily at 3:00 AM</option>
                    <option>Every 6 hours</option>
                    <option>Weekly</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
