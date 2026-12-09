from datetime import datetime, timezone
from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/health")
def get_health():
    """
    Health check endpoint for BuildIQ Backend.
    Used by the React frontend via Axios to verify connectivity.
    """
    return {
        "status": "healthy",
        "service": "BuildIQ Personalized BIMS Backend",
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "cors_enabled": True,
    }
