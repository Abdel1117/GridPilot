"""The tests run on a real PostgreSQL, in a database of their own.

Every test works inside a transaction that is rolled back at the end: services really
commit, and the next test still starts from an empty database.
"""

import asyncio
import os
from collections.abc import AsyncGenerator, Awaitable, Callable

import asyncpg
import pytest
from sqlalchemy.engine import make_url

TEST_DATABASE_URL = make_url(
    os.environ.get(
        "TEST_DATABASE_URL",
        "postgresql+asyncpg://gridpilot:gridpilot@localhost:5433/gridpilot_test",
    )
)
# The database is dropped and created again: never point this at a real one.
assert TEST_DATABASE_URL.database.endswith("_test"), "The name of the test database ends in _test."

# Before the app is imported, since it reads its settings at that moment. These win over .env.
os.environ["DATABASE_URL"] = TEST_DATABASE_URL.render_as_string(hide_password=False)
os.environ["JWT_SECRET"] = "a-secret-used-by-the-tests-and-nowhere-else"
os.environ["COOKIE_SECURE"] = "true"

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from httpx import ASGITransport, AsyncClient  # noqa: E402
from sqlalchemy.ext.asyncio import AsyncConnection  # noqa: E402
from sqlmodel.ext.asyncio.session import AsyncSession  # noqa: E402

from app.core.config import BACKEND_DIR  # noqa: E402
from app.db.session import engine, get_session  # noqa: E402
from app.main import app  # noqa: E402

PASSWORD = "correct horse 1"


@pytest.fixture(scope="session")
async def database() -> AsyncGenerator[None]:
    server = await asyncpg.connect(
        user=TEST_DATABASE_URL.username,
        password=TEST_DATABASE_URL.password,
        host=TEST_DATABASE_URL.host,
        port=TEST_DATABASE_URL.port,
        database="postgres",
    )
    name = TEST_DATABASE_URL.database
    await server.execute(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)')
    await server.execute(f'CREATE DATABASE "{name}"')
    await server.close()
    # In a thread: Alembic starts an event loop of its own.
    await asyncio.to_thread(command.upgrade, Config(BACKEND_DIR / "alembic.ini"), "head")
    yield
    await engine.dispose()


@pytest.fixture
async def connection(database: None) -> AsyncGenerator[AsyncConnection]:
    async with engine.connect() as connection:
        transaction = await connection.begin()
        yield connection
        await transaction.rollback()


def open_session(connection: AsyncConnection) -> AsyncSession:
    return AsyncSession(
        connection, expire_on_commit=False, join_transaction_mode="create_savepoint"
    )


@pytest.fixture
async def session(connection: AsyncConnection) -> AsyncGenerator[AsyncSession]:
    """To look at what was stored, or to prepare data no route can create."""
    async with open_session(connection) as session:
        yield session


@pytest.fixture
async def client(connection: AsyncConnection) -> AsyncGenerator[AsyncClient]:
    async def one_session_per_request() -> AsyncGenerator[AsyncSession]:
        async with open_session(connection) as session:
            yield session

    app.dependency_overrides[get_session] = one_session_per_request
    # https, or the client would not send the Secure cookie back.
    transport = ASGITransport(app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="https://test") as client:
        yield client
    app.dependency_overrides.clear()


def registration(email: str = "marie@example.com", **changes: dict) -> dict:
    """What the sign-up form sends. `changes` updates one part: account={"first_name": "Léa"}."""
    data = {
        "account": {
            "first_name": "Marie",
            "last_name": "Dupont",
            "email": email,
            "password": PASSWORD,
        },
        "organization": {"name": "Acme", "size": "51-250", "industry": "retail"},
        "site": {
            "name": "Lyon",
            "address": "12 rue de la République",
            "assets": ["buildings", "ev"],
            "annual_spend": "50-150",
        },
        "accept_terms": True,
    }
    for part, values in changes.items():
        data[part] = {**data[part], **values} if isinstance(values, dict) else values
    return data


SignIn = Callable[..., Awaitable[dict]]


@pytest.fixture
def sign_in(client: AsyncClient) -> SignIn:
    """Creates an account and logs in. Returns its headers and its organisation id."""

    async def _sign_in(email: str = "marie@example.com", **changes: dict) -> dict:
        account = await client.post("/api/auth/register", json=registration(email, **changes))
        assert account.status_code == 201, account.text
        login = await client.post("/api/auth/login", json={"email": email, "password": PASSWORD})
        return {
            "user_id": account.json()["id"],
            "organization_id": account.json()["organizations"][0]["id"],
            "headers": {"Authorization": f"Bearer {login.json()['access_token']}"},
        }

    return _sign_in
