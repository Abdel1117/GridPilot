from datetime import timedelta
from uuid import UUID

import jwt
import pytest

from app.core import security
from app.core.security import TokenType, create_token
from tests.conftest import PASSWORD, registration

LOGIN = "/api/auth/login"
REFRESH = "/api/auth/refresh"
LOGOUT = "/api/auth/logout"
ME = "/api/auth/me"


def bearer(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


async def test_login_then_me(client, sign_in) -> None:
    account = await sign_in()
    response = await client.get(ME, headers=account["headers"])
    assert response.status_code == 200
    assert response.json()["first_name"] == "Marie"
    assert response.json()["organizations"][0]["id"] == account["organization_id"]


async def test_the_refresh_token_is_out_of_reach_of_javascript(client) -> None:
    await client.post("/api/auth/register", json=registration())
    response = await client.post(LOGIN, json={"email": "MARIE@example.com", "password": PASSWORD})
    assert response.status_code == 200
    assert set(response.json()) == {"access_token", "token_type", "expires_in"}
    cookie = response.headers["set-cookie"].lower()
    for attribute in ("httponly", "secure", "samesite=strict", "path=/api/auth"):
        assert attribute in cookie


async def test_same_answer_for_a_wrong_password_and_an_unknown_email(client, sign_in) -> None:
    await sign_in()
    wrong = await client.post(LOGIN, json={"email": "marie@example.com", "password": "wrong 1"})
    unknown = await client.post(LOGIN, json={"email": "nobody@example.com", "password": PASSWORD})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


async def test_refresh_opens_a_new_access_token(client, sign_in) -> None:
    await sign_in()
    response = await client.post(REFRESH)
    assert response.status_code == 200
    me = await client.get(ME, headers=bearer(response.json()["access_token"]))
    assert me.status_code == 200


async def test_refresh_without_a_session(client) -> None:
    response = await client.post(REFRESH)
    assert (response.status_code, response.json()["code"]) == (401, "invalid_token")


async def test_logout_ends_every_session(client, sign_in) -> None:
    account = await sign_in()
    copied = client.cookies["refresh_token"]

    assert (await client.post(LOGOUT)).status_code == 204
    assert "refresh_token" not in client.cookies
    assert (await client.get(ME, headers=account["headers"])).status_code == 401
    client.cookies.set("refresh_token", copied)
    assert (await client.post(REFRESH)).status_code == 401


async def test_logout_without_a_session_is_fine(client) -> None:
    assert (await client.post(LOGOUT)).status_code == 204


async def test_refuses_bad_tokens(client, sign_in, monkeypatch) -> None:
    account = await sign_in()
    user_id = UUID(account["user_id"])
    claims = jwt.decode(
        account["headers"]["Authorization"].split()[1], options={"verify_signature": False}
    )
    refresh_token = create_token(user_id, 0, TokenType.refresh)
    forged = jwt.encode(claims, "another secret, long enough to be accepted", "HS256")
    unsigned = jwt.encode(claims, None, "none")
    monkeypatch.setitem(security.LIFETIMES, TokenType.access, timedelta(seconds=-1))
    expired = create_token(user_id, 0, TokenType.access)

    for token in (refresh_token, forged, unsigned, expired, "nonsense"):
        response = await client.get(ME, headers=bearer(token))
        assert (response.status_code, response.json()["code"]) == (401, "invalid_token")


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Basic bWFyaWU6eA=="}])
async def test_me_requires_a_token(client, headers) -> None:
    response = await client.get(ME, headers=headers)
    assert response.status_code == 401
    assert response.headers["www-authenticate"] == "Bearer"
