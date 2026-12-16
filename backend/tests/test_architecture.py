"""The four rules of backend/README.md, checked on the code itself."""

import ast
from collections.abc import Iterator
from pathlib import Path

import pytest

APP = Path(__file__).resolve().parents[1] / "app"

# folder → modules it must not import
FORBIDDEN_IMPORTS = {
    "services": ("fastapi", "starlette", "app.controllers"),
    "repositories": ("fastapi", "starlette", "app.controllers", "app.services"),
    "clients": ("fastapi", "starlette", "app.controllers", "app.services", "app.repositories"),
    # Pure calculations: no HTTP, no database, no network. The folder comes with the forecasts.
    "forecasting": (
        *("fastapi", "starlette", "sqlalchemy", "sqlmodel", "httpx"),
        *("app.controllers", "app.services", "app.repositories", "app.clients", "app.db"),
    ),
}
SQL = {"select", "insert", "update", "delete", "text"}

# Sign-up and login happen before we know the organisation.
WITHOUT_ORGANIZATION = {"AccountRepository"}


def sources(folder: str = "") -> Iterator[tuple[str, ast.Module]]:
    for path in sorted((APP / folder).rglob("*.py")):
        yield path.relative_to(APP).as_posix(), ast.parse(path.read_text(encoding="utf-8"))


def imports(tree: ast.Module) -> Iterator[str]:
    """Every import, as "module" and "module.name"."""
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            yield from (alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module:
            yield node.module
            yield from (f"{node.module}.{alias.name}" for alias in node.names)


@pytest.mark.parametrize("folder", FORBIDDEN_IMPORTS)
def test_rules_1_and_4_layers_do_not_reach_upwards(folder: str) -> None:
    found = [
        f"{file} imports {name}"
        for file, tree in sources(folder)
        for name in imports(tree)
        if any(
            name == banned or name.startswith(banned + ".") for banned in FORBIDDEN_IMPORTS[folder]
        )
    ]
    assert not found


def test_rule_2_only_services_commit() -> None:
    found = [
        f"{file}:{node.lineno} calls {node.func.attr}()"
        for file, tree in sources()
        if not file.startswith("services/")
        for node in ast.walk(tree)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Attribute)
        and node.func.attr in {"commit", "rollback"}
    ]
    assert not found


def test_rule_3_every_repository_requires_an_organization() -> None:
    found = []
    for file, tree in sources("repositories"):
        for node in ast.walk(tree):
            if not isinstance(node, ast.ClassDef) or node.name in WITHOUT_ORGANIZATION:
                continue
            init = next(
                (n for n in node.body if isinstance(n, ast.FunctionDef) and n.name == "__init__"),
                None,
            )
            names = [arg.arg for arg in init.args.args] if init else []
            # A default would make it optional: the filter could be forgotten again.
            if "organization_id" not in names or (init and init.args.defaults):
                found.append(f"{file}: {node.name}")
    assert not found


def test_sql_stays_in_repositories() -> None:
    found = [
        f"{file} imports {name}"
        for file, tree in sources()
        if not file.startswith("repositories/")
        for name in imports(tree)
        if name.split(".")[0] in {"sqlalchemy", "sqlmodel"} and name.split(".")[-1] in SQL
    ]
    assert not found
