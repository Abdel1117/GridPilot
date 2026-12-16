from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.types import Asset, SpendRange
from app.schemas.fields import Address, Assets, Name


class SiteCreate(BaseModel):
    name: Name
    address: Address | None = None
    assets: Assets = Field(min_length=1)
    annual_spend: SpendRange | None = None


class SiteUpdate(BaseModel):
    """Only what is sent changes. `null` empties an optional field; a name can't be emptied."""

    name: Name = Field(default=None)
    address: Address | None = None
    assets: Assets = Field(default=None, min_length=1)
    annual_spend: SpendRange | None = None


class SiteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    address: str | None
    assets: list[Asset]
    annual_spend: SpendRange | None
    created_at: datetime
