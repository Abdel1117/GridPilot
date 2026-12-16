from fastapi import APIRouter, Depends, Query

from app.controllers.dependencies import get_audit_service, require_role
from app.models.types import Role
from app.schemas.audit import AuditPage
from app.services.audit_service import AuditService

router = APIRouter(prefix="/organizations/{organization_id}/audit-log", tags=["audit"])


@router.get("", dependencies=[Depends(require_role(Role.admin))])
async def read_audit_log(
    limit: int = Query(default=50, ge=1, le=200),
    before: int | None = Query(default=None, ge=1, le=2**63 - 1),
    audit: AuditService = Depends(get_audit_service),
) -> AuditPage:
    """Latest entries first."""
    return await audit.page(limit, before)
