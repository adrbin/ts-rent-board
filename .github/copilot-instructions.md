## Quick orientation for AI coding agents

This repo is a TypeScript monorepo for an apartment rent board app. Key pieces:

- Workspaces: `apps/*` (frontend, backend) and `packages/*` (shared, database).
- Frontend: React + Vite in `apps/frontend` (port 3000 dev). Entry: `src/main.tsx`.
- Backend: Express + TypeScript in `apps/backend` (port 3001 dev). Entry: `src/index.ts` and `src/app.ts`.
- Database layer: `packages/database` contains adapters for MongoDB and PostgreSQL; feature-flagged at runtime.

Follow these constraints when making edits or generating code:

1. Respect the monorepo workspace layout. Do not move shared types out of `packages/shared` or database adapters out of `packages/database`.

2. Development scripts and important commands (root and workspace-aware):
   - Start both apps: `npm run dev` (uses workspaces)
   - Start backend only: `npm run dev --workspace=backend` or `npm run dev:backend`
   - Start frontend only: `npm run dev --workspace=frontend` or `npm run dev:frontend`
   - Dockerized local stack: `npm run docker:up` / `npm run docker:down`

3. Database selection: The backend supports MongoDB (default) and PostgreSQL. Use the `FEATURE_DB` env or `DATABASE_TYPE` to switch. See `docker/docker-compose.yml` for service names and example URLs.

4. Important files and patterns to reference when changing behavior:
   - Backend routes and controllers: `apps/backend/src/routes` and `apps/backend/src/controllers` (follow existing controller -> service -> repository flow).
   - Services: `apps/backend/src/services/*` contain business logic; prefer extending services rather than adding logic directly in controllers.
   - Database adapters: `packages/database/src/repositories/mongodb` and `packages/database/src/repositories/postgresql`. Use the existing adapter factory if available.
   - Shared DTOs and types: `packages/shared` — update carefully to avoid breaking consumers.
   - Auth and security: see `apps/backend/src/middleware/auth.ts`, `apps/backend/src/utils/jwt.ts`, and `apps/backend/src/utils/password.ts` for token/password handling.

5. Testing and CI expectations:
   - Backend tests use Jest (`apps/backend`), frontend tests use Vitest (`apps/frontend`). Run with `npm run test --workspaces` for all tests.
   - When adding code, include a unit test in the same workspace. For backend: `apps/backend/__tests__` already contains examples.

6. Docker specifics:
   - `docker/docker-compose.yml` defines services and default envs. Container names: `rent-board-mongodb`, `rent-board-postgresql`, `rent-board-redis`, `rent-board-minio`, `rent-board-backend`, `rent-board-frontend`.
   - Backend container mounts `../apps/backend:/app` and `../packages:/app/packages`: prefer code compatible with both dev (mounted) and built images.

7. Coding conventions and patterns observed:
   - Controllers delegate to services; services call database repositories.
   - Error handling uses expressive errors and middleware (`apps/backend/src/middleware/validation.ts`). Follow existing error shapes.
   - Logging: `apps/backend/src/utils/logger.ts` uses Winston — reuse instead of console.log.

8. When editing files:
   - Update TypeScript types and run a quick type-check (root uses TypeScript 5). Keep changes localized to a workspace when possible.
   - If you modify public/shared types, update both `packages/shared` and all consumers; run tests.

Examples (where to change for common tasks):
- Add a new route: create `apps/backend/src/routes/new.route.ts`, add controller in `apps/backend/src/controllers/new.controller.ts`, and service in `apps/backend/src/services/new.service.ts`.
- Add a DB migration-style change: update adapter in `packages/database/src/repositories/*`, then update any service that uses the changed API.

If you need clarification about runtime secrets, use the `.env` pattern described in `README.md` and `docker/docker-compose.yml`. Do not hardcode secrets in commits.

If this file should merge with an existing `.github/copilot-instructions.md`, keep the repo-specific bullets above and preserve any historical policies.

Ask for feedback if any sections are unclear or if you want more concrete examples (tests, small refactors, or CI hooks).
