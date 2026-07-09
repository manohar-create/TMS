# Enterprise TMS Architecture

## 1) System Style

- Multi-tenant SaaS, modular monolith first, microservice-ready boundaries.
- Domain-driven modules in backend:
  - Identity & Access
  - Projects & Entities
  - Tasks & Workflow
  - Teams & Collaboration
  - Integrations (Outlook/Teams/Excel/API)
  - Notifications
  - Analytics & Reporting
  - Audit & Compliance

## 2) High-Level Components

1. **Web App (Next.js)**
   - Role-aware dashboards, Kanban/List/Timeline/Calendar views.
   - API client with JWT auth.
   - Realtime updates via WebSocket.

2. **API (NestJS)**
   - REST endpoints (v1).
   - RBAC guards + policy checks.
   - Workflow engine for automatic task creation.
   - Integration ingestion endpoints (email/teams).

3. **Database (PostgreSQL + Prisma)**
   - Rich relational schema with tenant scoping.
   - Audit logs, communication links, approvals, file metadata.

4. **Storage (Azure Blob)**
   - Attachments, logos, versioned file references.

5. **Message/Event Layer (in-process now, queue-ready)**
   - Domain events:
     - `project.created`
     - `task.created`
     - `task.updated`
     - `notification.created`
   - Queue-ready for scaling with Redis/Azure Service Bus.

## 3) Security Model

- JWT authentication for API sessions.
- Microsoft OAuth (Azure AD) for SSO.
- Role-based permissions:
  - SUPER_ADMIN, MANAGER, TEAM_LEAD, EMPLOYEE.
- Data partitioning with `tenantId` across core tables.
- Audit logs capture actor, action, old/new values, IP.
- Prepared for 2FA and conditional access.

## 4) Automatic Task Creation

### Triggers

- Project creation
- Deliverable creation
- Email/Teams detected action item
- Recurrence schedule
- Excel/API bulk import

### Default Project Template Tasks

1. Kickoff Meeting
2. Requirement Gathering
3. Configuration
4. Testing
5. Training
6. Go Live
7. Hypercare
8. Closure

## 5) Collaboration and Visibility

- Team tasks visible to all team members.
- Individual tasks visible to assignee + leadership chain.
- Commenting, checklist updates, file uploads, mentions.
- Linked communication context (email/thread references).

## 6) Reporting & Dashboard

- KPI cards:
  - Project and task health
  - Personal/team productivity
  - Overdue workload
- Charts:
  - Progress trends
  - Priority distribution
  - Country/department performance

## 7) Scalability Plan

- Start with modular monolith.
- Introduce queues for ingest + notifications.
- Move integrations and analytics to separate services when needed.
- Add read replicas and caching (Redis) under load.

## 8) API Conventions

- Prefix: `/api/v1/*`
- Pagination: `page`, `limit`, `sort`
- Traceability headers:
  - `x-request-id`
  - `x-tenant-id`
- Error payload standard:
  - `code`, `message`, `details`
