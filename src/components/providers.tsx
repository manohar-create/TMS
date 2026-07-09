"use client";

import * as React from "react";
import type { Role } from "@/lib/enums";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string | null;
  designation?: string | null;
  profilePicture?: string | null;
}

const UserContext = React.createContext<CurrentUser | null>(null);

export function useCurrentUser(): CurrentUser {
  const ctx = React.useContext(UserContext);
  if (!ctx) throw new Error("useCurrentUser must be used within Providers");
  return ctx;
}

type Theme = "light" | "dark";
interface ThemeCtx {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
}
const ThemeContext = React.createContext<ThemeCtx | null>(null);

export function useTheme(): ThemeCtx {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within Providers");
  return ctx;
}

export function Providers({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = React.useState<Theme>("light");

  React.useEffect(() => {
    const stored = (localStorage.getItem("tms-theme") as Theme | null) ?? null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setThemeState(stored ?? (prefersDark ? "dark" : "light"));
  }, []);

  const applyTheme = React.useCallback((t: Theme) => {
    setThemeState(t);
    localStorage.setItem("tms-theme", t);
    document.documentElement.classList.toggle("dark", t === "dark");
  }, []);

  const value = React.useMemo<ThemeCtx>(
    () => ({
      theme,
      setTheme: applyTheme,
      toggle: () => applyTheme(theme === "dark" ? "light" : "dark"),
    }),
    [theme, applyTheme],
  );

  return (
    <UserContext.Provider value={user}>
      <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    </UserContext.Provider>
  );
}
