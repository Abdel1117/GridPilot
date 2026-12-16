from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.types import CompanySize, Industry, Role
from app.schemas.fields import Email, Name, NewPassword, PersonName
from app.schemas.site import SiteCreate


class AccountCreate(BaseModel):
    first_name: PersonName
    last_name: PersonName | None = None
    email: Email
    password: NewPassword


class OrganizationCreate(BaseModel):
    name: Name
    size: CompanySize
    industry: Industry | None = None


class RegisterRequest(BaseModel):
    """The four steps of the sign-up form, sent at once."""

    account: AccountCreate
    organization: OrganizationCreate
    site: SiteCreate
    accept_terms: Literal[True]


class LoginRequest(BaseModel):
    email: Email
    password: str = Field(max_length=128)


class AccessToken(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    # Seconds.
    expires_in: int


class OrganizationOut(BaseModel):
    id: UUID
    name: str
    role: Role


class AccountOut(BaseModel):
    id: UUID
    email: str
    first_name: str
    last_name: str | None
    organizations: list[OrganizationOut]
