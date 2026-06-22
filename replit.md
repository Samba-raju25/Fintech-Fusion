# ExpenseFlow AI

A production-ready expense tracker with a premium dark glassmorphism fintech dashboard. Features full CRUD, real-time analytics, area/pie charts, search/filter, and Framer Motion animations — built to demonstrate all five core React hooks.

## Run & Operate

- `pnpm --filter @workspace/expense-flow run dev` — run the frontend (Vite, assigned port)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at /api)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + Framer Motion + Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — single source of truth for all API contracts
- `lib/db/src/schema/expenses.ts` — expenses table definition
- `artifacts/api-server/src/routes/expenses.ts` — all expense CRUD + analytics routes
- `artifacts/expense-flow/src/pages/Dashboard.tsx` — main dashboard page
- `artifacts/expense-flow/src/components/` — Sidebar, Navbar, StatsCard, ExpenseChart, ExpenseForm, ExpenseList, ExpenseItem, CategoryPieChart, SearchFilter
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit)

## Architecture decisions

- Contract-first: OpenAPI spec drives both Zod validation (server) and React Query hooks (frontend) via Orval codegen
- Analytics computed server-side in route handlers (no extra DB aggregation queries — small dataset)
- `amount` stored as PostgreSQL `numeric(12,2)` to avoid floating-point drift; parsed to `number` in API responses
- Drizzle `date` column uses `{ mode: "string" }` to preserve YYYY-MM-DD without timezone shifts
- All five React hooks demonstrated explicitly in the frontend (useState, useEffect, useRef, useMemo, useCallback)

## Product

- Dashboard with 5 KPI cards (Total, Monthly, Transactions, Average, Highest)
- Area chart showing monthly expense trend (last 12 months)
- Pie chart showing spending by category with percentage breakdown
- Add/Edit expense form with validation and auto-focus
- Filterable, searchable, sortable expense list with edit/delete
- Delete confirmation dialogs, success toasts, loading states

## API Endpoints

- `GET /api/expenses` — list all expenses
- `POST /api/expenses` — create expense
- `GET /api/expenses/summary` — analytics summary (total, avg, highest, monthly, growth)
- `GET /api/expenses/monthly` — monthly totals for area chart
- `GET /api/expenses/by-category` — category breakdown for pie chart
- `GET /api/expenses/:id` — single expense
- `PATCH /api/expenses/:id` — update expense
- `DELETE /api/expenses/:id` — delete expense

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change: run `pnpm --filter @workspace/api-spec run codegen` before editing frontend or backend
- The analytics routes (/summary, /monthly, /by-category) must be registered BEFORE the /:id route in Express to avoid param conflicts — they already are in routes/expenses.ts
- `amount` comes back from Drizzle as a string (numeric type) — always `parseFloat()` before returning in API responses

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
