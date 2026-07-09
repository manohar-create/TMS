"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  CheckSquare,
  Users2,
  UserCog,
  CalendarDays,
  BarChart3,
  Settings,
  ScrollText,
  Mail,
  CheckSquare as Logo,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/components/providers";
import type { Role } from "@/lib/enums";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/projects", label: "Projects", icon: FolderKanban },
      { href: "/entities", label: "Entities", icon: Building2 },
      { href: "/tasks", label: "Tasks", icon: CheckSquare },
      { href: "/teams", label: "Teams", icon: Users2 },
      { href: "/calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    section: "Insights",
    items: [
      { href: "/reports", label: "Reports", icon: BarChart3, roles: ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD"] },
      { href: "/inbox", label: "Integrations Inbox", icon: Mail },
    ],
  },
  {
    section: "Administration",
    items: [
      { href: "/employees", label: "Employees", icon: UserCog, roles: ["SUPER_ADMIN", "MANAGER"] },
      { href: "/audit-logs", label: "Audit Logs", icon: ScrollText, roles: ["SUPER_ADMIN", "MANAGER"] },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const user = useCurrentUser();

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[var(--border)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)] transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <Logo className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-[var(--foreground)]">TMS</span>
          </Link>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {NAV.map((group) => {
            const items = group.items.filter(
              (i) => !i.roles || i.roles.includes(user.role),
            );
            if (items.length === 0) return null;
            return (
              <div key={group.section}>
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {group.section}
                </p>
                <ul className="space-y-1">
                  {items.map((item) => {
                    const active =
                      pathname === item.href || pathname.startsWith(item.href + "/");
                    const Icon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            active
                              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                              : "text-[var(--sidebar-foreground)] hover:bg-[var(--muted)]",
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border)] p-4 text-xs text-[var(--muted-foreground)]">
          <p className="font-medium text-[var(--foreground)]">Enterprise TMS</p>
          <p>v1.0 · Single source of truth</p>
        </div>
      </aside>
    </>
  );
}
