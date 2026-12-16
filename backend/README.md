# GridPilot — backend

FastAPI, PostgreSQL, SQLModel and Alembic, on Python 3.13. Dependencies are locked with [uv](https://docs.astral.sh/uv/).

## Getting started

```bash
cd backend
cp .env.example .env        # then fill in JWT_SECRET, the file says how
cd ..
docker compose up backend   # PostgreSQL on 5433, API on http://localhost:8000
```

The interactive docs are at http://localhost:8000/api/docs. Migrations run when the container starts.

To run the API outside Docker, keep only the database there:

```bash
docker compose up -d db
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

## Architecture

Controller → Service → Repository or Client. No `domain` layer.

```
app/
  controllers/    HTTP only: routes, who may call them, errors → status codes
  services/       business rules, transactions, audit
  repositories/   SQL, filtered by organisation
  models/         tables
  schemas/        what the API receives and returns
  core/           settings, errors, passwords and tokens
  db/             engine and session
alembic/          migrations
tests/
```

Three more arrive when they are needed: `clients/` (meters, chargers, energy prices), `forecasting/` (calculations) and `worker.py` (forecasts and background jobs, in a process of its own).

### The four rules

`tests/test_architecture.py` checks them: breaking one fails the tests.

**1. No HTTP in a service.** The worker and the collector call the same services without any HTTP request. A service raises a business error (`SiteNotFound`, based on `core/errors.py`), and `controllers/error_handlers.py` is the only place that turns it into a 404.

**2. Only services commit.** Repositories prepare, the service saves everything at once at the end. An action and its audit entry are stored together or not at all. It is Spring's `@Transactional` on the service method.

```python
async def rename(self, actor, site_id, name):
    site = await self.get(site_id)
    site.name = name                            # prepared
    self.audit.record(actor, "site.updated", …)  # prepared
    await self.session.commit()                 # both, or neither
```

**3. Every repository requires the organisation, in its constructor.** `SiteRepository(session, organization_id)`: no default value, no method that reads another organisation. A forgotten filter would show one customer's data to another. The one exception is `AccountRepository`: at sign-up and login there is no organisation yet.

**4. Calculations are pure functions.** Forecasts and optimisation take values and return values, with no database and no network. They are tested without mocks.

### SOLID, where it pays

An interface needs several implementations: clients will have some (Modbus, OCPP, MQTT, energy prices). A repository only has its SQL version, so it has no interface.

## Who may do what

A person can belong to several organisations, with one role in each. The role is read from the database at every request, so a change applies at once.

| | Administrator | Operator | Reader |
|---|---|---|---|
| Read the sites | ✓ | ✓ | ✓ |
| Change a site | ✓ | ✓ | |
| Add or delete a site | ✓ | | |
| Read the audit log | ✓ | | |

Someone who isn't a member gets a 404, as if the organisation didn't exist. Whoever signs up is the administrator of the organisation they create.

The access token lasts 15 minutes and travels in the `Authorization` header. The refresh token lasts 7 days, in a cookie JavaScript can't read. Logging out ends every session of the account.

## Tests

```bash
docker compose up -d db     # the tests use a real PostgreSQL
cd backend
uv run pytest
uv run ruff check . && uv run ruff format --check .
```

They create their own database, `gridpilot_test`, through the real migrations, and never touch `gridpilot`.

## Migrations

```bash
uv run alembic revision --autogenerate -m "what changes"
uv run alembic upgrade head
```

Read the generated file before running it.

## Before production

- Confirm email addresses: today, anyone can sign up with someone else's.
- Password reset, and invitations to an organisation. Both need to send emails.
- HTTPS, with the domain name. Then remove `COOKIE_SECURE=false` and `API_DOCS=true` from the settings.

nginx limits login and sign-up to 10 a minute per visitor, with a burst of 10. The API has no limit of its own: in production, only nginx may reach it.
