from typing import Any


def changes_between(before: dict[str, Any], after: dict[str, Any]) -> dict[str, dict[str, Any]]:
    """What differs, for the audit log: {"name": {"from": "Lyon", "to": "Lyon-2"}}.

    Pass {} as `before` for a creation, and as `after` for a deletion.
    """
    return {
        key: {"from": before.get(key), "to": after.get(key)}
        for key in {**before, **after}
        if before.get(key) != after.get(key)
    }
