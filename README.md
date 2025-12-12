# Nmiet-event

Monorepo scaffold with a split `frontend/` (Vite + React + TS) and `backend/` (Express + TS + Prisma) so each side can later be extracted into its own standalone repository.

## Folder structure

```
.
├─ frontend/   # Vite + React + TypeScript (Router, TanStack Query, Zustand, Tailwind)
└─ backend/    # Express + TypeScript (Zod validation, Prisma, Jest smoke tests)
```

## Prerequisites

- Node.js (LTS recommended)
- pnpm (`corepack enable` then `corepack prepare pnpm@9 --activate`)
- PostgreSQL (for real API + Prisma usage)

## Setup

```bash
pnpm install
```

Create env files from samples:

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

## Development

Run both apps concurrently:

```bash
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Health endpoint: http://localhost:3001/api/health

## Scripts

From repo root:

- `pnpm dev` - run frontend + backend in parallel
- `pnpm build` - build both apps
- `pnpm lint` - lint the whole repo
- `pnpm typecheck` - typecheck both apps
- `pnpm test` - run backend Jest tests and frontend Vitest tests

From each package:

- `pnpm -C frontend dev|build|preview|lint|typecheck|test`
- `pnpm -C backend dev|build|start|lint|typecheck|test`

## Environment variables

### Frontend (`frontend/.env`)

- `VITE_API_URL` - optional. If unset, the frontend can use the Vite dev proxy for `/api/*`.

### Backend (`backend/.env`)

- `PORT` - server port (default: `3001`)
- `DATABASE_URL` - PostgreSQL connection string for Prisma (e.g. `postgresql://user:pass@localhost:5432/nmiet_event?schema=public`)
- `CORS_ORIGIN` - optional, allowlist origin (e.g. `http://localhost:5173`)
- `LOG_LEVEL` - optional (e.g. `debug`, `info`)

## Prisma (backend)

To initialize the database once you have PostgreSQL running:

```bash
pnpm -C backend prisma migrate dev --name init
pnpm -C backend prisma generate
```
