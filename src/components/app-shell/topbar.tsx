"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  Settings,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { useCurrentUser, useTheme } from "@/components/providers";
import { ROLE_LABELS } from "@/lib/enums";
import { relativeTime } from "@/lib/utils";
import { GlobalSearch } from "./global-search";

interface Notif {
  id: string;
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
  read: boolean;
  createdAt: string;
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const user = useCurrentUser();
  const { theme, toggle } = useTheme();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [userOpen, setUserOpen] = React.useState(false);
  const [notifs, setNotifs] = React.useState<Notif[]>([]);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const loadNotifs = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const json = await res.json();
        setNotifs(json.data);
      }
    } catch {
      /* ignore */
    }
  }, []);

  React.useEffect(() => {
    loadNotifs();
    const id = setInterval(loadNotifs, 30000);
    return () => clearInterval(id);
  }, [loadNotifs]);

  React.useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setUserOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[var(--border)] bg-[var(--card)]/80 px-4 backdrop-blur">
      <button className="lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <button
        onClick={() => setSearchOpen(true)}
        className="flex h-9 flex-1 max-w-md items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 text-sm text-[var(--muted-foreground)] transition hover:bg-[var(--card)]"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search projects, tasks, people…</span>
        <span className="ml-auto hidden rounded border border-[var(--border)] bg-[var(--card)] px-1.5 text-xs sm:inline">
          ⌘K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1" ref={menuRef}>
        <button
          onClick={toggle}
          className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--muted)]"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setUserOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[var(--muted)]"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-xl animate-fade-in">
              <div className="flex items-center justify-between border-b border-[var(--border)] p-3">
                <span className="font-semibold">Notifications</span>
                {unread > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-[var(--primary)] hover:underline"
                  >
                    <Check className="h-3 w-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifs.length === 0 ? (
                  <p className="p-6 text-center text-sm text-[var(--muted-foreground)]">
                    No notifications
                  </p>
                ) : (
                  notifs.map((n) => (
                    <Link
                      key={n.id}
                      href={n.link || "#"}
                      onClick={() => setNotifOpen(false)}
                      className={`block border-b border-[var(--border)] p-3 text-sm transition hover:bg-[var(--muted)] ${
                        !n.read ? "bg-[var(--accent)]/40" : ""
                      }`}
                    >
                      <p className="font-medium">{n.title}</p>
                      {n.body && (
                        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{n.body}</p>
                      )}
                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {relativeTime(n.createdAt)}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => {
              setUserOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-[var(--muted)]"
          >
            <Avatar name={user.name} src={user.profilePicture} size={32} />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {ROLE_LABELS[user.role]}
              </p>
            </div>
          </button>
          {userOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xl animate-fade-in">
              <div className="border-b border-[var(--border)] p-3">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{user.email}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setUserOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--muted)]"
              >
                <UserIcon className="h-4 w-4" /> Profile
              </Link>
              <Link
                href="/settings"
                onClick={() => setUserOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--muted)]"
              >
                <Settings className="h-4 w-4" /> Settings
              </Link>
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>

      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
