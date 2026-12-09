import copy
import json
from pathlib import Path
from app.schemas.preferences import UserPreferencesSchema

PREFS_STATE_FILE = Path(__file__).resolve().parent.parent / "data" / "preferences.json"


class PreferenceService:
    def __init__(self):
        # Default personalized configuration
        self._default_preferences = UserPreferencesSchema(
            theme="dark",
            tempUnit="C",
            refreshIntervalSeconds=30,
            pinnedMetrics=["energy", "temperature", "occupancy", "air_quality"],
            show2DVisualization=True,
            showQuickControls=True,
            showZoneAlerts=True,
            showReadings=True,
            showGrid=True,
            favoriteZones=["z-scrc-3", "z-scrc-4"],
        )
        self._current_preferences = self._load_preferences()

    def _load_preferences(self) -> UserPreferencesSchema:
        try:
            if PREFS_STATE_FILE.exists():
                data = json.loads(PREFS_STATE_FILE.read_text(encoding="utf-8"))
                return UserPreferencesSchema(**data)
        except Exception:
            pass
        return copy.deepcopy(self._default_preferences)

    def _save_preferences(self) -> None:
        try:
            PREFS_STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
            PREFS_STATE_FILE.write_text(
                self._current_preferences.model_dump_json(indent=2),
                encoding="utf-8",
            )
        except Exception:
            pass

    def get_preferences(self) -> UserPreferencesSchema:
        return self._current_preferences

    def update_preferences(self, new_prefs: UserPreferencesSchema) -> UserPreferencesSchema:
        self._current_preferences = new_prefs
        self._save_preferences()
        return self._current_preferences

    def reset_preferences(self) -> UserPreferencesSchema:
        self._current_preferences = copy.deepcopy(self._default_preferences)
        self._save_preferences()
        return self._current_preferences


preference_service = PreferenceService()
