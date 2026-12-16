"""Passwords and session tokens."""

import asyncio
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from enum import StrEnum
from uuid import UUID

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from app.core.config import settings
from app.core.errors import InvalidToken

# OWASP's recommended minimum for argon2id. The library's defaults take 64 MB for each
# login, which makes it easy to exhaust the server's memory.
_hasher = PasswordHasher(time_cost=2, memory_cost=19 * 1024, parallelism=1)
_UNKNOWN_ACCOUNT_HASH = _hasher.hash("no account has this password")

ALGORITHM = "HS256"


async def hash_password(password: str) -> str:
    # Slow on purpose, so it runs in a thread: other requests keep going.
    return await asyncio.to_thread(_hasher.hash, password)


async def verify_password(password: str, hashed_password: str | None) -> bool:
    """Takes as long when there is no account (None), so timing doesn't reveal which
    emails are registered."""

    def check() -> bool:
        try:
            return _hasher.verify(hashed_password or _UNKNOWN_ACCOUNT_HASH, password)
        except (VerificationError, InvalidHashError):
            return False

    return await asyncio.to_thread(check) and hashed_password is not None


class TokenType(StrEnum):
    access = "access"
    refresh = "refresh"


LIFETIMES = {
    TokenType.access: timedelta(minutes=settings.ACCESS_TOKEN_MINUTES),
    TokenType.refresh: timedelta(days=settings.REFRESH_TOKEN_DAYS),
}


@dataclass(frozen=True)
class TokenPayload:
    user_id: UUID
    version: int


def create_token(user_id: UUID, version: int, kind: TokenType) -> str:
    now = datetime.now(UTC)
    payload = {
        "sub": str(user_id),
        "ver": version,
        "type": kind.value,
        "iat": now,
        "exp": now + LIFETIMES[kind],
    }
    return jwt.encode(payload, settings.JWT_SECRET, ALGORITHM)


def read_token(token: str, kind: TokenType) -> TokenPayload:
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            [ALGORITHM],
            options={"require": ["sub", "ver", "type", "exp"]},
        )
        if payload["type"] != kind:
            raise InvalidToken
        return TokenPayload(UUID(payload["sub"]), int(payload["ver"]))
    except (jwt.InvalidTokenError, ValueError) as error:
        raise InvalidToken from error
