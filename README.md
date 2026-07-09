# TaskFlow — Enterprise Centralized Task Management System

A production-grade, multi-project task management SaaS built for project implementation companies —
inspired by Jira, ClickUp, Monday.com and Microsoft Planner. Every project, entity, task, employee
and communication source is connected in one place.

## Highlights

- **Dashboard** — personalized greeting with date/time, 11 configurable stat widgets (toggle each
  one in *Customize widgets*), 6 charts (project progress, monthly performance, priority
  distribution, task completion, employee productivity, country-wise projects), recent activities
  and upcoming deadlines.
- **Projects** — full field set (code, customer, client, country/state/city, dates, manager,
  status, type, priority, budget & currency, color, modules, departments, tags, notes…), duplicate
  name/code detection with error popups, per-member permission matrix (view / edit / delete /
  create / upload / approve), milestones, versioned file storage, and **auto-calculated progress**
  (completed ÷ total × 100) with automatic `DELAYED` detection.
- **Automatic task creation** — creating a project generates the standard implementation plan from
  the default template: *Kickoff → Requirement Gathering → Configuration → Testing → Training →
  Go Live → Hypercare → Closure*, with staggered dates from the project start.
- **Entities** — multiple entities per project (e.g. SAP SuccessFactors → Singapore / India /
  Australia) with country, timezone, currency, language, owner and duplicate protection.
- **Tasks** — auto-generated IDs (`TF-123`), 10 statuses, 4 priorities, 8 sources, subtasks,
  checklists, dependencies (blocked-by/blocks), comments with reactions & mentions, versioned
  attachments, time tracking rolled into actual hours, approval workflow, recurring tasks that
  spawn the next occurrence on completion, reminders, tags, sprints and modules.
- **Views** — List, Kanban with drag-and-drop, Calendar (month grid with tasks spanning
  start→due dates, milestones, holidays, project deadlines) and a Gantt-style Timeline.
- **Teams & team tasks** — tasks created in a team are visible to all members; individual tasks are
  visible only to the assignee, manager, team lead and super admin.
- **Employee management** — email invitation workflow (invite → accept → create password → role →
  scoped project access), reporting lines, departments and designations.
- **Smart Inbox (Outlook + Teams)** — inbound messages are scanned for actionable keywords
  ("task", "issue", "action item", "follow up", "deadline", "please do", "can you", "need by") and
  become one-click task suggestions linked back to the source conversation. New client/module
  mentions are detected and surfaced as *"add or ignore"* line items. A built-in simulator demos
  the flow without a Microsoft tenant.
- **Real-time notifications** — Socket.IO pushes (task assigned, comment added, completed, approval
  required, overdue, project updated, mentions) with an in-app feed and unread counters.
- **Reports** — project report, employee performance, task completion, delayed tasks, resource
  utilization, country-wise and department reports, plus a per-project timeline endpoint.
- **Global search** — projects, tasks, employees, entities and countries from the top bar.
- **Settings** — profile, dark/light/system theme, dashboard widgets, notification channels,
  working hours, business rules, task templates, holiday calendar, integrations, API keys.
- **Security** — JWT auth, role-based access control (Super Admin / Manager / Team Lead /
  Employee), per-project permissions, full audit log (who/what/when, old & new values, IP address),
  hashed API keys. Azure AD OAuth is scaffolded via the integrations config.

## Tech stack

| Layer      | Technology |
|------------|------------|
| Frontend   | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn-style components (Radix UI), Recharts, Socket.IO client |
| Backend    | NestJS 10, Prisma ORM, Socket.IO, Passport JWT |
| Database   | PostgreSQL 16 |
| Auth       | JWT + invitation flow; Microsoft Azure AD OAuth-ready |
| Storage    | Local disk (dev) with versioning; swap-in Azure Blob Storage for production |
| Realtime   | Socket.IO |
| Deployment | Docker / docker-compose; Azure App Service-ready |

## Quick start (local)

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL and create the database (or use docker compose up db)
createdb taskflow

# 3. Configure the API
cp apps/api/.env.example apps/api/.env   # adjust DATABASE_URL if needed

