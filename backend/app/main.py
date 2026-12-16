from fastapi import FastAPI

from app.controllers import api_router
from app.controllers.error_handlers import register_error_handlers
from app.core.config import settings

app = FastAPI(
    title="GridPilot API",
    docs_url="/api/docs" if settings.API_DOCS else None,
    redoc_url=None,
    openapi_url="/api/openapi.json" if settings.API_DOCS else None,
)
register_error_handlers(app)
app.include_router(api_router)
