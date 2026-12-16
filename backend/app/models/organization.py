from datetime import datetime
from uuid import UUID, uuid4

import sqlalchemy as sa
from sqlmodel import Field, SQLModel

from app.models.types import CompanySize, Industry, Role, enum_column, utcnow


class Organization(SQLModel, table=True):
    """The tenant: it owns its sites, its members and its audit log."""

    __tablename__ = "organizations"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str = Field(max_length=200)
    size: CompanySize = Field(sa_type=enum_column(CompanySize))
    industry: Industry | None = Field(default=None, sa_type=enum_column(Industry))
    created_at: datetime = Field(default_factory=utcnow, sa_type=sa.DateTime(timezone=True))


class Membership(SQLModel, table=True):
    """Who belongs to which organisation, and with which role."""

    __tablename__ = "memberships"

    user_id: UUID = Field(foreign_key="users.id", ondelete="CASCADE", primary_key=True)
    organization_id: UUID = Field(
        foreign_key="organizations.id", ondelete="CASCADE", primary_key=True, index=True
    )
    role: Role = Field(sa_type=enum_column(Role))
    created_at: datetime = Field(default_factory=utcnow, sa_type=sa.DateTime(timezone=True))
