from uuid import UUID

from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.actor import Actor
from app.core.errors import SiteNotFound
from app.models import Site
from app.repositories.audit_repository import AuditRepository
from app.repositories.site_repository import SiteRepository
from app.schemas.site import SiteCreate, SiteUpdate
from app.services.changes import changes_between


class SiteService:
    def __init__(
        self, session: AsyncSession, sites: SiteRepository, audit: AuditRepository
    ) -> None:
        self.session = session
        self.sites = sites
        self.audit = audit

    async def list(self) -> list[Site]:
        return await self.sites.list()

    async def get(self, site_id: UUID) -> Site:
        return self._found(await self.sites.get(site_id))

    async def create(self, actor: Actor, data: SiteCreate) -> Site:
        site = Site(**data.model_dump())
        await self.sites.add(site)
        self._record(actor, "site.created", site, {}, data.model_dump(mode="json"))
        await self.session.commit()
        return site

    async def update(self, actor: Actor, site_id: UUID, data: SiteUpdate) -> Site:
        site = self._found(await self.sites.get(site_id, to_change=True))
        before = self._describe(site)
        site.sqlmodel_update(data.model_dump(exclude_unset=True))
        after = self._describe(site)
        if before != after:
            self._record(actor, "site.updated", site, before, after)
        await self.session.commit()
        return site

    async def delete(self, actor: Actor, site_id: UUID) -> None:
        site = self._found(await self.sites.get(site_id, to_change=True))
        self._record(actor, "site.deleted", site, self._describe(site), {})
        await self.sites.delete(site)
        await self.session.commit()

    @staticmethod
    def _found(site: Site | None) -> Site:
        if site is None:
            raise SiteNotFound
        return site

    @staticmethod
    def _describe(site: Site) -> dict:
        return site.model_dump(mode="json", include=set(SiteCreate.model_fields))

    def _record(self, actor: Actor, action: str, site: Site, before: dict, after: dict) -> None:
        self.audit.record(actor, action, site.id, site.name, changes_between(before, after))
