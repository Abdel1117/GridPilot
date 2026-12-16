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
