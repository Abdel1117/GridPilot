from app.repositories.audit_repository import AuditRepository
from app.schemas.audit import AuditEntryOut, AuditPage


class AuditService:
    def __init__(self, audit: AuditRepository) -> None:
        self.audit = audit

    async def page(self, limit: int, before: int | None) -> AuditPage:
        # One more than asked, to know whether another page follows.
        entries = await self.audit.list(limit + 1, before)
        page = [AuditEntryOut.model_validate(entry) for entry in entries[:limit]]
        return AuditPage(entries=page, next_before=page[-1].id if len(entries) > limit else None)
