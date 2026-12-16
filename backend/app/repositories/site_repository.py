from uuid import UUID

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.models import Site


class SiteRepository:
    def __init__(self, session: AsyncSession, organization_id: UUID) -> None:
        self.session = session
        self.organization_id = organization_id

    async def list(self) -> list[Site]:
        statement = select(Site).where(Site.organization_id == self.organization_id)
        return list(await self.session.exec(statement.order_by(Site.name, Site.id)))

    async def get(self, site_id: UUID, *, to_change: bool = False) -> Site | None:
        """`to_change` locks the row until the commit: of two changes at the same time, the
        second sees the result of the first, and the audit log stays exact."""
        statement = select(Site).where(
            Site.organization_id == self.organization_id, Site.id == site_id
        )
        if to_change:
            statement = statement.with_for_update()
        return (await self.session.exec(statement)).one_or_none()

    async def add(self, site: Site) -> None:
        site.organization_id = self.organization_id
        self.session.add(site)
        await self.session.flush()

    async def delete(self, site: Site) -> None:
        await self.session.delete(site)
