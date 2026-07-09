# TaskMaster Enterprise — Centralized Task Management System

A production-ready, enterprise-grade SaaS task management platform for project implementation companies. Inspired by Jira, ClickUp, Monday.com, and Microsoft Planner — customized for SAP, Oracle, Microsoft, and other enterprise implementation projects.

---

## 🚀 Features

### Core Modules
| Module | Description |
|--------|-------------|
| **Dashboard** | Personalized widgets, KPI cards, charts, recent activity, upcoming deadlines |
| **Projects** | Multi-project management with entities, permissions, and auto-task generation |
| **Tasks** | Full task lifecycle with Kanban board, List, Calendar, Timeline views |
| **Entities** | Sub-project entities per country/region (e.g., Singapore, India, Australia) |
| **Teams** | Team creation, member management, team tasks visible to all members |
| **Employees** | Full HR directory with role-based access, invite via email |
| **Calendar** | Monthly/Weekly/Daily calendar with tasks, milestones, meetings |
| **Reports** | 7+ report types: Project, Employee, Country-wise, Department, Delayed tasks |
| **Notifications** | In-app, Email, Teams, Push notifications |
| **Settings** | Profile, Appearance, Integrations, API Keys, Audit Logs, Backup |
| **Integrations** | Microsoft Outlook (email → task), Microsoft Teams (message → task) |
| **Search** | Global search across projects, tasks, employees, and entities |
| **Audit Logs** | Full activity tracking: who, what, when, IP address |

### User Roles
| Role | Capabilities |
|------|-------------|
| **Super Admin** | Full access — create, edit, delete everything; configure integrations |
| **Manager** | Create projects, assign employees, create tasks, view reports |
| **Team Lead** | Create/assign tasks, review tasks, approve completed work |
| **Employee** | View assigned tasks, update progress, upload proof, comment |

### Task Features
- **10 Status States**: New → Open → Assigned → In Progress → Waiting → Blocked → Completed → Closed → Rejected → Cancelled
- **4 Priority Levels**: Critical, High, Medium, Low
- **7 Task Sources**: Manual, Project (auto-generated), Email, Microsoft Teams, Excel Import, API, Recurring
- **Auto-Task Generation**: When a project is created, system auto-generates standard implementation tasks (Kickoff, Requirements, Configuration, Testing, Training, Go Live, Hypercare, Closure)
- **Kanban Board**: Drag & drop between status columns
- **Progress Tracking**: Completion percentage with checklist
- **Time Tracking**: Start/Stop timer, log hours
- **Approval Workflow**: Require approval before marking complete
- **Recurring Tasks**: Configurable recurring patterns
- **Dependencies**: Task dependency management
- **Linked Sources**: Tasks can be linked to Outlook emails or Teams messages

### Integrations
- **Microsoft Outlook**: AI detects action items in emails ("Task", "Follow Up", "Action Item", "Deadline") and suggests task creation
- **Microsoft Teams**: AI detects action phrases ("Please do", "Can you", "Need by Friday") and creates tasks with one click, linked back to the conversation
- **Microsoft Azure AD**: SSO authentication and user sync
- **Microsoft Graph API**: Calendar sync, SharePoint, OneDrive (coming soon)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Nginx (Reverse Proxy)                 │
├─────────────────────────────────────────────────────────────┤
│  Next.js Frontend (Port 3000)   │  NestJS Backend (Port 3001)│
│  - React + TypeScript           │  - REST API                │
│  - Tailwind CSS                 │  - JWT + Azure AD Auth     │
│  - Shadcn UI                    │  - WebSocket (Socket.IO)   │
│  - Recharts (Analytics)         │  - TypeORM                 │
│  - Zustand (State)              │  - Swagger API Docs        │
├─────────────────────────────────────────────────────────────┤
│  PostgreSQL 16          │  Redis 7 (Sessions + Real-time)    │
├─────────────────────────────────────────────────────────────┤
│                  Azure Blob Storage (Files)                   │
│             Microsoft Graph API (Outlook + Teams)            │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack
| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React, TypeScript, Tailwind CSS, Shadcn UI |
| State Management | Zustand with localStorage persistence |
| Charts | Recharts (AreaChart, BarChart, PieChart, LineChart) |
| Drag & Drop | @dnd-kit/core |
| Backend | NestJS (Node.js), TypeScript |
| Database | PostgreSQL 16 with full ERD schema |
| Authentication | JWT + Microsoft Azure AD OAuth |
| Real-time | Socket.IO WebSockets |
| Storage | Azure Blob Storage |
| Integrations | Microsoft Graph API (Outlook + Teams) |
| Deployment | Docker + Docker Compose + Nginx |

---

## 📦 Project Structure

