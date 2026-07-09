# TaskFlow Enterprise

A centralized, multi-project Task Management System for project-implementation companies — inspired by Jira, ClickUp, Monday.com and Microsoft Planner, purpose-built so that **every project, entity, task, employee and communication source is connected in one place.**

This repository contains a working full-stack implementation of the platform: a NestJS + PostgreSQL API, a Next.js 14 (App Router) frontend styled with Tailwind CSS in a shadcn/ui-inspired design system, real-time collaboration over Socket.IO, and the core enterprise workflows described in the product brief (roles & permissions, projects/entities/teams/tasks, automatic task generation, Outlook/Teams-style task capture, dashboards, calendar, reporting, audit logs).

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI primitives (shadcn/ui pattern), Recharts, @tanstack/react-query, Socket.IO client, @hello-pangea/dnd (Kanban drag & drop) |
| Backend | NestJS 10, TypeScript, class-validator, Passport-JWT, Socket.IO (WebSocket gateway) |
| Database | PostgreSQL 16 + Prisma ORM (schema in `packages/database/prisma/schema.prisma`) |
| Auth | JWT session auth (bcrypt password hashing). Microsoft Azure AD OAuth is designed for and stubbed — see [Roadmap](#7-production-roadmap--whats-stubbed) |
| File storage | Local disk via a `StorageProvider` interface, designed to be swapped for Azure Blob Storage with a one-file change (`apps/api/src/uploads`) |
| Realtime | Socket.IO gateway (`apps/api/src/realtime`) pushes live notifications & task events to the web client |
| Monorepo | pnpm workspaces (`apps/api`, `apps/web`, `packages/database`) |
| Deployment | Docker (see `docker-compose.yml`, `apps/api/Dockerfile`, `apps/web/Dockerfile`) — ready for Azure App Service / Azure Container Apps |

---

## 2. Repository Structure

```
apps/
  api/                  NestJS backend (REST API + WebSocket gateway)
    src/
      auth/             JWT auth, registration, invitation acceptance
      users/            Employee directory + invite workflow
      departments/
      projects/         Projects, members, permissions, auto task generation
      entities/         Project entities (country/regional sub-units)
      teams/            Teams & team membership
      tasks/            Tasks, comments, checklist, dependencies, time tracking, approvals
      milestones/
      notifications/    In-app notifications (+ Socket.IO push)
      realtime/         WebSocket gateway
      dashboard/        Aggregated stats & chart data
      calendar/         Unified calendar feed (tasks + milestones + holidays)
      search/           Global search across projects/tasks/employees/entities
      templates/        Task templates (auto-applied implementation lifecycle)
      holidays/
      settings/         Org settings, dashboard widget toggles, API keys
      integrations/     Outlook/Teams connection state + linked emails/messages + AI-suggestion heuristic
      uploads/          File storage abstraction (local disk today, Azure Blob-ready)
      audit-log/        Full audit trail (create/update/delete/approve)
  web/                  Next.js 14 frontend
    src/
      app/              App Router pages (auth pages + `(app)` protected route group)
      components/       UI primitives (shadcn-style) + feature components
      lib/               API client, auth context, theme context, socket hook, shared types
packages/
  database/
    prisma/schema.prisma   Full ERD — the single source of truth for the data model
    prisma/seed.ts          Demo organization, users, project, entities, tasks
```

---

## 3. Entity-Relationship Model (ERD)

The full schema lives in [`packages/database/prisma/schema.prisma`](packages/database/prisma/schema.prisma). Summary of the core model:

```
Organization ──┬── User ──┬── Department
               │          ├── reportingManager (self-relation)
               │          └── Invitation
               │
               ├── Project ──┬── ProjectEntity (country/regional entities)
               │             ├── ProjectMember (per-user permissions: view/edit/delete/createTasks/uploadFiles/approveTasks)
               │             ├── ProjectTeamAccess (team-level visibility)
               │             ├── Milestone
               │             └── Task ──┬── ChecklistItem
               │                        ├── TaskComment ── Attachment
               │                        ├── TaskActivity (audit timeline)
               │                        ├── TaskWatcher
               │                        ├── TaskDependency (self-relation)
               │                        ├── TimeLog
               │                        ├── LinkedEmail / LinkedTeamsMessage
               │                        └── Attachment
               │
               ├── Team ── TeamMember
               ├── TaskTemplate ── TaskTemplateItem  (drives automatic task generation)
               ├── Notification
               ├── AuditLog
               ├── Holiday
               ├── IntegrationConfig (Outlook / Teams connection state)
               └── ApiKey
```

Key design decisions:

- **Multi-tenant ready**: every core table is scoped by `organizationId`, so the same deployment can serve multiple customer organizations.
- **Task visibility model**: `Task.isTeamTask` + `teamId` implements "Team Tasks" (visible to every team member) vs. individual tasks (visible only to assignee/reporter/creator + Manager/Team Lead/Super Admin).
- **Automatic task generation**: `TaskTemplate` + `TaskTemplateItem` with `offsetDaysFromStart`/`durationDays` is applied automatically whenever a project is created (Kickoff → Requirement Gathering → Configuration → Testing → Training → Go Live → Hypercare → Closure), and can be customized in **Settings → Task Templates**.
- **Duplicate protection**: unique constraints on `(organizationId, name)` / `(organizationId, code)` for projects and `(projectId, name)` / `(projectId, code)` for entities produce a friendly `409 Conflict` (surfaced in the UI) instead of a generic error.

---

## 4. Feature Coverage vs. the Product Brief

| Module | Status |
|---|---|
| Roles: Super Admin / Manager / Team Lead / Employee | ✅ Implemented with route + field-level guards (`@Roles` decorator, `RolesGuard`) |
| Dashboard: greeting, configurable widgets, cards, charts, recent activity, notifications, upcoming deadlines | ✅ Implemented (`Settings → Dashboard Widgets` toggles which cards show) |
| Projects: custom fields, duplicate validation, progress %, employee/team visibility, permissions | ✅ Implemented |
| Entities (multi-country sub-projects) | ✅ Implemented, with duplicate validation |
| Tasks: full field set, statuses, priorities, sources, checklist, comments, attachments, dependencies, time tracking, approvals, recurring flag | ✅ Implemented |
| Automatic task creation on project creation | ✅ Implemented (`TaskTemplate`) |
| My Tasks / Today / Overdue / Completed / Waiting / Blocked / Archived / Team views | ✅ Implemented |
| List / Kanban (drag & drop) / Calendar views | ✅ Implemented — Timeline/Gantt is a roadmap item (see below) |
| Team Tasks (shared visibility, comments, reactions-lite, progress) | ✅ Implemented (comments + progress; emoji reactions are a roadmap item) |
| Employee invitation workflow (email → accept → password → role) | ✅ Implemented (invite generates an acceptance link; real email delivery needs SMTP/Graph configuration — see roadmap) |
| Settings: widgets, templates, holiday calendar, API keys, audit logs, dark/light mode | ✅ Implemented |
| Notifications (in-app + real-time) | ✅ Implemented over Socket.IO. Email/Teams/Push/Desktop channels are modeled in the schema (`NotificationChannel`) but only in-app delivery is wired up today |
| Email & Teams integration, AI task suggestion | 🟡 **Functional demo**: connect/disconnect UI, a keyword-based suggestion heuristic ("task", "deadline", "please do", "need by Friday", etc.), one-click convert-to-task, and a "new client / module detected" heuristic banner. Real Microsoft Graph OAuth + live mailbox/channel sync is a roadmap item — see below |
| Calendar (tasks, milestones, holidays) | ✅ Implemented |
| File management (projects/entities/tasks, versioning field, preview via URL) | ✅ Implemented via a swappable storage provider (local disk today) |
| Audit log (who/when/old/new/IP) | ✅ Implemented |
| Search (projects/tasks/employees/entities) | ✅ Implemented |
| Reports (project, delayed tasks, timeline, resource utilization, country/department) | ✅ Implemented (`/reports`) |
| Security: RBAC, JWT | ✅ Implemented. Azure AD OAuth, 2FA, field-level encryption, automated backups are roadmap items |
| Gantt chart, Timeline view | 🔜 Roadmap |
| AI features (summaries, effort estimation, risk prediction, smart assignee suggestions, meeting-minutes-to-tasks, chatbot, auto weekly/monthly reports) | 🔜 Roadmap — the schema and integration layer are already shaped to support these (e.g. `LinkedEmail`/`LinkedTeamsMessage` capture raw content that an AI service could process) |

---

## 5. Getting Started (local development)

### Prerequisites
- Node.js 20+
- pnpm 9+ (`corepack enable` then `corepack prepare pnpm@9 --activate`, or `npm i -g pnpm`)
- PostgreSQL 14+ running locally, **or** use `docker-compose up postgres`

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
# edit apps/api/.env if your Postgres connection string differs
```

### 3. Set up the database
```bash
pnpm --filter @taskflow/database exec prisma migrate dev --name init
pnpm --filter @taskflow/database seed
```

This creates a demo organization ("Acme Consulting Group") with one project (`SAP SuccessFactors Rollout`, with Singapore/India/Australia entities), a `SAP Team`, and users for every role.

### 4. Run the apps
```bash
pnpm dev:api   # Nest API on http://localhost:4000/api/v1
pnpm dev:web   # Next.js app on http://localhost:3000
```

### Demo logins (password: `Password123!`)
| Role | Email |
|---|---|
| Super Admin | admin@acme.com |
| Manager | manager@acme.com |
| Team Lead | lead@acme.com |
| Employee | employeeA@acme.com |

### Run everything with Docker Compose
```bash
docker compose up --build
```
This starts PostgreSQL, the API (port 4000) and the web app (port 3000). Run the migrate/seed commands above against the containerized database on first boot (`DATABASE_URL=postgresql://taskflow:taskflow@localhost:5432/taskflow pnpm --filter @taskflow/database exec prisma migrate deploy`).

---

## 6. Notable Implementation Details

- **Automatic implementation lifecycle**: creating a project (with "Auto-generate standard implementation tasks" checked, the default) immediately creates Kickoff Meeting → Requirement Gathering → Configuration → Testing → Training → Go Live → Hypercare → Closure tasks with computed start/due dates relative to the project start date.
- **Duplicate protection UX**: creating a project or entity with a name/code that already exists in scope returns a `409` with a human-readable message, rendered inline in the create dialog rather than a generic failure.
- **Project progress** is recalculated automatically (`completed tasks / total tasks × 100`) any time a task's status or project association changes.
- **Real-time**: task creation/updates/comments and new notifications are pushed over a namespaced Socket.IO gateway (`/realtime`), authenticated with the same JWT used for REST calls.
- **Role-based visibility**: Employees only see tasks/projects they're a member of, assigned to, reporting on, or where their team has access; Team Leads additionally see everything for projects their team can access; Managers and Super Admins see everything in the organization.
- **Email/Teams AI-suggestion heuristic** (`apps/api/src/integrations/integrations.service.ts`): scans incoming (simulated) email/Teams content for task-indicating keywords and a "new client / module" pattern, mirroring the workflow described in the brief. This is intentionally a lightweight, swappable heuristic — plugging in a real LLM call or Microsoft Graph webhook is a drop-in replacement.

---

## 7. Production Roadmap / What's Stubbed

Building a fully production-grade Jira/ClickUp/Monday.com competitor is a multi-quarter enterprise effort. This implementation focuses on a working, coherent core across every module in the brief, while being explicit about what still needs real infrastructure/credentials to go to production:

1. **Microsoft Azure AD OAuth login** — the schema has a `microsoftOAuthId` field on `User` and the auth module is structured so a `passport-azure-ad` strategy can be added alongside the existing JWT strategy. Requires an Azure AD App Registration (client ID/secret/tenant — see `AZURE_AD_*` vars in `apps/api/.env.example`).
2. **Real Outlook & Microsoft Teams sync** — today, `IntegrationConfig`/`LinkedEmail`/`LinkedTeamsMessage` and the connect/disconnect UI + "simulate incoming email/message" demo tooling fully model the workflow. Wiring to live data requires Microsoft Graph API subscriptions (`Mail.Read`, `Chat.Read`, `ChannelMessage.Read.All`) and a webhook receiver, which needs a registered Azure AD app and a public HTTPS callback URL.
3. **Two-factor authentication** — `User.twoFactorEnabled` exists in the schema; TOTP enrollment/verification endpoints are not yet built.
4. **Azure Blob Storage** — file uploads currently write to local disk behind a `StorageProvider` interface (`apps/api/src/uploads/storage.interface.ts`). Implementing `AzureBlobStorageService` and swapping the DI binding in `uploads.module.ts` is the entire migration.
5. **Excel import** — `TaskSource.EXCEL_IMPORT` exists in the schema/UI for tasks created this way; a parser endpoint (e.g. `xlsx` → bulk task creation) is not yet implemented.
6. **Gantt chart / Timeline view** — Kanban, List and Calendar views are implemented; a dependency-aware Gantt/timeline view is the natural next view to add using the existing `TaskDependency` data.
7. **AI features** (task summaries, effort estimation, delay risk prediction, assignee recommendation, meeting-minutes-to-tasks, natural-language project chatbot, auto-generated weekly/monthly reports) — none of these require schema changes; they're additive services that would call an LLM provider using data already captured (tasks, comments, `LinkedEmail`/`LinkedTeamsMessage`, time logs).
8. **Outbound email delivery** for invitations/notifications — invitations currently generate an acceptance link returned by the API; sending it via SMTP or Microsoft Graph `sendMail` is a small addition to `UsersService.invite`.
9. **Automated backups** — infrastructure concern for the hosting environment (e.g. Azure Database for PostgreSQL automated backups), not application code.

---

## 8. Scripts Reference

| Command | Description |
|---|---|
| `pnpm dev:api` | Start the NestJS API in watch mode |
| `pnpm dev:web` | Start the Next.js app in dev mode |
| `pnpm build` | Build all workspace packages |
| `pnpm db:generate` | Regenerate the Prisma client |
| `pnpm db:migrate` | Run Prisma migrations (dev) |
| `pnpm db:seed` | Seed demo data |

---

## 9. Security Notes for this Demo

- Passwords are hashed with bcrypt; JWTs are signed with `JWT_SECRET` (change this in `apps/api/.env` before any real deployment).
- CORS is restricted to `WEB_APP_URL`.
- All destructive actions (project/task deletion) are role-gated and written to the audit log.
- This demo intentionally ships with a password-based login in addition to being OAuth-ready, so the app is usable without external Azure AD credentials. Disable password login once Azure AD OAuth is wired up for a production tenant.
