from datetime import datetime
from uuid import UUID, uuid4

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY
from sqlmodel import Field, SQLModel

from app.models.types import Asset, SpendRange, enum_column, utcnow


class Site(SQLModel, table=True):
    """A building, a depot or a facility whose energy GridPilot follows."""

    __tablename__ = "sites"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    organization_id: UUID = Field(foreign_key="organizations.id", ondelete="CASCADE", index=True)
    name: str = Field(max_length=200)
    address: str | None = Field(default=None, max_length=300)
    assets: list[Asset] = Field(sa_type=ARRAY(enum_column(Asset)))
    annual_spend: SpendRange | None = Field(default=None, sa_type=enum_column(SpendRange))
    created_at: datetime = Field(default_factory=utcnow, sa_type=sa.DateTime(timezone=True))
