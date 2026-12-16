"""Column types and defaults shared by the tables."""

from datetime import UTC, datetime
from enum import StrEnum

import sqlalchemy as sa


def utcnow() -> datetime:
    return datetime.now(UTC)


def enum_column(enum: type[StrEnum]) -> sa.Enum:
    """Stored as its value in a plain VARCHAR: adding a member needs no migration."""
    return sa.Enum(
        enum, native_enum=False, length=32, values_callable=lambda e: [m.value for m in e]
    )


class Role(StrEnum):
    admin = "admin"
    operator = "operator"
    reader = "reader"


class CompanySize(StrEnum):
    up_to_10 = "1-10"
    up_to_50 = "11-50"
    up_to_250 = "51-250"
    over_250 = "250+"


class Industry(StrEnum):
    offices = "offices"
    retail = "retail"
    industry = "industry"
    logistics = "logistics"
    hospitality = "hospitality"
    public = "public"
    energy = "energy"
    other = "other"


class Asset(StrEnum):
    buildings = "buildings"
    batteries = "batteries"
    ev = "ev"


class SpendRange(StrEnum):
    """Yearly energy spend, in thousands of euros."""

    under_50 = "lt50"
    from_50_to_150 = "50-150"
    from_150_to_500 = "150-500"
    over_500 = "gt500"
