# Apartment Projects — architecture foundation

A foundation for an apartment-renovation planning product. It implements project CRUD, immutable scene revisions, JSON/JSONL import, a validated 3D apartment renderer, and deterministic quantities. AI, a 2D editor, pricing, materials catalogues, PDF generation, collaboration, and workers remain outside this milestone.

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
src/features/three/               JSON/JSONL import, geometry compiler and Three renderer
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
  project: { id: "project-id", name: "Apartment" },
  floors: []
}
```

The first 3D milestone represents a floor as a vertex graph: `vertices` hold `{ id, x, y }`, and every wall stores `from` and `to` vertex IDs rather than duplicate coordinates. Floors also hold `elevationMm`, `ceilingHeightMm`, and walls with positive `thicknessMm` and `heightMm`. Zod rejects missing vertex references and zero-length walls. Every spatial value is millimetres; screen pixels are never part of the model.

This lets future modules independently consume the same scene:

```text
ProjectScene → 2D editor
             → 3D renderer
             → estimates / materials / furniture
             → PDF export
             → AI workflows
```

The future 2D editor begins at `src/features/editor/scene-store.ts`; it has only `scene`, `selectedEntityId`, `isDirty`, and basic setters. AI remains an independent consumer of a versioned `ProjectScene`, not a dependency of the editor or the core model.

## 3D apartment and quantities

Open `/3d-demo` and import a `.json` file or the first non-empty line from a `.jsonl` file. Use **Open complex renovation demo** or **Open corrected photo-plan** for included schema-v3 fixtures. A plan may use signed local coordinates; provenance and confidence fields from a reconstruction are accepted at import and deliberately excluded from the calculation model. The project route `/projects/:projectId/3d` renders the current revision.

The renderer pipeline is deliberately one-way:

```text
ProjectScene JSON → Zod validation → normalizer → compileScene()
→ CompiledScene → React Three Fiber renderer → selected domain entity
```

Schema v3 adds typed walls, doors/windows, room floor polygons and boundary edges, columns, beams and a slab. Wall geometry is split into rectangular segments above/below/beside openings—there is no CSG or solid wall behind an opening. The viewer can show or hide floors, ceilings, walls, doors, windows, columns, beams and labels. Each selectable entity exposes its domain dimensions; room selection provides finish quantities.

`src/features/three/geometry/compileWall.ts` contains the geometry math. It makes render descriptors from a vertex lookup map, its centre, length, height, thickness and quaternion; JSX only renders those descriptors. Coordinates are converted once at this boundary:

```text
Project plan: X horizontal, Y vertical
Three world:  X world X, Y height, Z depth
project.x → world.x
project.y → -world.z
1000 mm → 1 world unit
```

The demo supports bounded overview rotate/pan/zoom, bounds-based Fit View, a pointer-lock walk mode using W/A/S/D, hover/click inspection and a development debug grid. Walk mode intentionally has no collision detection.

Quantities are pure domain calculations in `src/domain/quantities/calculateProjectMetrics.ts`, independent of React and Three. They calculate room floor/ceiling/wall finishes, baseboard less door widths, physical doors/windows, structural-wall volumes less opening volumes, columns, beams and slabs. The supplied complex fixture has an integration test that compares the results with its independent `demoExpectedMetrics`; production code strips and never reads that field.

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
