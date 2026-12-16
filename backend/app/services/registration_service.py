from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.actor import Actor
from app.core.errors import EmailAlreadyUsed
from app.core.security import hash_password
from app.models import Organization, Site, User
from app.models.types import Role, utcnow
from app.repositories.account_repository import AccountRepository
from app.repositories.audit_repository import AuditRepository
from app.repositories.site_repository import SiteRepository
from app.schemas.auth import AccountOut, OrganizationOut, RegisterRequest
from app.services.changes import changes_between


class RegistrationService:
    def __init__(self, session: AsyncSession, accounts: AccountRepository) -> None:
        self.session = session
        self.accounts = accounts

    async def register(self, data: RegisterRequest) -> AccountOut:
        """Creates the account, its organisation and the first site, all or nothing.

        Whoever creates the organisation is its administrator: without one, nobody could
        manage it.
        """
        if await self.accounts.get_by_email(data.account.email):
            raise EmailAlreadyUsed

        user = User(
            **data.account.model_dump(exclude={"password"}),
            hashed_password=await hash_password(data.account.password),
            terms_accepted_at=utcnow(),
        )
        organization = Organization(**data.organization.model_dump())
        site = Site(**data.site.model_dump())

        await self.accounts.add(user)
        await self.accounts.add_organization(organization, user, Role.admin)
        await SiteRepository(self.session, organization.id).add(site)

        actor = Actor(organization.id, user.id, user.full_name, Role.admin)
        audit = AuditRepository(self.session, organization.id)
        audit.record(
            actor,
            "organization.created",
            organization.id,
            organization.name,
            changes_between({}, data.organization.model_dump(mode="json")),
        )
        audit.record(
            actor,
            "site.created",
            site.id,
            site.name,
            changes_between({}, data.site.model_dump(mode="json")),
        )
        await self.session.commit()

        return AccountOut(
            **user.model_dump(include={"id", "email", "first_name", "last_name"}),
            organizations=[
                OrganizationOut(id=organization.id, name=organization.name, role=Role.admin)
            ],
        )
