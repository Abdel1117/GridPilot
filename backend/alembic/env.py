import asyncio
from logging.config import fileConfig

from alembic import context
from sqlalchemy import Connection, String, Text, pool
from sqlalchemy.ext.asyncio import create_async_engine
from sqlmodel import AutoString

# Same database as the app, and every table registered on the metadata.
from app.core.config import settings
from app.models import metadata

if context.config.config_file_name is not None:
    fileConfig(context.config.config_file_name, disable_existing_loggers=False)


def render_item(kind: str, item: object, _: object) -> str | bool:
    """Writes SQLModel strings and enums as plain sa.String: a migration must keep
    working whatever becomes of the code's types."""
    if kind == "type" and isinstance(item, AutoString | String) and not isinstance(item, Text):
        length = item.length if isinstance(item, String) else item.impl.length
        return f"sa.String(length={length})" if length else "sa.String()"
    return False


def run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=metadata, render_item=render_item)
    with context.begin_transaction():
        context.run_migrations()


async def run_online() -> None:
    engine = create_async_engine(settings.DATABASE_URL, poolclass=pool.NullPool)
    async with engine.connect() as connection:
        await connection.run_sync(run_migrations)
    await engine.dispose()


if context.is_offline_mode():
    # `alembic upgrade head --sql`: prints the SQL instead of running it.
    context.configure(
        url=settings.DATABASE_URL,
        target_metadata=metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()
else:
    asyncio.run(run_online())
