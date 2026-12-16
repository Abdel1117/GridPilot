"""The only place that turns an error into an HTTP response."""

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.errors import AppError, Conflict, NotAllowed, NotAuthenticated, NotFound

STATUS_BY_ERROR: dict[type[AppError], int] = {
    NotFound: status.HTTP_404_NOT_FOUND,
    Conflict: status.HTTP_409_CONFLICT,
    NotAuthenticated: status.HTTP_401_UNAUTHORIZED,
    NotAllowed: status.HTTP_403_FORBIDDEN,
}


async def handle_app_error(request: Request, error: AppError) -> JSONResponse:
    code = next(
        (code for kind, code in STATUS_BY_ERROR.items() if isinstance(error, kind)),
        status.HTTP_400_BAD_REQUEST,
    )
    headers = {"WWW-Authenticate": "Bearer"} if code == status.HTTP_401_UNAUTHORIZED else None
    return JSONResponse({"code": error.code, "message": str(error)}, code, headers)


async def handle_invalid_request(request: Request, error: RequestValidationError) -> JSONResponse:
    """Names the invalid fields. FastAPI's default also repeats their values, passwords included."""
    fields = [
        {
            # ("body", "account", "email") → "account.email"
            "field": ".".join(str(part) for part in item["loc"][1:]),
            "message": item["msg"],
        }
        for item in error.errors()
    ]
    return JSONResponse(
        {"code": "invalid_request", "message": "Some fields are invalid.", "fields": fields},
        status.HTTP_422_UNPROCESSABLE_CONTENT,
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, handle_app_error)
    app.add_exception_handler(RequestValidationError, handle_invalid_request)
