"""What can go wrong in the business rules, with no mention of HTTP.

Services raise these. The worker and the meter collector catch them as they are;
for the API, controllers/error_handlers.py turns them into responses.

`code` is stable and meant for programs: the frontend translates it. The message is
for logs and for developers.
"""


class AppError(Exception):
    code: str = "error"
    message: str = "Something went wrong."

    def __init__(self, message: str | None = None) -> None:
        super().__init__(message or self.message)


class NotFound(AppError):
    """It doesn't exist, or the caller may not know that it does."""


class Conflict(AppError):
    """The request clashes with what is already stored."""


class NotAuthenticated(AppError):
    """We don't know who is asking."""


class NotAllowed(AppError):
    """We know who is asking, and their role doesn't allow it."""


class EmailAlreadyUsed(Conflict):
    code = "email_already_used"
    message = "An account already uses this email address."


class InvalidCredentials(NotAuthenticated):
    """Says the same thing for an unknown email and for a wrong password."""

    code = "invalid_credentials"
    message = "Wrong email address or password."


class InvalidToken(NotAuthenticated):
    code = "invalid_token"
    message = "The session is missing, invalid or expired."


class RoleNotAllowed(NotAllowed):
    code = "role_not_allowed"
    message = "Your role in this organisation doesn't allow this action."


class OrganizationNotFound(NotFound):
    """Also raised for an organisation the caller doesn't belong to."""

    code = "organization_not_found"
    message = "This organisation doesn't exist."


class SiteNotFound(NotFound):
    code = "site_not_found"
    message = "This site doesn't exist."
