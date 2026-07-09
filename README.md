# TMS — Enterprise Centralized Task Management System

A modern, enterprise-grade task management platform built for **project implementation companies**.
It connects every project, entity, team, task and communication source into a single source of truth —
inspired by Jira, ClickUp, Monday.com, Notion, Microsoft Planner and Linear.

> This is a production-ready, full-stack reference implementation. It ships with a zero-config
> SQLite database and rich seed data so you can run it instantly, and is structured to switch to
> PostgreSQL for production.

---

## ✨ Features

### Core modules
- **Dashboard** — personalized greeting with live clock, 11 stat cards, 6 charts (project progress,
  priority distribution, monthly performance, task completion, country-wise projects), recent activity,
  upcoming deadlines, and per-user **widget toggles** (Settings → Dashboard Widgets).
- **Projects** — full CRUD with 20+ fields, duplicate name/code protection, animated progress bars,
  employee visibility (members), a per-member **permissions matrix**, milestones, and
  **automatic implementation-task generation** (Kickoff → Requirements → Configuration → Testing →
  Training → Go Live → Hypercare → Closure).
- **Entities** — multiple country/regional entities per project (e.g. SAP SuccessFactors → Singapore,
  India, Australia) with duplicate protection.
- **Tasks** — auto-generated task codes, 25+ fields, **Kanban board with drag-and-drop**, List and
  **Calendar** views, scopes (All / My Tasks / Today / Overdue / Completed), rich task detail with
  comments, checklist, activity timeline, approvals, time tracking, linked emails/Teams and related tasks.
- **Teams** — shared team tasks visible to all members, member management, team colors.
- **Employees** — invite by email, role assignment, department/designation, delete (admin only).
- **Reports** — project progress, employee performance, delayed tasks, department & country-wise reports,
  project timeline.
- **Integrations Inbox** — AI-style suggestions from Outlook emails & Teams messages with one-click
  "Create Task" (detects action items, deadlines, follow-ups, new clients & modules).
- **Calendar** — monthly view of tasks by due date.
- **Audit Logs** — who/what/when with IP address, filterable by entity & action.
- **Global Search** (⌘K) across projects, tasks, entities and people.
- **Notifications** — in-app bell with unread counts and mark-all-read.
- **Settings** — appearance (dark/light), dashboard widgets, notification channels, integrations,
  a full roles & permissions matrix, and workspace preferences.

### Security & access control
- **JWT authentication** in httpOnly cookies (via `jose`), bcrypt password hashing.
- **Role-based access control** — `SUPER_ADMIN`, `MANAGER`, `TEAM_LEAD`, `EMPLOYEE` — enforced on
  both API routes and the UI, with a capability matrix.
- **Task visibility scoping** — employees only see assigned/team/project tasks; individual tasks are
  private to assignee, reporter, managers and admins.
- Edge **middleware** guards every route and redirects unauthenticated users to `/login`.

### Design
- Minimal, premium, responsive UI with **dark & light mode**, animated cards and progress bars,
  a collapsible sidebar, global search, and a custom Tailwind design-token system.

---

## 🧱 Tech stack

| Layer | Technology |
|------|-------------|
| Frontend | **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** |
| UI | Custom shadcn-style component library, `lucide-react`, `recharts`, `sonner` |
| Backend | Next.js **Route Handlers** (REST API) |
| ORM / DB | **Prisma 6** with **SQLite** (dev) / **PostgreSQL** (prod) |
| Auth | **JWT** (`jose`) + `bcryptjs`, RBAC, Azure AD OAuth-ready |
| Validation | Application-layer validation + Prisma constraints |

> The spec's target production stack (NestJS, Socket.IO, Microsoft Graph/Teams/Outlook APIs, Azure Blob
> Storage, Docker/Azure App Service) is reflected in the architecture: integration points are stubbed
> behind the Integrations Inbox and Settings, and the data model already stores linked email/Teams IDs.

---

## 🚀 Getting started

### Prerequisites
- Node.js 20+ and npm

### Install & run

```bash
npm install                 # installs deps and generates the Prisma client
npm run prisma:push         # create the SQLite schema (prisma/dev.db)
npm run db:seed             # load demo users, projects, tasks, teams, inbox…
npm run dev                 # start the dev server at http://localhost:3000
```

Then open [http://localhost:3000](http://localhost:3000).

### Demo accounts

All demo accounts use the password **`password123`**:

| Role | Email |
|------|-------|
| Super Admin | `admin@tms.com` |
| Manager | `manager@tms.com` |
| Team Lead | `lead@tms.com` |
| Employee | `employee@tms.com` |

Or click a demo account card on the login screen to auto-fill.

---

## 🐘 Switching to PostgreSQL

1. In `prisma/schema.prisma`, change the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Set `DATABASE_URL` in `.env` to your Postgres connection string
   (see `.env.example`).
3. Run `npm run prisma:push && npm run db:seed`.

The schema deliberately avoids DB-specific types (native enums / JSON columns) so it is portable across
SQLite and PostgreSQL; enum-like values are validated at the application layer (`src/lib/enums.ts`).

---

## 📁 Project structure

```
prisma/
  schema.prisma        # full data model (users, projects, entities, teams, tasks, …)
  seed.ts              # demo data
src/
  app/
    (app)/             # authenticated app (dashboard, projects, tasks, teams, …)
    api/               # REST route handlers for every module
    login/ register/   # auth pages
    middleware.ts      # route protection
  components/
    ui/                # design-system primitives (button, card, modal, …)
    app-shell/         # sidebar, topbar, global search
    projects/ tasks/ entities/ teams/   # feature modals & views
  lib/
    prisma.ts auth.ts rbac.ts api.ts enums.ts scope.ts codes.ts client.ts utils.ts
```

---

## 🔌 Available scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run prisma:push` | Sync the Prisma schema to the database |
| `npm run db:seed` | Seed demo data |

---

## 🔭 Future AI features (roadmap)

The Integrations Inbox demonstrates the foundation for the planned AI capabilities:
AI-generated tasks from emails/Teams, task summaries, effort estimation, risk prediction,
assignee recommendations, meeting-minutes-to-tasks, a project-status chatbot, and automated
weekly/monthly reports.
