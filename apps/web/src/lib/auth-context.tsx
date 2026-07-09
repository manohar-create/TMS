'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getToken, setToken } from './api';

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'MANAGER' | 'TEAM_LEAD' | 'EMPLOYEE';
  department?: string;
  designation?: string;
  avatarUrl?: string;
  timezone?: string;
  dashboardWidgets?: Record<string, boolean> | null;
  themePreference?: string;
}

interface AuthContextValue {
  user: CurrentUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
  isManager: boolean;
  isLeadOrAbove: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api<CurrentUser>('/auth/me');
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await api<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        json: { email, password },
      });
      setToken(result.accessToken);
      await refresh();
      router.push('/dashboard');
    },
    [refresh, router],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    router.push('/login');
  }, [router]);

  const isManager = user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER';
  const isLeadOrAbove = isManager || user?.role === 'TEAM_LEAD';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refresh, isManager, isLeadOrAbove }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
