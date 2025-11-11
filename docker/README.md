Development docker usage

This repository provides two docker-compose files:

- Production (all services): `docker/docker-compose.yml`
  - Builds images and runs all services (databases, cache, object storage, backend and frontend).
  - Intended for staging/production-like runs where the images contain the built artifacts.

- Development (infrastructure only): `docker/docker-compose.dev.yml`
  - Starts only the infrastructure services (mongodb, postgresql, redis, minio).
  - Backend and frontend should be run locally (outside of Docker) during development for fastest feedback.

How to run

1) Start infrastructure for development

```zsh
docker compose -f docker/docker-compose.dev.yml up -d
```

Run the backend and frontend locally (on your host) while the infra services run in Docker. Example local dev commands:

```zsh
# Backend (from repo root)
npm run dev --workspace=backend

# Frontend (from repo root)
npm run dev --workspace=frontend
```

2) Production-like build + run (image artifacts)

```zsh
docker compose -f docker/docker-compose.yml build --no-cache
docker compose -f docker/docker-compose.yml up -d
```

Notes

- The previous `docker/docker-compose.dev.watch.yml` has been removed. If you relied on that behaviour (mounting package dist folders into a container), run package watchers and the infra compose separately instead:

```zsh
# in one terminal: build/watch packages
npm run dev:packages

# in another: start infra
docker compose -f docker/docker-compose.dev.yml up -d
```

- When using the production compose, the frontend is served from an nginx container and expects the backend at the Docker service hostname `backend:3001`.
- The frontend image generates a small runtime `config.js` at container start (`/usr/share/nginx/html/config.js`) containing `window.__APP_CONFIG__` with the keys `REACT_APP_API_URL` and `REACT_APP_WS_URL`.
  - Override these at runtime by passing environment variables to the `frontend` service in `docker-compose.yml` or via `docker run -e REACT_APP_API_URL=...` when running the container.
- If you need to run a single infra service, you can pass the service name to `up` (e.g. `docker compose -f docker/docker-compose.dev.yml up mongodb`).
