"""Field types shared by the schemas."""

from typing import Annotated

from pydantic import AfterValidator, EmailStr, StringConstraints

from app.models.types import Asset


def _printable(value: str) -> str:
    # PostgreSQL refuses the null character, and no name needs a line break.
    if not value.isprintable():
        raise ValueError("Control characters are not allowed.")
    return value


def _has_digit(value: str) -> str:
    if not any(char.isdigit() for char in value):
        raise ValueError("The password needs at least one digit.")
    return value


def _unique(values: list[Asset]) -> list[Asset]:
    return list(dict.fromkeys(values))


def _text(max_length: int):
    return (
        StringConstraints(strip_whitespace=True, min_length=1, max_length=max_length),
        AfterValidator(_printable),
    )


PersonName = Annotated[str, *_text(100)]
Name = Annotated[str, *_text(200)]
Address = Annotated[str, *_text(300)]
Email = Annotated[EmailStr, AfterValidator(str.lower)]
# Never stripped: a space is a valid character in a password.
NewPassword = Annotated[
    str, StringConstraints(min_length=8, max_length=128), AfterValidator(_has_digit)
]
Assets = Annotated[list[Asset], AfterValidator(_unique)]
