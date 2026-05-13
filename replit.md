# MEDNEXUS OMEGA

A production-grade Women & Obstetrics Clinic Management System with multi-branch, multi-doctor support, RBAC, patient management, pregnancy tracking, appointments, encounters, prescriptions, billing, and role-based dashboards.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mednexus run dev` — run the frontend (port 18443)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed database with demo data
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Demo Credentials

- **Super Admin:** admin@mednexus.clinic / Admin@1234
- **Doctor:** dr.sara@mednexus.clinic / Doctor@1234
- **Reception:** reception@mednexus.clinic / Reception@1234

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7, Wouter (routing), TanStack Query, shadcn/ui, Tailwind CSS v4, Recharts
- API: Express 5, JWT auth (bcryptjs + jsonwebtoken)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for all API contracts)
- `lib/db/src/schema/` — Drizzle ORM schema (9 tables)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod validation schemas
- `artifacts/api-server/src/routes/` — all Express route handlers
- `artifacts/mednexus/src/pages/` — all React page components
- `scripts/src/seed.ts` — database seed script

## Architecture decisions

- Contract-first: OpenAPI spec drives both frontend hooks (Orval) and backend validation (Zod).
- JWT access tokens (15min) + refresh tokens (7d) stored in localStorage.
- All API routes protected by `authenticate` middleware; role checked per endpoint.
- Multi-branch: every resource (patient, appointment, encounter, etc.) is scoped to a branch.
- Queue management is derived from appointments (no separate queue table).

## Product

- **Dashboard** — live stats (patients, appointments, revenue, active pregnancies), queue overview, doctor performance table, 30-day revenue chart
- **Patients** — register, search, full profile with visit history, prescriptions, invoices, active pregnancy tracker
- **Appointments** — book, filter by date/status, advance queue status in one click
- **Live Queue** — real-time kanban-style view per branch/doctor, auto-refresh every 30s
- **Encounters** — clinical visits with vitals, diagnosis, follow-up
- **Prescriptions** — multi-medication prescriptions with print support
- **Pregnancy** — gestational age tracking, EDD, progress bar, fetal notes
- **Billing** — invoices, line items, payment recording, SAR currency
- **Branches** — multi-location management
- **Users & Doctors** — RBAC user management, doctor profiles with schedules and fees

## RBAC Roles

| Role | Access |
|------|--------|
| `super_admin` | Everything |
| `branch_manager` | Branch data, users, doctors, billing |
| `doctor` | Patients, encounters, prescriptions, pregnancy |
| `reception` | Patients, appointments, queue, billing |
| `patient` | Own data only |

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Run `pnpm --filter @workspace/db run push` after changing DB schema.
- API server must be running for the frontend to work (JWT auth required on all protected routes).
- The shared proxy routes `/api/*` to port 8080 and `/` to port 18443.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
