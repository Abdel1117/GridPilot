import pytest
from sqlmodel import func, select

from app.models import AuditEntry, Membership, Organization, Site, User
from app.repositories.account_repository import AccountRepository
from app.repositories.audit_repository import AuditRepository
from tests.conftest import PASSWORD, registration

URL = "/api/auth/register"


async def count(session, model) -> int:
    return (await session.exec(select(func.count()).select_from(model))).one()


async def test_creates_everything_at_once(client, session) -> None:
    response = await client.post(URL, json=registration())

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "marie@example.com"
    assert [(o["name"], o["role"]) for o in body["organizations"]] == [("Acme", "admin")]
    assert "password" not in response.text

    user = (await session.exec(select(User))).one()
    assert user.hashed_password.startswith("$argon2id$")
    assert user.terms_accepted_at is not None
    site = (await session.exec(select(Site))).one()
    assert (site.name, site.assets, site.annual_spend) == ("Lyon", ["buildings", "ev"], "50-150")
    assert str(site.organization_id) == body["organizations"][0]["id"]

    log = (await session.exec(select(AuditEntry).order_by(AuditEntry.id))).all()
    assert [(e.actor_name, e.action, e.target_name) for e in log] == [
        ("Marie Dupont", "organization.created", "Acme"),
        ("Marie Dupont", "site.created", "Lyon"),
    ]


async def test_optional_fields_can_be_left_out(client) -> None:
    data = registration()
    del data["account"]["last_name"], data["organization"]["industry"]
    del data["site"]["address"], data["site"]["annual_spend"]
    assert (await client.post(URL, json=data)).status_code == 201


async def test_stores_nothing_when_the_last_step_fails(client, session, monkeypatch) -> None:
    """Rule 2: one commit, so a crash on the audit entry undoes the account too."""

    def crash(*args, **kwargs):
        raise RuntimeError("the server crashes here")

    monkeypatch.setattr(AuditRepository, "record", crash)
    assert (await client.post(URL, json=registration())).status_code == 500
    for model in (User, Organization, Membership, Site, AuditEntry):
        assert await count(session, model) == 0


async def test_refuses_an_email_already_used_whatever_the_case(client, session) -> None:
    await client.post(URL, json=registration("marie@example.com"))
    response = await client.post(URL, json=registration("Marie@Example.COM"))
    assert response.status_code == 409
    assert response.json()["code"] == "email_already_used"
    assert await count(session, User) == 1


async def test_two_signups_at_the_same_time(client, session, monkeypatch) -> None:
    """Both pass the check before either is stored: the database decides."""
    await client.post(URL, json=registration())

    async def not_seen_yet(self, email):
        return None

    monkeypatch.setattr(AccountRepository, "get_by_email", not_seen_yet)
    response = await client.post(URL, json=registration(organization={"name": "Other"}))
    assert (response.status_code, response.json()["code"]) == (409, "email_already_used")
    assert await count(session, Organization) == 1


@pytest.mark.parametrize(
    ("changes", "field"),
    [
        ({"account": {"first_name": "   "}}, "account.first_name"),
        ({"account": {"first_name": "Ma\u0000rie"}}, "account.first_name"),
        ({"account": {"email": "marie@"}}, "account.email"),
        ({"account": {"password": "short1"}}, "account.password"),
        ({"account": {"password": "no digit here"}}, "account.password"),
        ({"account": {"password": "1" * 129}}, "account.password"),
        ({"organization": {"name": ""}}, "organization.name"),
        ({"organization": {"size": "12"}}, "organization.size"),
        ({"site": {"assets": []}}, "site.assets"),
        ({"site": {"assets": ["reactor"]}}, "site.assets.0"),
        ({"site": {"name": "x" * 201}}, "site.name"),
        ({"accept_terms": False}, "accept_terms"),
    ],
)
async def test_names_the_invalid_field(client, changes, field) -> None:
    response = await client.post(URL, json=registration(**changes))
    assert response.status_code == 422
    assert response.json()["code"] == "invalid_request"
    assert [f["field"] for f in response.json()["fields"]] == [field]


async def test_an_error_never_repeats_the_password(client) -> None:
    response = await client.post(URL, json=registration(account={"email": "wrong"}))
    assert response.status_code == 422
    assert PASSWORD not in response.text


async def test_the_role_is_not_up_to_the_caller(client) -> None:
    response = await client.post(URL, json=registration(organization={"role": "reader"}))
    assert response.json()["organizations"][0]["role"] == "admin"
