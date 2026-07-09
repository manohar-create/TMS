import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
          localStorage.setItem("accessToken", data.accessToken);
          localStorage.setItem("refreshToken", data.refreshToken);
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email: string, password: string) => api.post("/auth/login", { email, password }),
  profile: () => api.get("/auth/profile"),
};

export const dashboardApi = {
  get: () => api.get("/dashboard"),
};

export const projectsApi = {
  list: (params?: Record<string, unknown>) => api.get("/projects", { params }),
  get: (id: string) => api.get(`/projects/${id}`),
  create: (data: Record<string, unknown>) => api.post("/projects", data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
};

export const entitiesApi = {
  byProject: (projectId: string) => api.get(`/entities/project/${projectId}`),
  get: (id: string) => api.get(`/entities/${id}`),
  create: (data: Record<string, unknown>) => api.post("/entities", data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/entities/${id}`, data),
};

export const tasksApi = {
  list: (params?: Record<string, unknown>) => api.get("/tasks", { params }),
  get: (id: string) => api.get(`/tasks/${id}`),
  create: (data: Record<string, unknown>) => api.post("/tasks", data),
  update: (id: string, data: Record<string, unknown>) => api.patch(`/tasks/${id}`, data),
  updateStatus: (id: string, status: string) => api.patch(`/tasks/${id}/status`, { status }),
  addComment: (id: string, content: string) => api.post(`/tasks/${id}/comments`, { content }),
};

export const teamsApi = {
  list: () => api.get("/teams"),
  get: (id: string) => api.get(`/teams/${id}`),
  create: (data: Record<string, unknown>) => api.post("/teams", data),
};

export const usersApi = {
  list: (params?: Record<string, unknown>) => api.get("/users", { params }),
  invite: (data: Record<string, unknown>) => api.post("/users/invite", data),
};

export const notificationsApi = {
  list: () => api.get("/notifications"),
  unreadCount: () => api.get("/notifications/unread-count"),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
};

export const searchApi = {
  search: (q: string) => api.get("/search", { params: { q } }),
};

export const calendarApi = {
  events: (start: string, end: string) => api.get("/calendar", { params: { start, end } }),
};

export const settingsApi = {
  get: () => api.get("/settings"),
  update: (data: Record<string, unknown>) => api.patch("/settings", data),
};

export const reportsApi = {
  projects: () => api.get("/reports/projects"),
  employeePerformance: () => api.get("/reports/employee-performance"),
  delayedTasks: () => api.get("/reports/delayed-tasks"),
};
