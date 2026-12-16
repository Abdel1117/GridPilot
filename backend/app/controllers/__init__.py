from fastapi import APIRouter

from app.controllers import health_controller

# Same prefix as on the public site, where Next.js forwards /api to this service.
api_router = APIRouter(prefix="/api")
api_router.include_router(health_controller.router)
