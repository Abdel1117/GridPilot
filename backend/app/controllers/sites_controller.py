from uuid import UUID

from fastapi import APIRouter, Depends, status

from app.controllers.dependencies import get_site_service, require_role
from app.core.actor import Actor
from app.models import Site
from app.models.types import Role
from app.schemas.site import SiteCreate, SiteOut, SiteUpdate
from app.services.site_service import SiteService

router = APIRouter(prefix="/organizations/{organization_id}/sites", tags=["sites"])

# Every member reads. Operators change settings. Administrators add and remove sites.
can_manage = require_role(Role.admin)
can_operate = require_role(Role.admin, Role.operator)


@router.get("", response_model=list[SiteOut])
async def list_sites(sites: SiteService = Depends(get_site_service)) -> list[Site]:
    return await sites.list()


@router.post("", response_model=SiteOut, status_code=status.HTTP_201_CREATED)
async def create_site(
    data: SiteCreate,
    actor: Actor = Depends(can_manage),
    sites: SiteService = Depends(get_site_service),
) -> Site:
    return await sites.create(actor, data)


@router.get("/{site_id}", response_model=SiteOut)
async def get_site(site_id: UUID, sites: SiteService = Depends(get_site_service)) -> Site:
    return await sites.get(site_id)


@router.patch("/{site_id}", response_model=SiteOut)
async def update_site(
    site_id: UUID,
    data: SiteUpdate,
    actor: Actor = Depends(can_operate),
    sites: SiteService = Depends(get_site_service),
) -> Site:
    return await sites.update(actor, site_id, data)


@router.delete("/{site_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_site(
    site_id: UUID,
    actor: Actor = Depends(can_manage),
    sites: SiteService = Depends(get_site_service),
) -> None:
    await sites.delete(actor, site_id)
