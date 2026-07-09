'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, getApiErrorMessage } from './api';
import type { AuthUser } from './types';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerOrganization: (payload: { organizationName: string; name: string; email: string; password: string }) => Promise<void>;
  acceptInvitation: (payload: { token: string; name: string; password: string }) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadMe = useCallback(async () => {
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('taskflow_token') : null;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
    } catch {
      window.localStorage.removeItem('taskflow_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const persistSession = (accessToken: string, authUser: AuthUser) => {
    window.localStorage.setItem('taskflow_token', accessToken);
    setUser(authUser);
  };

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      persistSession(data.accessToken, data.user);
      router.push('/dashboard');
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Invalid email or password.'));
    }
  };

  const registerOrganization = async (payload: {
    organizationName: string;
    name: string;
    email: string;
    password: string;
  }) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      persistSession(data.accessToken, data.user);
      router.push('/dashboard');
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Could not create your workspace.'));
    }
  };

  const acceptInvitation = async (payload: { token: string; name: string; password: string }) => {
    try {
      const { data } = await api.post('/auth/accept-invitation', payload);
      persistSession(data.accessToken, data.user);
      router.push('/dashboard');
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Could not accept this invitation.'));
    }
  };

  const logout = () => {
    window.localStorage.removeItem('taskflow_token');
    setUser(null);
    router.push('/login');
  };

  const value = useMemo(
    () => ({ user, loading, login, registerOrganization, acceptInvitation, logout, refresh: loadMe }),
    [user, loading, loadMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
