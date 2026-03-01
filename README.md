# Sattva

Production-grade multi-tenant SaaS platform with workspace-based tenancy, RBAC, and HIPAA-conscious design.

## Stack

- **Monorepo**: Turborepo
- **Backend**: NestJS, TypeORM, PostgreSQL
- **Frontend**: Next.js (App Router), Tailwind, shared UI
- **Shared**: `@sattva/config` (types, constants), `@repo/ui` (components)

## Structure

```
apps/
  backend/     NestJS API (port 4000)
  frontend/    Next.js app (port 3000)
packages/
  config/      Shared types & constants
  ui/          Shared React components
```

## Prerequisites

- Node.js >= 18
- PostgreSQL (or use Docker)

## Local development

1. **Install dependencies**

   ```bash
   npm install --legacy-peer-deps
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set at least:

   - `DB_*` for PostgreSQL
   - `JWT_SECRET`, `JWT_REFRESH_SECRET`
   - `NEXT_PUBLIC_API_URL=http://localhost:4000/api` (for frontend → backend)
   - For invitation (and welcome) emails: `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`; optional: `SMTP_PORT` (default 587), `SMTP_SECURE`, `SMTP_FROM`, `FRONTEND_URL`

3. **Database**

   Create a database (e.g. `sattva`) and run migrations. With `synchronize: true` in non-production, the backend will create tables on first run.

4. **Run**

   - Backend: `npm run dev --workspace=@sattva/backend`
   - Frontend: `npm run dev --workspace=@sattva/frontend`

   Or from root: `npm run dev` (runs both in parallel).

## Docker

Build and run all services (Postgres, backend, frontend):

```bash
# From repo root
docker compose up --build
```

- **Postgres**: `localhost:5432` (or `DB_PORT` from `.env`)
- **Backend**: `http://localhost:8000`
- **Frontend**: `http://localhost:3000`

Create a `.env` in the repo root (or copy from `.env.example`) with at least `DB_PASSWORD`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and optionally `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` for Google sign-in. The frontend needs `NEXT_PUBLIC_API_URL=http://localhost:8000` so the browser can reach the API.

## Features

- **Auth**: JWT access + refresh, httpOnly cookies, bcrypt
- **Workspaces**: Create workspace, default roles (Owner, Admin, Member) and permissions seeded in a transaction
- **Invitations**: Token-based, 7-day expiry, accept/decline. To send real invitation emails, set `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (and optionally `SMTP_PORT`, `SMTP_SECURE`, `SMTP_FROM`, `FRONTEND_URL`) in the backend env; otherwise invitations are created but no email is sent.
- **Workspace switching**: Dropdown in navbar; active workspace stored in httpOnly cookie
- **RBAC**: Workspace-scoped roles and permissions; guards: `JwtAuthGuard`, `WorkspaceGuard`, `RolesGuard`, `PermissionsGuard`
- **Audit**: Centralized audit logs per workspace
- **HIPAA-conscious**: No sensitive logs, soft deletes, no stack traces in production, `REGION` env, encryption abstraction placeholder

## API overview

- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/refresh`, `POST /api/auth/me`
- `GET/POST /api/workspaces`, `GET /api/workspaces/active`, `POST /api/workspaces/switch`
- `GET/POST /api/invitations`, `GET /api/invitations/by-token/:token`, `POST /api/invitations/accept`, `POST /api/invitations/decline`, `POST /api/invitations/:id/revoke`
- `GET /api/roles`, `GET /api/roles/:id`, `GET /api/roles/permissions`
- `GET /api/workspace-members`, `PATCH /api/workspace-members/:id/role`, `DELETE /api/workspace-members/:id`
- `GET /api/audit-logs`

All workspace-scoped routes require `active_workspace_id` cookie (set via switch or accept invitation).
