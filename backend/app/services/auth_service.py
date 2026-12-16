from dataclasses import dataclass
from uuid import UUID

from sqlmodel.ext.asyncio.session import AsyncSession

from app.core.actor import Actor
from app.core.errors import InvalidCredentials, InvalidToken, OrganizationNotFound
from app.core.security import TokenType, create_token, read_token, verify_password
from app.models import User
from app.repositories.account_repository import AccountRepository
from app.schemas.auth import AccountOut, OrganizationOut


@dataclass(frozen=True)
class TokenPair:
    access: str
    refresh: str


class AuthService:
    def __init__(self, session: AsyncSession, accounts: AccountRepository) -> None:
        self.session = session
        self.accounts = accounts

    async def login(self, email: str, password: str) -> TokenPair:
        user = await self.accounts.get_by_email(email)
        if not await verify_password(password, user.hashed_password if user else None):
            raise InvalidCredentials
        return self._tokens(user)

    async def refresh(self, refresh_token: str) -> TokenPair:
        return self._tokens(await self.authenticate(refresh_token, TokenType.refresh))

    async def logout(self, refresh_token: str) -> None:
        """Ends every session of this person, so a copied token stops working too."""
        user = await self.authenticate(refresh_token, TokenType.refresh)
        user.token_version += 1
        await self.session.commit()

    async def authenticate(self, token: str, kind: TokenType = TokenType.access) -> User:
        payload = read_token(token, kind)
        user = await self.accounts.get(payload.user_id)
        if user is None or user.token_version != payload.version:
            raise InvalidToken
        return user

    async def act_in(self, user: User, organization_id: UUID) -> Actor:
        """The role comes from the database, not from the token: a change applies at once."""
        membership = await self.accounts.get_membership(user.id, organization_id)
        if membership is None:
            raise OrganizationNotFound
        return Actor(organization_id, user.id, user.full_name, membership.role)

    async def describe(self, user: User) -> AccountOut:
        return AccountOut(
            **user.model_dump(include={"id", "email", "first_name", "last_name"}),
            organizations=[
                OrganizationOut(id=organization.id, name=organization.name, role=role)
                for organization, role in await self.accounts.list_organizations(user.id)
            ],
        )

    @staticmethod
    def _tokens(user: User) -> TokenPair:
        return TokenPair(
            create_token(user.id, user.token_version, TokenType.access),
            create_token(user.id, user.token_version, TokenType.refresh),
        )
