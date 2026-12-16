from uuid import UUID

from sqlmodel.ext.asyncio.session import AsyncSession

from app.models import Site


class SiteRepository:
    def __init__(self, session: AsyncSession, organization_id: UUID) -> None:
        self.session = session
        self.organization_id = organization_id

    async def add(self, site: Site) -> None:
        site.organization_id = self.organization_id
        self.session.add(site)
        await self.session.flush()
