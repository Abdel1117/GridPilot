"""Builds the services for the routes, and says who is calling."""

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.errors import InvalidToken
from app.db.session import get_session
from app.models import User
from app.repositories.account_repository import AccountRepository
from app.services.auth_service import AuthService
from app.services.registration_service import RegistrationService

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
