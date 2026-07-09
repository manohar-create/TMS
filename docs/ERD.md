# Entity-Relationship Diagram — TaskFlow TMS

## Overview

The database uses PostgreSQL with Prisma ORM. The schema supports multi-tenant project management with hierarchical entities, role-based access, and full audit trails.

## ERD Diagram

```mermaid
erDiagram
    User ||--o| UserSettings : has
    User ||--o{ Project : manages
    User ||--o{ ProjectMember : belongs_to
    User ||--o{ Task : assigned
    User ||--o{ Task : creates
    User ||--o{ TeamMember : belongs_to
    User ||--o{ Notification : receives
    User ||--o{ AuditLog : performs
    User ||--o{ Invitation : sends
    User ||--o| User : reports_to

    Project ||--o{ ProjectMember : has
    Project ||--o{ ProjectPermission : has
    Project ||--o{ ProjectAttachment : has
    Project ||--o{ Entity : contains
    Project ||--o{ Task : has
    Project ||--o{ Milestone : has
    Project ||--o{ Sprint : has

    Entity ||--o{ Entity : parent_child
    Entity ||--o{ EntityMember : has
    Entity ||--o{ Task : has

    Task ||--o{ Task : parent_subtask
    Task ||--o{ TaskComment : has
    Task ||--o{ TaskChecklistItem : has
    Task ||--o{ TaskAttachment : has
    Task ||--o{ TaskTimeEntry : has
    Task ||--o{ TaskApproval : has
    Task ||--o{ TaskDependency : has
    Task ||--o{ ActivityLog : has

    Team ||--o{ TeamMember : has
    Team ||--o{ Task : has
    Team ||--o{ TeamProject : linked

    User {
        uuid id PK
        string email UK
        string passwordHash
        string name
        enum role
        enum status
        string department
        string country
        string timezone
    }

    Project {
        uuid id PK
        string name UK
        string code UK
        string customerName
        string country
        enum status
        enum priority
        float progress
        decimal budget
    }

    Entity {
        uuid id PK
        string name
        string code
        uuid projectId FK
        uuid parentId FK
        string country
        string timezone
        enum status
    }

    Task {
        uuid id PK
        int taskNumber
        string title
        uuid projectId FK
        uuid entityId FK
        uuid assigneeId FK
        enum status
        enum priority
        enum source
        float completionPct
        boolean isTeamTask
    }

    Team {
        uuid id PK
        string name UK
        uuid managerId FK
        enum status
        string color
    }

    Notification {
        uuid id PK
        uuid userId FK
        enum type
        string title
        boolean isRead
    }

    AuditLog {
        uuid id PK
        uuid userId FK
        enum action
        string entityType
        uuid entityId
        json oldValue
        json newValue
        string ipAddress
    }
```

## Core Tables

### Authentication & Users
| Table | Purpose |
|-------|---------|
| `User` | Employee accounts with roles and hierarchy |
| `UserSettings` | Preferences (dark mode, widgets, notifications) |
| `RefreshToken` | JWT refresh token storage |
| `Invitation` | Email invitation workflow |

### Project Management
| Table | Purpose |
|-------|---------|
| `Project` | Implementation projects with full metadata |
| `ProjectMember` | Employee visibility per project |
| `ProjectPermission` | Granular permissions (view, edit, delete, etc.) |
| `ProjectAttachment` | File attachments with version history |
| `Entity` | Hierarchical entities (country/region) per project |
| `EntityMember` | Employee visibility per entity |
| `Sprint` | Sprint management |
| `Milestone` | Project milestones |

### Task Management
| Table | Purpose |
|-------|---------|
| `Task` | Core task entity with 30+ fields |
| `TaskComment` | Comments with mentions and reactions |
| `TaskChecklistItem` | Checklist items |
| `TaskAttachment` | File attachments |
| `TaskTimeEntry` | Time tracking entries |
| `TaskApproval` | Approval workflow |
| `TaskDependency` | Task dependencies |
| `ActivityLog` | Task activity timeline |
| `TaskTemplate` | Reusable task templates |

### Collaboration
| Table | Purpose |
|-------|---------|
| `Team` | Team definitions |
| `TeamMember` | Team membership |
| `TeamProject` | Team-project associations |
| `Notification` | In-app notifications |

### Integrations & System
| Table | Purpose |
|-------|---------|
| `Integration` | Outlook, Teams, Azure AD connections |
| `EmailTaskSuggestion` | AI-suggested tasks from emails |
| `AuditLog` | Full audit trail |
| `Holiday` | Holiday calendar |
| `BusinessRule` | Business automation rules |
| `AutomationRule` | Event-driven automation |
| `ApiKey` | API key management |

## Enums

- **UserRole**: SUPER_ADMIN, MANAGER, TEAM_LEAD, EMPLOYEE
- **TaskStatus**: NEW, OPEN, ASSIGNED, IN_PROGRESS, WAITING, BLOCKED, COMPLETED, CLOSED, REJECTED, CANCELLED
- **TaskPriority**: CRITICAL, HIGH, MEDIUM, LOW
- **TaskSource**: MANUAL, PROJECT, EMAIL, MICROSOFT_TEAMS, EXCEL_IMPORT, API, RECURRING, TEMPLATE
- **ProjectStatus**: PLANNING, ACTIVE, ON_HOLD, COMPLETED, CANCELLED, DELAYED

## Key Relationships

1. **Project → Entity → Task**: Three-level hierarchy for implementation projects
2. **Entity self-reference**: Parent-child for regional hierarchies (e.g., Singapore → Australia)
3. **Task self-reference**: Parent-subtask relationships
4. **User reporting hierarchy**: `reportingManagerId` self-reference
5. **Team tasks**: `isTeamTask` + `teamId` for collaborative visibility

## Indexes

Critical indexes on: `User.email`, `User.role`, `Project.status`, `Project.code`, `Task.assigneeId`, `Task.status`, `Task.dueDate`, `Task.projectId`, `AuditLog.createdAt`, `Notification.userId + isRead`.
