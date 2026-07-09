const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tms_token');
}

export async function api<T = any>(
  path: string,
  options: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.json !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers,
    body: options.json !== undefined ? JSON.stringify(options.json) : options.body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.message || data?.error || res.statusText || 'Request failed';
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }
  return data as T;
}

export function setAuth(token: string, user: AuthUser) {
  localStorage.setItem('tms_token', token);
  localStorage.setItem('tms_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('tms_token');
  localStorage.removeItem('tms_user');
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('tms_user');
  return raw ? JSON.parse(raw) : null;
}

export { API_URL };
