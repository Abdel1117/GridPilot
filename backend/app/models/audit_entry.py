from datetime import datetime
from uuid import UUID

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel

from app.models.types import utcnow


class AuditEntry(SQLModel, table=True):
    """Who changed what, and when. Entries are added, never changed.

    The names are copies: the log must stay readable once the person or the site is gone.
    """

    __tablename__ = "audit_log"
    __table_args__ = (sa.Index(None, "organization_id", "id"),)

    # A sequence rather than a UUID: it gives the order of the entries.
    id: int | None = Field(default=None, primary_key=True, sa_type=sa.BigInteger)
    organization_id: UUID = Field(foreign_key="organizations.id", ondelete="CASCADE")
    user_id: UUID | None = Field(default=None, foreign_key="users.id", ondelete="SET NULL")
    actor_name: str = Field(max_length=201)
    # "site.updated"
    action: str = Field(max_length=64)
    target_id: UUID
    target_name: str = Field(max_length=200)
    # {"name": {"from": "Lyon", "to": "Lyon-2"}}
    changes: dict = Field(sa_type=JSONB)
    created_at: datetime = Field(default_factory=utcnow, sa_type=sa.DateTime(timezone=True))
