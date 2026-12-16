from dataclasses import dataclass
from uuid import UUID

from app.models.types import Role


@dataclass(frozen=True)
class Actor:
    """Who is acting, in which organisation. Nothing here comes from HTTP, so the
    worker can build one too."""

    organization_id: UUID
    user_id: UUID | None
    name: str
    role: Role
