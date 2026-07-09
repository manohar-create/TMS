# TaskFlow — Entity Relationship Diagram

The authoritative schema lives in [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma).

```mermaid
erDiagram
    USER ||--o{ PROJECT : "manages"
    USER ||--o{ PROJECT_MEMBER : "belongs to"
    USER ||--o{ TEAM_MEMBER : "belongs to"
    USER ||--o{ TASK : "assigned / reports / creates"
    USER ||--o{ COMMENT : "writes"
    USER ||--o{ TIME_LOG : "logs"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ AUDIT_LOG : "acts"
    USER ||--o{ INVITATION : "invites"
    USER ||--o{ API_KEY : "owns"
    USER ||--o{ USER : "reports to"

    PROJECT ||--o{ PROJECT_MEMBER : "has members + permissions"
    PROJECT ||--o{ ENTITY : "has"
    PROJECT ||--o{ MILESTONE : "has"
    PROJECT ||--o{ TASK : "contains"
    PROJECT ||--o{ ATTACHMENT : "stores"
    PROJECT ||--o{ TEAM : "linked to"

    ENTITY ||--o{ TASK : "scopes"
    ENTITY ||--o{ ATTACHMENT : "stores"

    TEAM ||--o{ TEAM_MEMBER : "has"
    TEAM ||--o{ TASK : "team tasks (visible to all members)"

    MILESTONE ||--o{ TASK : "groups"

    TASK ||--o{ TASK : "subtasks (parent)"
    TASK ||--o{ TASK_DEPENDENCY : "blocked by / blocks"
    TASK ||--o{ CHECKLIST_ITEM : "has"
    TASK ||--o{ COMMENT : "has"
    TASK ||--o{ ATTACHMENT : "has (versioned)"
    TASK ||--o{ TIME_LOG : "tracks"
    TASK ||--o{ TASK_APPROVAL : "approval history"

    TASK_TEMPLATE ||--o{ TASK_TEMPLATE_ITEM : "contains"
    TASK_SUGGESTION }o--|| TASK : "accepted into (optional)"

    USER {
        uuid id PK
        string employeeId UK
        string email UK
        enum role "SUPER_ADMIN | MANAGER | TEAM_LEAD | EMPLOYEE"
        enum status "ACTIVE | INVITED | SUSPENDED | INACTIVE"
        string department
        string designation
        string country
        string timezone
        uuid reportingToId FK
        json dashboardWidgets
    }

    PROJECT {
        uuid id PK
        string name UK
        string code UK
        string customerName
        string client
        string country
        date startDate
        date endDate
        uuid managerId FK
        enum status "PLANNING | ACTIVE | ON_HOLD | DELAYED | COMPLETED | CANCELLED"
        enum priority "CRITICAL | HIGH | MEDIUM | LOW"
        decimal budget
        int progress "auto: completed/total x 100"
        string[] modulesIncluded
        string[] departments
        string[] tags
    }

    PROJECT_MEMBER {
        uuid id PK
        uuid projectId FK
        uuid userId FK
        bool canView
        bool canEdit
        bool canDelete
        bool canCreate
        bool canUpload
        bool canApprove
    }

    ENTITY {
        uuid id PK
        uuid projectId FK
        string name "unique per project"
        string code "unique per project"
        string country
        string timezone
        string currency
        enum status
        uuid ownerId FK
    }

    TEAM {
        uuid id PK
        string name UK
        uuid managerId FK
        uuid projectId FK
        string color
    }

    TASK {
        uuid id PK
        int taskNumber UK "auto-increment (TF-###)"
        string title
        uuid projectId FK
        uuid entityId FK
        uuid teamId FK "team task visibility"
        uuid milestoneId FK
        uuid parentId FK "subtask"
        uuid assigneeId FK
        uuid reporterId FK
        uuid createdById FK
        enum status "NEW..CANCELLED (10 states)"
        enum priority
        enum source "MANUAL | PROJECT | EMAIL | TEAMS | EXCEL_IMPORT | API | RECURRING | TEMPLATE"
        enum recurrence
        date startDate
        date dueDate
        float estimatedHours
        float actualHours "rolled up from time logs"
        int completionPct
        bool approvalRequired
        json sourceRef "link back to email / Teams conversation"
    }

    TASK_SUGGESTION {
        uuid id PK
        enum source "EMAIL | TEAMS"
        enum status "PENDING | ACCEPTED | IGNORED"
        string subject
        string sender
        string[] detectedKeywords
        string detectedClient "new client detection"
        string detectedModule
        uuid createdTaskId
    }

    ATTACHMENT {
        uuid id PK
        string originalName
        int version "auto-incremented per name+target"
        uuid taskId FK
        uuid projectId FK
        uuid entityId FK
        uuid uploadedById FK
    }

    AUDIT_LOG {
        uuid id PK
        uuid userId FK
        enum action "CREATE | UPDATE | DELETE | LOGIN | INVITE | APPROVE | ..."
        string entityType
        json oldValue
        json newValue
        string ipAddress
    }
```

## Key design decisions

- **Visibility is data-driven.** `ProjectMember` rows drive project visibility with six granular
  permissions (view / edit / delete / create tasks / upload / approve). Tasks are visible to the
  assignee, reporter, creator, all members of the task's team, project managers, and admins.
- **Progress is derived.** `Project.progress = completed tasks / total tasks × 100`, recalculated on
  every task mutation; projects past their end date with open tasks are auto-flagged `DELAYED`.
- **Task numbers are human-friendly.** `taskNumber` is a global auto-increment surfaced as `TF-123`.
- **Integrations are decoupled.** Inbound Outlook/Teams messages become `TaskSuggestion` rows;
  accepting one creates a `Task` with `source` and `sourceRef` linking back to the conversation.
- **Everything is audited.** All mutations write `AuditLog` entries with old/new values and IP.
