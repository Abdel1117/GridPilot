from fastapi import APIRouter, Cookie, Depends, Response, status

from app.controllers.dependencies import (
    get_auth_service,
    get_current_user,
    get_registration_service,
)
from app.core.config import settings
from app.core.errors import InvalidToken
from app.core.security import LIFETIMES, TokenType
from app.models import User
from app.schemas.auth import AccessToken, AccountOut, LoginRequest, RegisterRequest
from app.services.auth_service import AuthService, TokenPair
from app.services.registration_service import RegistrationService

router = APIRouter(prefix="/auth", tags=["auth"])

# The refresh token lives in a cookie that JavaScript can't read, sent to these routes only.
COOKIE = {
    "key": "refresh_token",
    "path": "/api/auth",
    "httponly": True,
    "samesite": "strict",
    "secure": settings.COOKIE_SECURE,
}


def open_session(response: Response, tokens: TokenPair) -> AccessToken:
    max_age = int(LIFETIMES[TokenType.refresh].total_seconds())
    response.set_cookie(value=tokens.refresh, max_age=max_age, **COOKIE)
    return AccessToken(
        access_token=tokens.access,
        expires_in=int(LIFETIMES[TokenType.access].total_seconds()),
    )


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterRequest,
    registration: RegistrationService = Depends(get_registration_service),
) -> AccountOut:
    return await registration.register(data)


@router.post("/login")
async def login(
    data: LoginRequest, response: Response, auth: AuthService = Depends(get_auth_service)
) -> AccessToken:
    return open_session(response, await auth.login(data.email, data.password))


@router.post("/refresh")
async def refresh(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    auth: AuthService = Depends(get_auth_service),
) -> AccessToken:
    if refresh_token is None:
        raise InvalidToken
    return open_session(response, await auth.refresh(refresh_token))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    auth: AuthService = Depends(get_auth_service),
) -> None:
    response.delete_cookie(**COOKIE)
    if refresh_token is not None:
        try:
            await auth.logout(refresh_token)
        except InvalidToken:
            pass  # Already expired or revoked: there is no session left to end.


@router.get("/me")
async def me(
    user: User = Depends(get_current_user), auth: AuthService = Depends(get_auth_service)
) -> AccountOut:
    return await auth.describe(user)
