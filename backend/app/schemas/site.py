from pydantic import BaseModel, Field

from app.models.types import SpendRange
from app.schemas.fields import Address, Assets, Name


class SiteCreate(BaseModel):
    name: Name
    address: Address | None = None
    assets: Assets = Field(min_length=1)
    annual_spend: SpendRange | None = None
