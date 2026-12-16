from datetime import datetime
from uuid import UUID, uuid4

import sqlalchemy as sa
from sqlmodel import Field, SQLModel

from app.models.types import utcnow


class User(SQLModel, table=True):
    """A person. What they may do depends on the organisation: see Membership."""

    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    # Always lower case: schemas/auth.py takes care of it.
    email: str = Field(unique=True, max_length=254)
    first_name: str = Field(max_length=100)
    last_name: str | None = Field(default=None, max_length=100)
    hashed_password: str
    # Incremented at logout: every token carrying an older version is refused.
    token_version: int = Field(default=0, sa_column_kwargs={"server_default": "0"})
    terms_accepted_at: datetime = Field(sa_type=sa.DateTime(timezone=True))
    created_at: datetime = Field(default_factory=utcnow, sa_type=sa.DateTime(timezone=True))

    @property
    def full_name(self) -> str:
        return " ".join(filter(None, [self.first_name, self.last_name]))
