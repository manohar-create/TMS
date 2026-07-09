# REST API Overview

Base URL: `/api/v1`

## Auth

- `POST /auth/login`

## Users

- `GET /users`
- `POST /users`

## Projects

- `GET /projects`
- `POST /projects`
  - validates duplicate `name` and `code`
  - auto-generates implementation template tasks metadata

## Tasks

- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks`
- `PUT /tasks/:id/status`

## Teams

- `GET /teams`
- `POST /teams`

## Integrations

- `POST /integrations/email/webhook`
- `POST /integrations/teams/webhook`

## Dashboard

- `GET /dashboard/summary`
