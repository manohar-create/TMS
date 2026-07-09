# Nexus TMS

Enterprise centralized Task Management System for project implementation companies.

Inspired by Jira, Monday.com, ClickUp, and Microsoft Planner — purpose-built for multi-country delivery programs with projects, entities, teams, Outlook/Teams task suggestions, and role-based access.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| Backend | NestJS 11, Prisma, JWT auth |
| Database | PostgreSQL 16 |
| Realtime | Socket.IO |
| Integrations | Microsoft Graph / Outlook / Teams (demo + credential-ready) |
| Deploy | Docker Compose |

## Monorepo layout

```
apps/api          NestJS REST API + Prisma schema
apps/web          Next.js UI
packages/shared   Shared enums, roles, defaults
docs/ERD.md       Entity relationship overview
```

## Quick start (local)

### 1. Prerequisites

- Node.js 20+
- PostgreSQL 16 (or Docker)

### 2. Environment

```bash
cp .env.example .env
cp .env.example apps/api/.env
```

### 3. Install & migrate

```bash
npm install
npm run build -w @tms/shared
npm run db:generate
# start postgres, then:
cd apps/api && npx prisma migrate dev --name init && cd ../..
npm run db:seed
```

### 4. Run

```bash
npm run dev
```

- Web: http://localhost:3000  
- API: http://localhost:4000/api  
- Swagger: http://localhost:4000/api/docs  

### Docker Compose

```bash
docker compose up --build
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@nexus.local | Admin@12345 |
| Manager | manager@nexus.local | Manager@123 |
| Team Lead | lead@nexus.local | Lead@12345 |
| Employee | employee@nexus.local | Employee@123 |

## Features delivered

- **Auth & RBAC** — JWT login, roles (Super Admin / Manager / Team Lead / Employee), invitation workflow
- **Dashboard** — greeting, date/time, configurable widgets, cards, charts, activities, deadlines
- **Projects** — full field set, duplicate name/code validation, employee visibility, auto progress, auto implementation tasks
- **Entities** — multi-country entities per project with duplicate guards
- **Tasks** — list/kanban, my/today/overdue/completed views, comments, checklist, time tracking, history, approvals
- **Teams** — team tasks visible to all members
- **Employees** — create + email invite acceptance flow
- **Integrations** — Outlook/Teams suggestion queues with one-click task creation and new client/module line items
- **Calendar, Reports, Search, Notifications, Settings, Audit logs**
- **Realtime gateway** — Socket.IO namespace `/realtime`
- **File uploads** — local storage with versioning (Azure Blob ready via env)

## API modules

`/api/auth` `/api/users` `/api/projects` `/api/entities` `/api/tasks` `/api/teams` `/api/dashboard` `/api/notifications` `/api/search` `/api/reports` `/api/settings` `/api/integrations` `/api/files` `/api/calendar` `/api/audit`

## Microsoft integrations

Set these in `.env` for live Azure AD / Graph:

```
AZURE_AD_CLIENT_ID=
AZURE_AD_CLIENT_SECRET=
AZURE_AD_TENANT_ID=
AZURE_STORAGE_CONNECTION_STRING=
```

Without credentials, Integrations run in demo mode with seeded email/Teams suggestions.

## Future AI roadmap

- AI task generation from email/Teams
- Effort estimation & risk prediction
- Assignee recommendations
- Meeting minutes → tasks
- Status chatbot & auto progress reports
