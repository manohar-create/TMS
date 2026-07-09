# API Contract

The current repository exposes Next.js route handlers as a runnable REST foundation. A production backend can move the same contracts into NestJS controllers and services.

## Projects

### `GET /api/projects`

Returns all projects visible to the authenticated user.

```json
{
  "data": [
    {
      "id": "prj-001",
      "name": "SAP SuccessFactors Global Rollout",
      "code": "SF-2026-001",
      "status": "Active",
      "priority": "Critical",
      "progress": 50,
      "entities": []
    }
  ],
  "meta": {
    "total": 1
  }
}
```

### `POST /api/projects`

Creates a project and returns generated implementation tasks.

Required fields:

- `name`
- `code`

Duplicate project name or code returns `409`.

```json
{
  "name": "SAP SuccessFactors EMEA Rollout",
  "code": "SF-EMEA-2026",
  "customerName": "Contoso Holdings",
  "client": "Contoso People Operations",
  "country": "Singapore",
  "state": "Central",
  "city": "Singapore",
  "startDate": "2026-07-09",
  "endDate": "2026-12-31",
  "manager": "Aisha Rahman",
  "status": "Planning",
  "type": "Implementation",
  "priority": "High",
  "budget": 500000,
  "currency": "USD",
  "modulesIncluded": ["HR", "Payroll"],
  "departments": ["Implementation", "Payroll"],
  "visibleTo": ["SAP Team", "emp-001"],
  "permissions": ["View", "Edit", "Create Tasks"]
}
```

## Tasks

### `GET /api/tasks`

Filters:

- `projectId`
- `assignee`
- `status`

Example:

```text
GET /api/tasks?projectId=prj-001&status=In%20Progress
```

### `POST /api/tasks`

Creates a manual, team, project, email, Teams, Excel, API, or recurring task.

Duplicate task title inside the same project returns `409`.

```json
{
  "title": "Configuration",
  "description": "Configure HR foundation objects.",
  "projectId": "prj-001",
  "entityId": "ent-001",
  "module": "HR",
  "sprint": "Sprint 2",
  "type": "Implementation",
  "milestone": "Build",
  "assignee": "Priya Nair",
  "reporter": "Michael Tan",
  "createdBy": "Aisha Rahman",
  "startDate": "2026-07-12",
  "dueDate": "2026-07-19",
  "estimatedHours": 24,
  "priority": "High",
  "status": "Assigned",
  "source": "Manual",
  "tags": ["configuration", "hr"],
  "approvalRequired": true,
  "teamTask": false
}
```

## Integration task suggestions

### `POST /api/integrations/suggest-task`

Supported sources:

- `Email`
- `Microsoft Teams`
- `API`

The parser looks for action language such as task, issue, action item, follow up, deadline, please do, can you, need by, client, and module.

```json
{
  "source": "Email",
  "content": "Client: Northwind. Module: Payroll. Please follow up on this critical statutory issue by Friday."
}
```

Response:

```json
{
  "data": {
    "shouldSuggest": true,
    "source": "Email",
    "confidence": 0.86,
    "extractedLineItems": [
      {
        "label": "New client",
        "value": "Northwind",
        "action": "add-or-ignore"
      },
      {
        "label": "New module",
        "value": "Payroll",
        "action": "add-or-ignore"
      }
    ],
    "draftTask": {
      "title": "Client: Northwind",
      "priority": "Critical",
      "status": "New",
      "source": "Email"
    }
  }
}
```

## Future NestJS endpoints

- `POST /api/auth/microsoft/login`
- `POST /api/invitations`
- `POST /api/invitations/:token/accept`
- `GET /api/entities?projectId=...`
- `POST /api/entities`
- `GET /api/teams`
- `POST /api/teams/:id/tasks`
- `POST /api/files/signed-upload-url`
- `POST /api/comments`
- `POST /api/approvals/:id/decision`
- `GET /api/reports/project/:id`
- `GET /api/audit-logs`
- `POST /api/integrations/microsoft/connect`
- `POST /api/webhooks/microsoft/outlook`
- `POST /api/webhooks/microsoft/teams`
