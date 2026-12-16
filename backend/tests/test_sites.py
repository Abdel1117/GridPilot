from uuid import UUID, uuid4

import pytest

from app.models import Membership
from app.models.types import Role
from app.repositories.audit_repository import AuditRepository

SITE = {"name": "Nantes", "assets": ["batteries"]}


def sites_of(account: dict) -> str:
    return f"/api/organizations/{account['organization_id']}/sites"


def log_of(account: dict) -> str:
    return f"/api/organizations/{account['organization_id']}/audit-log"


@pytest.fixture
async def marie(sign_in) -> dict:
    return await sign_in("marie@example.com")


@pytest.fixture
async def paul(sign_in) -> dict:
    """Administrator of another organisation."""
    return await sign_in(
        "paul@example.com",
        account={"first_name": "Paul"},
        organization={"name": "Globex"},
        site={"name": "Lille"},
    )


async def join(session, person: dict, organization: dict, role: Role) -> dict:
    """Adds a person to someone else's organisation. There is no route for it yet."""
    session.add(
        Membership(
            user_id=UUID(person["user_id"]),
            organization_id=UUID(organization["organization_id"]),
            role=role,
        )
    )
    await session.commit()
    return {**person, "organization_id": organization["organization_id"]}


async def test_create_read_update_delete(client, marie) -> None:
    url, headers = sites_of(marie), marie["headers"]

    created = await client.post(url, json=SITE, headers=headers)
    assert created.status_code == 201
    site = f"{url}/{created.json()['id']}"
    assert created.json()["address"] is None

    names = [s["name"] for s in (await client.get(url, headers=headers)).json()]
    assert names == ["Lyon", "Nantes"]

    updated = await client.patch(
        site, json={"name": "Nantes-2", "address": "Quai de la Fosse"}, headers=headers
    )
    assert updated.status_code == 200
    assert updated.json()["assets"] == ["batteries"]
    assert (await client.get(site, headers=headers)).json() == updated.json()

    assert (await client.delete(site, headers=headers)).status_code == 204
    gone = await client.get(site, headers=headers)
    assert (gone.status_code, gone.json()["code"]) == (404, "site_not_found")


async def test_each_change_is_in_the_log_with_its_values(client, marie) -> None:
    url, headers = sites_of(marie), marie["headers"]
    site = f"{url}/{(await client.post(url, json=SITE, headers=headers)).json()['id']}"
    await client.patch(site, json={"name": "Nantes-2"}, headers=headers)
    await client.patch(site, json={"name": "Nantes-2"}, headers=headers)  # changes nothing
    await client.delete(site, headers=headers)

    log = (await client.get(log_of(marie), headers=headers)).json()["entries"]
    assert [(e["action"], e["target_name"]) for e in log[:3]] == [
        ("site.deleted", "Nantes-2"),
        ("site.updated", "Nantes-2"),
        ("site.created", "Nantes"),
    ]
    assert log[1]["changes"] == {"name": {"from": "Nantes", "to": "Nantes-2"}}
    assert log[0]["changes"]["name"] == {"from": "Nantes-2", "to": None}
    assert {e["actor_name"] for e in log} == {"Marie Dupont"}


@pytest.mark.parametrize("method", ["POST", "PATCH", "DELETE"])
async def test_no_change_without_its_audit_entry(client, marie, monkeypatch, method) -> None:
    """Rule 2, for each way of changing a site."""
    url, headers = sites_of(marie), marie["headers"]
    before = (await client.get(url, headers=headers)).json()
    target = url if method == "POST" else f"{url}/{before[0]['id']}"

    def crash(*args, **kwargs):
        raise RuntimeError("the server crashes here")

    monkeypatch.setattr(AuditRepository, "record", crash)
    body = None if method == "DELETE" else SITE
    response = await client.request(method, target, json=body, headers=headers)
    assert response.status_code == 500
    assert (await client.get(url, headers=headers)).json() == before


