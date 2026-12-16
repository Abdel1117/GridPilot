from sqlmodel import SQLModel

metadata = SQLModel.metadata
# Named constraints, so that a later migration can change or drop them.
# Set before the tables are declared, which is why they are imported below.
metadata.naming_convention = {
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "fk": "fk_%(table_name)s_%(column_0_N_name)s",
    "pk": "pk_%(table_name)s",
}

from app.models.audit_entry import AuditEntry  # noqa: E402
from app.models.organization import Membership, Organization  # noqa: E402
from app.models.site import Site  # noqa: E402
from app.models.user import User  # noqa: E402

__all__ = ["AuditEntry", "Membership", "Organization", "Site", "User", "metadata"]
