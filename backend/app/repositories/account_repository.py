from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.errors import EmailAlreadyUsed
from app.models import Membership, Organization, User
from app.models.types import Role


class AccountRepository:
    """People, and the organisations they belong to.

    The only repository that isn't tied to an organisation: at sign-up and login there
    is none yet. Anything that belongs to an organisation goes in another repository.
    """

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get(self, user_id: UUID) -> User | None:
        return await self.session.get(User, user_id)

    async def get_by_email(self, email: str) -> User | None:
        return (await self.session.exec(select(User).where(User.email == email))).one_or_none()

    async def add(self, user: User) -> None:
        self.session.add(user)
        try:
            await self.session.flush()
        except IntegrityError as error:
            # Two sign-ups at the same time: the unique constraint has the last word.
            raise EmailAlreadyUsed from error

    async def add_organization(self, organization: Organization, user: User, role: Role) -> None:
        self.session.add(organization)
        await self.session.flush()
        self.session.add(Membership(user_id=user.id, organization_id=organization.id, role=role))
        await self.session.flush()

    async def get_membership(self, user_id: UUID, organization_id: UUID) -> Membership | None:
        return await self.session.get(Membership, (user_id, organization_id))

    async def list_organizations(self, user_id: UUID) -> list[tuple[Organization, Role]]:
        statement = (
            select(Organization, Membership.role)
            .join(Membership, Membership.organization_id == Organization.id)
            .where(Membership.user_id == user_id)
            .order_by(Organization.name)
        )
        return [(organization, role) for organization, role in await self.session.exec(statement)]
