# Enterprise Centralized Task Management System (TMS)

Enterprise-grade centralized Task Management SaaS foundation for project implementation companies.

## Stack

- Frontend: Next.js 14, React, TypeScript, Tailwind CSS
- Backend: NestJS, TypeScript, Prisma
- Database: PostgreSQL
- Auth: JWT + Azure AD OAuth-ready integration points
- Realtime: Socket.IO gateway (Nest WebSocket)
- Storage: Azure Blob abstraction

## Monorepo Structure

- `apps/api` - NestJS backend (REST API, RBAC, integrations, automation workflows)
- `apps/web` - Next.js frontend (dashboard + module pages)
- `packages/shared` - shared types and constants (reserved)
- `prisma` - complete data model for multi-tenant SaaS
- `docs` - architecture and ERD documentation

## Quick Start

1. Configure environment variables:
   - Copy `.env.example` to `.env`
2. Start local dependencies:
   - `docker compose up -d postgres`
3. Install dependencies:
   - `npm install`
4. Generate Prisma client:
   - `npm run prisma:generate`
5. Run DB migrations:
   - `npm run prisma:migrate`
6. Start services:
   - API: `npm run dev:api`
   - Web: `npm run dev:web`

## Core Capabilities Implemented

- Multi-role RBAC (Super Admin, Manager, Team Lead, Employee)
- Project, Entity, Team, Employee, Task domain modules
- Automatic task generation from project templates
- Dashboard analytics endpoints and widgets
- Notification center and realtime websocket events
- Email/Teams integration ingestion endpoints
- Audit-log-ready data model with traceability
- Advanced task model (dependencies, checklist, approvals, recurrence)

## Notes

This repository is a production-oriented starter architecture with scalable module boundaries, schema richness, and extensibility for Microsoft Graph, Teams, AI pipelines, and enterprise reporting.
