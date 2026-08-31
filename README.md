# Apartment Projects — architecture foundation

A deliberately small foundation for an apartment-planning product. It implements project CRUD and immutable scene revisions; it does **not** implement AI, a 2D/3D editor, rendering, materials, estimates, PDF generation, realtime collaboration, or workers.

## Stack

Next.js 16 (App Router), React, strict TypeScript, PostgreSQL, Prisma, Zod, Zustand, Tailwind CSS, shadcn/ui-compatible primitives, Docker Compose, Yarn, ESLint, Prettier, and Vitest.

TanStack Query is intentionally not included: the current UI has only a few mutations and does not yet benefit from a client-side query cache.

## Quick start

```bash
cp .env.example .env
yarn install
docker compose up -d
yarn db:migrate
yarn dev
```

If port 5432 is already used locally, choose a free port in both `POSTGRES_PORT` and `DATABASE_URL` in `.env` (for example, `5434`).

Open `http://localhost:3000/dashboard`. The application creates a local development owner automatically until authentication is added.

Before a production deploy, replace the database URL and add real authentication/authorization.

## Verification

```bash
yarn lint
yarn typecheck
yarn test
yarn build
```

## Docker

`docker-compose.yml` runs PostgreSQL 16 with a persistent `postgres_data` volume and a `pg_isready` healthcheck. No Redis, object storage, worker, GPU, or AI service is included because none is needed by this layer.

## Directory structure

```text
prisma/schema.prisma              database schema
src/app/                          pages and API Route Handlers
src/components/ui/                small shadcn/ui-compatible primitives
src/features/projects/            project UI only
src/features/editor/              future editor Zustand state boundary
src/domain/scene/                 ProjectScene contracts, types and Zod schema
src/domain/geometry/              pure geometry helpers
src/server/repositories/          persistence access; the only path to Prisma
src/server/services/              use cases and revision rules
src/server/validators/            request validation
src/server/errors/                typed application errors
src/db/prisma.ts                  Prisma client setup
src/lib/                          env validation and generic utilities
src/types/                        cross-layer TypeScript types
```

The data-flow boundary is:

```text
UI → Route Handler / Server Component boundary → Service → Repository → Prisma → PostgreSQL
```

React components contain presentation and interaction only. Project rules and all Prisma access remain server-side.

## Prisma models

- `User`: owner record, currently represented by a local development owner.
- `Project`: name, description, owner, timestamps, and `currentRevisionId`.
- `ProjectRevision`: append-only `version` and `scene` JSONB payload. `(projectId, version)` is unique.

Deleting a project cascades to its revisions. The relation `Project.currentRevisionId` identifies which immutable revision is active.

## ProjectScene

`ProjectScene` is the sole domain source of truth and is validated with Zod before a revision is saved:

```ts
{
  schemaVersion: 1,
  units: "mm",
  floors: []
}
```

It contains `FloorScene`, `Point2D`, `Wall`, `Door`, `Window`, `Room`, and `SceneObject`. Every spatial measurement is millimetres: coordinates, wall thickness/height, elevations, door/window sizes, and offsets. Screen pixels are not part of this model.

This lets future modules independently consume the same scene:

```text
ProjectScene → 2D editor
             → 3D renderer
             → estimates / materials / furniture
             → PDF export
             → AI workflows
```

The future 2D editor begins at `src/features/editor/scene-store.ts`; it has only `scene`, `selectedEntityId`, `isDirty`, and basic setters. Future 3D work can add an adapter implementing `SceneRenderer` in `src/domain/scene/contracts.ts`, then install Three.js dependencies when that work starts. AI should remain an independent consumer of a versioned `ProjectScene`, not a dependency of the editor or the core model.

## Revision architecture

Creating a project creates revision 1 with an empty valid scene. Creating a revision appends version `n + 1` and moves `Project.currentRevisionId` to it. `restoreRevision()` does not modify historical data: it reads a past scene and appends a new revision containing that scene.

## HTTP API

| Method               | Endpoint                                          | Purpose                                        |
| -------------------- | ------------------------------------------------- | ---------------------------------------------- |
| GET / POST           | `/api/projects`                                   | list / create projects                         |
| GET / PATCH / DELETE | `/api/projects/:id`                               | read / update metadata / delete project        |
| GET / POST           | `/api/projects/:id/revisions`                     | revision history / append revision             |
| GET                  | `/api/projects/:id/revisions/:revisionId`         | read one revision                              |
| POST                 | `/api/projects/:id/revisions/:revisionId/restore` | append a new revision based on a past revision |

`POST /api/projects/:id/revisions` accepts `{ "scene": ProjectScene }`; omitting `scene` creates a valid empty test revision for the current UI.
