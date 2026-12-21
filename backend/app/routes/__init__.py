from fastapi import APIRouter
from .health import router as health_router
from .building import router as building_router
from .preferences import router as preferences_router
from .labview import router as labview_router

api_router = APIRouter(prefix="/api")
api_router.include_router(health_router)
api_router.include_router(building_router)
api_router.include_router(preferences_router)
api_router.include_router(labview_router)

__all__ = ["api_router"]
