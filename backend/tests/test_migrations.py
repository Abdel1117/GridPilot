import asyncio

from alembic import command
from alembic.config import Config

from app.core.config import BACKEND_DIR


async def test_the_migrations_match_the_models(database) -> None:
    """Fails when a model changed and nobody wrote the migration."""
    await asyncio.to_thread(command.check, Config(BACKEND_DIR / "alembic.ini"))
