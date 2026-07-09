# Enterprise Centralized Task Management SaaS Architecture

## Product scope

CentralTask is a multi-project task management platform for project implementation companies. It connects projects, entities, employees, teams, tasks, files, comments, approvals, audit logs, Outlook emails, Microsoft Teams messages, templates, Excel imports, and automation rules into one operating system.

## Recommended production stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, shadcn-style component primitives.
- **Backend:** NestJS modules for auth, projects, entities, tasks, teams, users, integrations, files, notifications, reports, audit, automation, and AI.
- **Database:** PostgreSQL with row-level tenant isolation and explicit project/task visibility tables.
- **Authentication:** Microsoft Azure AD OAuth, JWT access tokens, refresh-token rotation, optional two factor authentication.
- **Storage:** Azure Blob Storage with versioning, preview metadata, malware scanning hooks, and signed URLs.
- **Real time:** Socket.IO namespaces for project rooms, task rooms, notifications, comments, and presence.
- **Integrations:** Microsoft Graph API for Outlook mail, Teams chats/channels, calendar, files, and identity.
- **Deployment:** Docker images deployed to Azure App Service or Azure Container Apps behind an application gateway.

## High-level modules

1. **Identity and tenancy**
   - Organizations, users, employee profiles, teams, roles, permissions, invitations, OAuth accounts, sessions, and API keys.
   - Permission enforcement combines role permissions with project/entity/task visibility.

2. **Project management**
   - Unlimited projects with duplicate name/code protection.
   - Custom fields for customer, client, country/state/city, budget, currency, dates, status, priority, logo, color, attachments, modules, departments, tags, notes, and employee visibility.
   - Progress is calculated as completed tasks divided by total project tasks.

3. **Entity management**
   - Projects contain multiple country/legal/business entities with owner, timezone, currency, language, visibility, attachments, and notes.

4. **Task management**
   - Tasks support parent/subtask hierarchy, dependencies, checklist, comments, approvals, time tracking, recurring schedules, reminder rules, attachments, linked emails, linked Teams messages, and full history.
   - Individual tasks are visible only to assignee, manager, team lead, and super admin.
   - Team tasks are visible to all team members.

5. **Automation and templates**
   - Creating an implementation project generates default tasks: Kickoff Meeting, Requirement Gathering, Configuration, Testing, Training, Go Live, Hypercare, and Closure.
   - Excel imports can map rows into task fields and reject duplicates.
   - Business rules and automation rules can assign owners, notify channels, set priority, or require approval.

6. **Microsoft integrations**
   - Outlook webhook subscriptions inspect emails for task, issue, action item, follow up, and deadline language.
   - Teams subscriptions inspect messages for please do, can you, action, need by Friday, follow up, and deadline language.
   - AI suggestions produce a draft task and line items such as new client or module with add-or-ignore actions.

7. **Collaboration**
   - Comments, mentions, reactions, proof uploads, file previews, activity timeline, approvals, and notifications.

8. **Analytics and reporting**
   - Dashboards include project/task totals, active/delayed/completed projects, overdue/today/high-priority tasks, team and personal performance, priority distribution, monthly performance, country-wise projects, calendar, deadlines, and recent activity.

## Security model

- Enforce tenant isolation on every query.
- Use role-based authorization for coarse privileges and visibility tables for fine-grained access.
- Store only encrypted integration secrets.
- Keep audit logs immutable.
- Use short-lived JWTs, refresh-token rotation, two factor authentication, Microsoft OAuth login, and scoped API keys.
- Generate signed blob URLs server-side and expire them quickly.
- Validate all file uploads by type, size, malware scan result, and owning entity.

## Frontend implementation in this repository

This repository currently contains a runnable Next.js foundation:

- `/app/page.tsx` renders the modern SaaS console.
- `/lib/types.ts` defines the enterprise domain types.
- `/lib/data.ts` provides seed data and workflow helpers.
- `/lib/security.ts` defines RBAC permissions.
- `/app/api/projects/route.ts` exposes project list and project creation with generated implementation tasks.
- `/app/api/tasks/route.ts` exposes task list and task creation with duplicate protection.
- `/app/api/integrations/suggest-task/route.ts` exposes Outlook/Teams/API task suggestion logic.

## Suggested NestJS backend structure

```text
apps/api/src
  app.module.ts
  auth/
  organizations/
  users/
  invitations/
  roles/
  projects/
  entities/
  teams/
  tasks/
  comments/
  files/
  approvals/
  notifications/
  integrations/
    microsoft-graph/
    outlook/
    teams/
  automation/
  reports/
  audit/
  ai/
```

## Event workflow examples

### Project created

1. Validate duplicate project name and code.
2. Persist project and visibility records.
3. Generate implementation template tasks.
4. Assign default project manager or team lead.
5. Publish `project.created` and `tasks.generated` events.
6. Notify permitted employees.
7. Write audit log entries.

### Email received

1. Microsoft Graph webhook receives message metadata.
2. Backend fetches message body and attachments with least-privilege scopes.
3. AI/action parser detects action terms, deadlines, client, module, sender, recipients, and date.
4. User sees suggested task with add-or-ignore line items.
5. On confirmation, task is created and linked to the email.
6. Notifications and audit entries are generated.

### Teams message received

1. Teams webhook receives chat/channel message.
2. Parser detects action language and possible deadline.
3. Draft task is linked back to the Teams conversation.
4. One-click create publishes task notifications to the project/team room.
