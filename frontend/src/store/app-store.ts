import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  User, Project, Task, Entity, Team, Notification, 
  FilterOptions, ViewMode, DashboardWidget
} from '@/types';
import { 
  mockUsers, mockProjects, mockTasks, mockEntities, 
  mockTeams, mockNotifications, currentUser 
} from '@/lib/mock-data';

interface AppState {
  // Auth
  currentUser: User;
  isAuthenticated: boolean;
  
  // Data
  users: User[];
  projects: Project[];
  tasks: Task[];
  entities: Entity[];
  teams: Team[];
  notifications: Notification[];
  
  // UI State
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  taskViewMode: ViewMode;
  projectViewMode: ViewMode;
  activeProjectId: string | null;
  filters: FilterOptions;
  
  // Dashboard widgets
  dashboardWidgets: DashboardWidget[];
  
  // Actions
  setCurrentUser: (user: User) => void;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setTaskViewMode: (mode: ViewMode) => void;
  setProjectViewMode: (mode: ViewMode) => void;
  setActiveProjectId: (id: string | null) => void;
  setFilters: (filters: FilterOptions) => void;
  
  // Project actions
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  // Task actions
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, newStatus: Task['status']) => void;
  
  // Entity actions
  addEntity: (entity: Entity) => void;
  updateEntity: (id: string, updates: Partial<Entity>) => void;
  deleteEntity: (id: string) => void;
  
  // Team actions
  addTeam: (team: Team) => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  
  // Notification actions
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Widget actions
  toggleWidget: (id: string) => void;
  reorderWidgets: (widgets: DashboardWidget[]) => void;
  
  // User actions
  addUser: (user: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
}

const defaultWidgets: DashboardWidget[] = [
  { id: 'total_projects', type: 'stat', title: 'Total Projects', enabled: true, position: 0, size: 'small' },
  { id: 'active_projects', type: 'stat', title: 'Active Projects', enabled: true, position: 1, size: 'small' },
  { id: 'delayed_projects', type: 'stat', title: 'Delayed Projects', enabled: true, position: 2, size: 'small' },
  { id: 'completed_projects', type: 'stat', title: 'Completed Projects', enabled: true, position: 3, size: 'small' },
  { id: 'total_tasks', type: 'stat', title: 'Total Tasks', enabled: true, position: 4, size: 'small' },
  { id: 'pending_tasks', type: 'stat', title: 'Pending Tasks', enabled: true, position: 5, size: 'small' },
  { id: 'overdue_tasks', type: 'stat', title: 'Overdue Tasks', enabled: true, position: 6, size: 'small' },
  { id: 'todays_tasks', type: 'stat', title: "Today's Tasks", enabled: true, position: 7, size: 'small' },
  { id: 'high_priority', type: 'stat', title: 'High Priority Tasks', enabled: true, position: 8, size: 'small' },
  { id: 'team_performance', type: 'stat', title: 'Team Performance', enabled: true, position: 9, size: 'small' },
  { id: 'project_progress_chart', type: 'chart', title: 'Project Progress', enabled: true, position: 10, size: 'large' },
  { id: 'task_completion_chart', type: 'chart', title: 'Task Completion Trend', enabled: true, position: 11, size: 'large' },
  { id: 'priority_chart', type: 'chart', title: 'Priority Distribution', enabled: true, position: 12, size: 'medium' },
  { id: 'employee_productivity', type: 'chart', title: 'Employee Productivity', enabled: true, position: 13, size: 'large' },
  { id: 'recent_activity', type: 'list', title: 'Recent Activity', enabled: true, position: 14, size: 'medium' },
  { id: 'upcoming_deadlines', type: 'list', title: 'Upcoming Deadlines', enabled: true, position: 15, size: 'medium' },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser,
      isAuthenticated: true,
      users: mockUsers,
      projects: mockProjects,
      tasks: mockTasks,
      entities: mockEntities,
      teams: mockTeams,
      notifications: mockNotifications,
      sidebarCollapsed: false,
      theme: 'light',
      taskViewMode: 'list',
      projectViewMode: 'grid',
      activeProjectId: null,
      filters: {},
      dashboardWidgets: defaultWidgets,
      
      setCurrentUser: (user) => set({ currentUser: user }),
      
      login: (email, _password) => {
        const user = mockUsers.find(u => u.email === email);
        if (user) {
          set({ currentUser: user, isAuthenticated: true });
          return true;
        }
        return false;
      },
      
      logout: () => set({ isAuthenticated: false }),
      
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setTheme: (theme) => set({ theme }),
      setTaskViewMode: (mode) => set({ taskViewMode: mode }),
      setProjectViewMode: (mode) => set({ projectViewMode: mode }),
      setActiveProjectId: (id) => set({ activeProjectId: id }),
      setFilters: (filters) => set({ filters }),
      
      addProject: (project) => set(state => ({ projects: [...state.projects, project] })),
      updateProject: (id, updates) => set(state => ({
        projects: state.projects.map(p => p.id === id ? { ...p, ...updates } : p)
      })),
      deleteProject: (id) => set(state => ({ projects: state.projects.filter(p => p.id !== id) })),
      
      addTask: (task) => set(state => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) => set(state => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
      })),
      deleteTask: (id) => set(state => ({ tasks: state.tasks.filter(t => t.id !== id) })),
      moveTask: (taskId, newStatus) => set(state => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
      })),
      
      addEntity: (entity) => set(state => ({ entities: [...state.entities, entity] })),
      updateEntity: (id, updates) => set(state => ({
        entities: state.entities.map(e => e.id === id ? { ...e, ...updates } : e)
      })),
      deleteEntity: (id) => set(state => ({ entities: state.entities.filter(e => e.id !== id) })),
      
      addTeam: (team) => set(state => ({ teams: [...state.teams, team] })),
      updateTeam: (id, updates) => set(state => ({
        teams: state.teams.map(t => t.id === id ? { ...t, ...updates } : t)
      })),
      deleteTeam: (id) => set(state => ({ teams: state.teams.filter(t => t.id !== id) })),
      
      markNotificationRead: (id) => set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),
      markAllNotificationsRead: () => set(state => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
      })),
      
      toggleWidget: (id) => set(state => ({
        dashboardWidgets: state.dashboardWidgets.map(w => 
          w.id === id ? { ...w, enabled: !w.enabled } : w
        )
      })),
      reorderWidgets: (widgets) => set({ dashboardWidgets: widgets }),
      
      addUser: (user) => set(state => ({ users: [...state.users, user] })),
      updateUser: (id, updates) => set(state => ({
        users: state.users.map(u => u.id === id ? { ...u, ...updates } : u)
      })),
    }),
    {
      name: 'taskmaster-storage',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        dashboardWidgets: state.dashboardWidgets,
      }),
    }
  )
);
