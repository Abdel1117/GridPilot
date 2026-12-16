# GridPilot

Energy management for multi-site companies: read the meters, forecast consumption, shift the load to cheaper and lower-carbon hours.

| Folder | What it is | Docs |
|---|---|---|
| `frontend/` | Landing page and sign-up, FR / EN. Next.js 16, React 19, TypeScript | [frontend/README.md](frontend/README.md) |
| `backend/` | API: accounts, organisations, sites, audit log. FastAPI, PostgreSQL | [backend/README.md](backend/README.md) |
| `nginx/` | The only way in: sends `/api` to the backend and the rest to the frontend, limits the requests per visitor | comments in [nginx.conf](nginx/nginx.conf) |

Each folder has its own dependencies and its own commands.

## Getting started

```bash
cp backend/.env.example backend/.env   # then fill in JWT_SECRET, the file says how
docker compose up -d --build           # everything, behind nginx: http://localhost
```

If another project holds port 80: `HTTP_PORT=8088 docker compose up -d`.

This runs the built frontend, which doesn't follow your changes. To work on it:

```bash
docker compose up -d backend           # PostgreSQL and the API only
cd frontend
npm install
npm run dev                            # http://localhost:3000
```

## Branches

- `dev`: work in progress, every change goes there first.
- `main`: baseline.
