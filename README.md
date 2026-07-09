# TaskFlow TMS - Enterprise Task Management System

A production-ready SaaS platform for project implementation companies. Centralize projects, entities, tasks, teams, and communications in one place.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React, TypeScript, Tailwind CSS, Shadcn UI |
| Backend | NestJS, Node.js, Prisma ORM |
| Database | PostgreSQL |
| Auth | JWT + Microsoft Azure AD OAuth (ready) |
| Real-time | Socket.IO |
| Deployment | Docker, Azure App Service ready |

## Quick Start

### Prerequisites
- Node.js 22+
- Docker & Docker Compose (for PostgreSQL)

### 1. Start Database

```bash
docker compose up postgres -d
```

### 2. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

API runs at `http://localhost:3001`  
Swagger docs at `http://localhost:3001/api/docs`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000`

### Docker (Full Stack)

```bash
docker compose up --build
```

## Demo Accounts

| Email | Role | Password |
|-------|------|----------|
| admin@tms.com | Super Admin | Admin@123 |
| manager@tms.com | Manager | Admin@123 |
| lead@tms.com | Team Lead | Admin@123 |
| employee@tms.com | Employee | Admin@123 |

## Features

### Core Modules
- **Dashboard** — Widgets, charts, recent activity, upcoming deadlines
- **Projects** — Full CRUD with auto-progress, employee visibility, permissions
- **Entities** — Hierarchical entities per project (country/region)
- **Tasks** — List, Kanban views, comments, checklist, time tracking
- **Teams** — Collaborative team tasks visible to all members
- **Calendar** — Tasks, milestones, holidays
- **Reports** — Project, employee performance, delayed tasks
- **Users** — Employee management with email invitations
- **Settings** — Dark mode, widgets, notifications, integrations

### Enterprise Features
- Role-based access control (Super Admin, Manager, Team Lead, Employee)
- Automatic task generation on project creation
- Email & Microsoft Teams integration stubs
- Real-time notifications via Socket.IO
- Global search across projects, tasks, users, entities
- Audit logging with IP tracking
- JWT authentication with refresh tokens

## API Endpoints

| Module | Base Path |
|--------|-----------|
| Auth | `/api/auth` |
| Users | `/api/users` |
| Projects | `/api/projects` |
| Entities | `/api/entities` |
| Tasks | `/api/tasks` |
| Teams | `/api/teams` |
| Dashboard | `/api/dashboard` |
| Calendar | `/api/calendar` |
| Reports | `/api/reports` |
| Search | `/api/search` |
| Settings | `/api/settings` |
| Integrations | `/api/integrations` |
| Notifications | `/api/notifications` |
| Audit | `/api/audit` |

## Project Structure

```
├── backend/          # NestJS API
│   ├── prisma/       # Database schema & migrations
│   └── src/          # API modules
├── frontend/         # Next.js web app
│   └── src/
│       ├── app/      # Pages (App Router)
│       ├── components/
│       └── lib/      # API client, utilities
├── docs/             # ERD documentation
└── docker-compose.yml
```

## Database Schema

See [docs/ERD.md](docs/ERD.md) for the complete entity-relationship diagram.

## License

Proprietary — All rights reserved.
