# GridPilot

Energy management for multi-site companies: read the meters, forecast consumption, shift the load to cheaper and lower-carbon hours.

| Folder | What it is | Docs |
|---|---|---|
| `frontend/` | Landing page and sign-up, FR / EN. Next.js 16, React 19, TypeScript | [frontend/README.md](frontend/README.md) |
| `backend/` | API: accounts, organisations, sites, audit log. FastAPI, PostgreSQL | [backend/README.md](backend/README.md) |

Each folder has its own dependencies and its own commands.

## Getting started

```bash
cp backend/.env.example backend/.env   # then fill in JWT_SECRET, the file says how
docker compose up -d                   # PostgreSQL and the API, on http://localhost:8000

cd frontend
npm install
npm run dev                            # http://localhost:3000
```

## Branches

- `dev`: work in progress, every change goes there first.
- `main`: baseline.