async def test_an_organisation_never_sees_another_one(client, marie, paul) -> None:
    """Rule 3."""
    lille = (await client.get(sites_of(paul), headers=paul["headers"])).json()[0]
    headers = marie["headers"]

    # Through Paul's organisation: it doesn't exist for Marie.
    for method, url in [
        ("GET", sites_of(paul)),
        ("POST", sites_of(paul)),
        ("GET", f"{sites_of(paul)}/{lille['id']}"),
        ("PATCH", f"{sites_of(paul)}/{lille['id']}"),
        ("DELETE", f"{sites_of(paul)}/{lille['id']}"),
        ("GET", log_of(paul)),
    ]:
        body = SITE if method in {"POST", "PATCH"} else None
        response = await client.request(method, url, json=body, headers=headers)
        assert (response.status_code, response.json()["code"]) == (404, "organization_not_found")

    # Through her own organisation, with the id of Paul's site.
    for method in ("GET", "PATCH", "DELETE"):
        url = f"{sites_of(marie)}/{lille['id']}"
        body = SITE if method == "PATCH" else None
        response = await client.request(method, url, json=body, headers=headers)
        assert (response.status_code, response.json()["code"]) == (404, "site_not_found")

    assert [s["name"] for s in (await client.get(sites_of(marie), headers=headers)).json()] == [
        "Lyon"
    ]
    assert (await client.get(sites_of(paul), headers=paul["headers"])).json() == [lille]


async def test_an_unknown_organisation_looks_like_someone_elses(client, marie) -> None:
    response = await client.get(f"/api/organizations/{uuid4()}/sites", headers=marie["headers"])
    assert (response.status_code, response.json()["code"]) == (404, "organization_not_found")


@pytest.mark.parametrize(
    ("role", "create", "update", "delete", "log"),
    [
        (Role.admin, 201, 200, 204, 200),
        (Role.operator, 403, 200, 403, 403),
        (Role.reader, 403, 403, 403, 403),
    ],
)
async def test_what_each_role_may_do(
    client, session, marie, paul, role, create, update, delete, log
) -> None:
    member = await join(session, paul, marie, role)
    url, headers = sites_of(member), member["headers"]

    sites = await client.get(url, headers=headers)
    assert sites.status_code == 200
    site = f"{url}/{sites.json()[0]['id']}"
    assert (await client.get(site, headers=headers)).status_code == 200
    assert (await client.post(url, json=SITE, headers=headers)).status_code == create
    assert (await client.patch(site, json={"name": "X"}, headers=headers)).status_code == update
    assert (await client.delete(site, headers=headers)).status_code == delete
    assert (await client.get(log_of(member), headers=headers)).status_code == log


async def test_one_account_several_organisations(client, session, marie, paul) -> None:
    await join(session, paul, marie, Role.reader)
    me = await client.get("/api/auth/me", headers=paul["headers"])
    assert [(o["name"], o["role"]) for o in me.json()["organizations"]] == [
        ("Acme", "reader"),
        ("Globex", "admin"),
    ]


async def test_requires_a_login(client, marie) -> None:
    for url in (sites_of(marie), log_of(marie)):
        assert (await client.get(url)).status_code == 401


@pytest.mark.parametrize(
    ("body", "status"),
    [
        ({"address": None, "annual_spend": None}, 200),
        ({}, 200),
        ({"name": None}, 422),
        ({"assets": None}, 422),
        ({"assets": []}, 422),
        ({"name": " "}, 422),
    ],
)
async def test_what_can_be_emptied(client, marie, body, status) -> None:
    url, headers = sites_of(marie), marie["headers"]
    lyon = (await client.get(url, headers=headers)).json()[0]
    response = await client.patch(f"{url}/{lyon['id']}", json=body, headers=headers)
    assert response.status_code == status
    if status == 200:
        assert response.json() == {**lyon, **body}


async def test_the_log_is_read_page_by_page(client, marie) -> None:
    headers = marie["headers"]
    for number in range(3):
        await client.post(sites_of(marie), json={**SITE, "name": f"Site {number}"}, headers=headers)
    everything = (await client.get(log_of(marie), headers=headers)).json()
    assert len(everything["entries"]) == 5
    assert everything["next_before"] is None

    read, params = [], {"limit": 2}
    while True:
        page = (await client.get(log_of(marie), params=params, headers=headers)).json()
        read += page["entries"]
        if page["next_before"] is None:
            break
        params["before"] = page["next_before"]
    assert read == everything["entries"]