```
taskmaster/
├── frontend/                    # Next.js Frontend
│   ├── src/
│   │   ├── app/                # Next.js App Router pages
│   │   │   ├── dashboard/      # Dashboard page
│   │   │   ├── projects/       # Projects list + detail
│   │   │   ├── tasks/          # Tasks list + detail  
│   │   │   ├── entities/       # Entities page
│   │   │   ├── teams/          # Teams page
│   │   │   ├── employees/      # Employee directory
│   │   │   ├── reports/        # Analytics & reports
│   │   │   ├── calendar/       # Calendar view
│   │   │   ├── notifications/  # Notification center
│   │   │   ├── settings/       # Settings & configuration
│   │   │   ├── search/         # Global search
│   │   │   ├── integrations/   # Microsoft integrations
│   │   │   ├── audit-logs/     # Audit trail
│   │   │   └── login/          # Authentication
│   │   ├── components/
│   │   │   ├── layout/         # Sidebar, Header, AppLayout
│   │   │   ├── common/         # StatCard, ProgressBar, etc.
│   │   │   ├── dashboard/      # Dashboard widgets & charts
│   │   │   ├── projects/       # Project cards, modals
│   │   │   ├── tasks/          # Task cards, Kanban, detail
│   │   │   ├── entities/       # Entity management
│   │   │   ├── teams/          # Team management
│   │   │   ├── employees/      # Employee management
│   │   │   ├── reports/        # Report views
│   │   │   ├── calendar/       # Calendar component
│   │   │   ├── notifications/  # Notification center
│   │   │   └── settings/       # Settings panels
│   │   ├── store/
│   │   │   └── app-store.ts    # Zustand global state
│   │   ├── types/
│   │   │   └── index.ts        # All TypeScript types
│   │   └── lib/
│   │       ├── mock-data.ts    # Demo data
│   │       └── utils.ts        # Utility functions
│   └── Dockerfile
│
├── backend/                     # NestJS Backend API
│   ├── src/
│   │   ├── database/
│   │   │   └── schema.sql      # Complete PostgreSQL schema
│   │   ├── modules/
│   │   │   ├── auth/           # JWT + Azure AD auth
│   │   │   ├── projects/       # Projects CRUD + entities
│   │   │   ├── tasks/          # Tasks CRUD + Kanban
│   │   │   ├── entities/       # Entity management
│   │   │   ├── teams/          # Team management
│   │   │   ├── users/          # User management
│   │   │   ├── notifications/  # Real-time notifications
│   │   │   ├── audit-logs/     # Activity tracking
│   │   │   └── integrations/   # Microsoft Graph API
│   │   ├── main.ts             # Entry point + Swagger
│   │   └── app.module.ts       # Root module
│   ├── .env.example            # Environment variables template
│   └── Dockerfile
│
├── docker-compose.yml          # Full stack deployment
└── README.md
```

---

## 🛠️ Getting Started

### Prerequisites
- Node.js 22+
- PostgreSQL 16+
- Redis 7+
- Docker & Docker Compose (for containerized deployment)

### Local Development

#### Frontend
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:3000
```

#### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your credentials
npm install
npm run start:dev
# API: http://localhost:3001/api/v1
# Swagger: http://localhost:3001/api/docs
```

### Docker Deployment
```bash
# Copy environment file
cp .env.example .env
# Edit .env with production values

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Environment Variables
See `backend/.env.example` for required variables:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — At least 32 characters
- `AZURE_AD_CLIENT_ID/SECRET/TENANT_ID` — Microsoft OAuth
- `AZURE_STORAGE_ACCOUNT` — File storage
- `SMTP_*` — Email notifications
- `REDIS_URL` — Session/real-time

---

## 🔐 Authentication Flow

1. **Email + Password**: Traditional JWT auth
2. **Microsoft Azure AD SSO**: OAuth 2.0 flow via Azure Active Directory
3. **Two-Factor Authentication**: TOTP (Google Authenticator compatible)
4. **Invitation Flow**: Manager sends invite → Employee sets password → Role assigned

---

## 📊 Database Schema Highlights

### Key Tables
- `users` — All system users with roles, departments, Azure AD IDs
- `projects` — Projects with full meta, progress auto-calculated via trigger
- `entities` — Sub-entities per project (country-level)
- `tasks` — Full task model with 10+ status states, source tracking
- `task_comments` — Threaded comments with mentions
- `task_checklist_items` — Checklist items per task
- `time_entries` — Time tracking per task/user
- `audit_logs` — Full audit trail with IP, old/new values
- `notifications` — All system notifications
- `integration_task_suggestions` — AI-suggested tasks from email/Teams
- `api_keys` — API key management

### Automatic Features (PostgreSQL Triggers)
- **Auto Task ID**: `TSK-0001` format generated on insert
- **Auto Progress**: Project progress % recalculated when tasks change
- **Auto Timestamps**: `updated_at` maintained on all records

---

## 🎨 UI Design System

- **Primary Color**: Indigo (#6366f1)
- **Typography**: Geist Sans (system font)
- **Border Radius**: 12px (rounded-xl)
- **Component Library**: Shadcn UI
- **Dark Mode**: Full support via CSS custom properties
- **Animations**: Fade-in, progress bars, hover effects
- **Charts**: Recharts (AreaChart, BarChart, PieChart, LineChart, RadialBar)

---

## 🤖 Future AI Features

Planned AI capabilities:
1. **AI Task Generation**: Auto-create tasks from email/Teams AI analysis
2. **AI Task Summaries**: One-click summary of task status
3. **AI Effort Estimation**: Predict hours based on similar tasks
4. **AI Risk Prediction**: Flag tasks likely to be delayed
5. **AI Assignee Recommendation**: Based on workload & skills
6. **AI Meeting Minutes → Tasks**: Convert meeting notes to tasks
7. **AI Chatbot**: "What tasks are overdue in Project X?"
8. **AI Progress Reports**: Auto-generated weekly/monthly reports

---

## 📝 Demo Accounts

| Role | Email | Access Level |
|------|-------|-------------|
| Super Admin | alex@company.com | Full access |
| Manager | sarah@company.com | Projects + Teams |
| Team Lead | michael@company.com | Tasks + Reviews |
| Employee | priya@company.com | My Tasks only |

Password: any value works in demo mode

---

## 📄 License

Enterprise SaaS — All Rights Reserved
