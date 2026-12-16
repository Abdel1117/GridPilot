"""Builds the services for the routes, and says who is calling."""

from collections.abc import Awaitable, Callable
from uuid import UUID

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.actor import Actor
from app.core.errors import InvalidToken, RoleNotAllowed
from app.db.session import get_session
from app.models import User
from app.models.types import Role
from app.repositories.account_repository import AccountRepository
from app.repositories.audit_repository import AuditRepository
from app.repositories.site_repository import SiteRepository
from app.services.audit_service import AuditService
from app.services.auth_service import AuthService
from app.services.registration_service import RegistrationService
from app.services.site_service import SiteService

# auto_error is off so that a missing header gives the same error as a bad token.
bearer = HTTPBearer(auto_error=False)


def get_auth_service(session: AsyncSession = Depends(get_session)) -> AuthService:
    return AuthService(session, AccountRepository(session))


def get_registration_service(session: AsyncSession = Depends(get_session)) -> RegistrationService:
    return RegistrationService(session, AccountRepository(session))


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    auth: AuthService = Depends(get_auth_service),
) -> User:
    if credentials is None:
        raise InvalidToken
    return await auth.authenticate(credentials.credentials)


async def get_member(
    organization_id: UUID,
    user: User = Depends(get_current_user),
    auth: AuthService = Depends(get_auth_service),
) -> Actor:
    """The caller, as a member of the organisation named in the URL."""
    return await auth.act_in(user, organization_id)


def require_role(*roles: Role) -> Callable[[Actor], Awaitable[Actor]]:
    async def dependency(member: Actor = Depends(get_member)) -> Actor:
        if member.role not in roles:
            raise RoleNotAllowed
        return member

    return dependency


# The services below take their organisation from get_member, never straight from the URL:
# a route can't reach an organisation's data without the membership check.


def get_site_service(
    member: Actor = Depends(get_member), session: AsyncSession = Depends(get_session)
) -> SiteService:
    return SiteService(
        session,
        SiteRepository(session, member.organization_id),
        AuditRepository(session, member.organization_id),
    )


def get_audit_service(
    member: Actor = Depends(get_member), session: AsyncSession = Depends(get_session)
) -> AuditService:
    return AuditService(AuditRepository(session, member.organization_id))
