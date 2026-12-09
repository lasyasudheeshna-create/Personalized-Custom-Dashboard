from fastapi import APIRouter
from app.schemas.preferences import UserPreferencesSchema
from app.services.preference_service import preference_service

router = APIRouter(prefix="/preferences", tags=["Personalization & Preferences"])


@router.get("", response_model=UserPreferencesSchema)
def get_user_preferences():
    """
    Get saved personalized dashboard preferences (pinned metrics, temperature unit, layout).
    """
    return preference_service.get_preferences()


@router.put("", response_model=UserPreferencesSchema)
def update_user_preferences(prefs: UserPreferencesSchema):
    """
    Update personalized dashboard settings.
    """
    return preference_service.update_preferences(prefs)


@router.post("/reset", response_model=UserPreferencesSchema)
def reset_user_preferences():
    """
    Reset user preferences to system defaults.
    """
    return preference_service.reset_preferences()
