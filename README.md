# Enterprise Centralized Task Management SaaS

A modern task management SaaS foundation for project implementation companies. The product direction is inspired by Jira, Monday.com, ClickUp, Microsoft Planner, Linear, and Notion, with domain-specific support for projects, country entities, implementation templates, task automation, Microsoft Outlook, Microsoft Teams, files, audit logs, reporting, and role-based access.

## Current implementation

This repository contains a runnable Next.js + TypeScript application that demonstrates the core product experience and backend contracts:

- Premium responsive dashboard with light/dark system theming.
- Project, entity, team, task, calendar, report, notification, integration, settings, and employee-management sections.
- Dashboard cards for total projects, active projects, delayed projects, completed projects, total tasks, pending tasks, overdue tasks, today's tasks, high-priority tasks, team performance, and personal performance.
- Kanban-style task board with expandable task details.
- Role and permission definitions for Super Admin, Manager, Team Lead, and Employee.
- Duplicate validation helpers for project name/code and project task title.
- Automatic implementation task generation for newly created projects.
- REST routes for projects, tasks, and AI-style task suggestions from Outlook/Teams/API content.
- PostgreSQL schema and ERD relationship summary in `docs/database-schema.sql`.
- Architecture and API documentation in `docs/`.

## Tech stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Node.js route handlers
- PostgreSQL schema design
- Microsoft Graph integration design
- Azure Blob Storage integration design

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Useful scripts

```bash
npm run dev        # Start the local development server
npm run build      # Build the production bundle
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript without emitting files
```

## Documentation

- `docs/architecture.md` - product architecture, modules, workflows, security model, and recommended NestJS backend structure.
- `docs/database-schema.sql` - complete PostgreSQL schema and ERD summary.
- `docs/api.md` - implemented REST contracts and future backend endpoint map.