# 4. Migrate + seed demo data
cd apps/api
npx prisma migrate deploy
npm run db:seed
cd ../..

# 5. Run both apps (API on :4000, web on :3000)
npm run dev
```

### Demo accounts (password: `Password123!`)

| Role        | Email               |
|-------------|---------------------|
| Super Admin | admin@taskflow.io   |
| Manager     | manager@taskflow.io |
| Team Lead   | lead@taskflow.io    |
| Employee    | emma@taskflow.io    |

## Quick start (Docker)

```bash
docker compose up --build
# web: http://localhost:3000 · api: http://localhost:4000/api
# then seed once: docker compose exec api npx prisma db seed
```

## Repository layout

```
apps/
  api/            NestJS backend
    prisma/       schema.prisma, migrations, seed.ts
    src/
      auth/          JWT login, invitations, roles guard
      users/         employees + invitation management
      projects/      projects, members/permissions, milestones, auto task generation
      entities/      per-project entities
      teams/         teams + team tasks
      tasks/         tasks, comments, checklist, time logs, approvals, dependencies, Excel import
      dashboard/     stat cards, charts, activity, calendar feed
      reports/       7 report endpoints
      notifications/ Socket.IO gateway + persisted feed
      integrations/  Outlook/Teams ingestion → task suggestions
      search/        global search
      settings/      app settings, templates, holidays, integrations, API keys
      files/         versioned uploads (local disk / Azure Blob-ready)
      audit/         audit trail
  web/            Next.js frontend
    src/app/        routes (dashboard, projects, entities, tasks, my-tasks, teams,
                    calendar, inbox, reports, people, settings, login, accept-invitation)
    src/components/ design system + feature components
docs/
  ERD.md          entity-relationship diagram (Mermaid)
docker-compose.yml
```

## API overview

All endpoints are prefixed with `/api` and secured with `Authorization: Bearer <jwt>`.

- `POST /auth/login` · `GET /auth/me` · `GET|POST /auth/invitations/...`
- `GET|POST|PATCH|DELETE /projects` · `PUT /projects/:id/members` · `POST /projects/:id/milestones`
- `GET|POST|PATCH|DELETE /entities`
- `GET|POST|PATCH|DELETE /teams`
- `GET|POST|PATCH|DELETE /tasks` (+ `/comments`, `/checklist`, `/time-logs`, `/approve`,
  `/dependencies`, `/import`)
- `GET /dashboard/summary|charts|activity|calendar`
- `GET /reports/projects|employee-performance|delayed-tasks|task-completion|countries|departments|resource-utilization|timeline/:projectId`
- `GET /search?q=…` · `GET|PATCH /notifications` · `GET /audit-logs`
- `GET|PUT /settings/...` (templates, holidays, integrations, API keys)
- `POST /integrations/ingest` (Graph webhook target) · `POST /integrations/suggestions/:id/accept|ignore`
- `POST /files/upload` (multipart; versioned)

## Production notes

- **Azure AD OAuth** — set `AZURE_AD_TENANT_ID`, `AZURE_AD_CLIENT_ID`, `AZURE_AD_CLIENT_SECRET`
  and enable the `azure-ad` integration; the login screen ships with a Microsoft SSO button.
- **Microsoft Graph** — point Outlook/Teams change-notification subscriptions at
  `POST /api/integrations/ingest`; the keyword pipeline and one-click acceptance are already wired.
- **Azure Blob Storage** — replace the Multer disk storage in `apps/api/src/files` with the Azure
  SDK using `AZURE_STORAGE_CONNECTION_STRING`; the attachment model already stores URLs + versions.
- **Backups** — schedule `pg_dump` (or Azure Database for PostgreSQL automated backups).

## Roadmap (AI features)

AI-generated tasks from emails/chats, task summaries, effort estimation, risk prediction for
delayed tasks, assignee recommendations, meeting-minutes-to-tasks, a project status chatbot and
AI-generated weekly/monthly reports — the `TaskSuggestion` pipeline and reporting endpoints are the
integration points for these.
