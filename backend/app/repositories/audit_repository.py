from uuid import UUID

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.actor import Actor
from app.models import AuditEntry


class AuditRepository:
    """Adds and reads. Nothing here changes or removes an entry."""

    def __init__(self, session: AsyncSession, organization_id: UUID) -> None:
        self.session = session
        self.organization_id = organization_id

    def record(
        self, actor: Actor, action: str, target_id: UUID, target_name: str, changes: dict
    ) -> None:
        self.session.add(
            AuditEntry(
                organization_id=self.organization_id,
                user_id=actor.user_id,
                actor_name=actor.name,
                action=action,
                target_id=target_id,
                target_name=target_name,
                changes=changes,
            )
        )

    async def list(self, limit: int, before: int | None = None) -> list[AuditEntry]:
        """Latest first. `before` is the id of the last entry already read."""
        statement = select(AuditEntry).where(AuditEntry.organization_id == self.organization_id)
        if before is not None:
            statement = statement.where(AuditEntry.id < before)
        return list(await self.session.exec(statement.order_by(AuditEntry.id.desc()).limit(limit)))
