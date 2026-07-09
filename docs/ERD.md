# Nexus TMS — Database ERD

## Core relationships

```mermaid
erDiagram
  User ||--o{ Project : manages
  User ||--o{ ProjectMember : joins
  Project ||--o{ ProjectMember : has
  Project ||--o{ Entity : contains
  Project ||--o{ Task : has
  Entity ||--o{ Task : scopes
  User ||--o{ Task : assigned
  User ||--o{ Team : manages
  Team ||--o{ TeamMember : has
  User ||--o{ TeamMember : joins
  Team ||--o{ Task : team_tasks
  Task ||--o{ Comment : has
  Task ||--o{ Attachment : has
  Task ||--o{ ChecklistItem : has
  Task ||--o{ TimeEntry : tracks
  Task ||--o{ TaskHistory : history
  User ||--o{ Notification : receives
  User ||--o{ AuditLog : performs
  Project ||--o{ Milestone : plans
  User ||--o| DashboardPreference : configures
```

## Domain notes

- **Project progress** = completed/closed tasks ÷ total non-archived tasks × 100
- **Entity uniqueness** is scoped per project (`name`, `code`)
- **Project uniqueness** is global on `name` and `code`
- **Team tasks** are visible to all team members
- **Individual tasks** are visible to assignee, creator/reporter, managers, team leads, and super admins
- **Integrations** store Outlook/Teams suggestion queues before task creation
