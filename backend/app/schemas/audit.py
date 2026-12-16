from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AuditEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    user_id: UUID | None
    actor_name: str
    action: str
    target_id: UUID
    target_name: str
    changes: dict


class AuditPage(BaseModel):
    entries: list[AuditEntryOut]
    # Pass it as `before` to read the next page. Null on the last one.
    next_before: int | None
