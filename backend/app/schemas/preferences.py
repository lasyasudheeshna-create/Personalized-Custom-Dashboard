from typing import List, Optional
from pydantic import BaseModel, Field


class UserPreferencesSchema(BaseModel):
    theme: str = Field("dark", description="'dark' or 'light'")
    tempUnit: str = Field("C", description="'C' or 'F'")
    refreshIntervalSeconds: int = Field(30, description="Auto telemetry refresh rate in seconds")
    pinnedMetrics: List[str] = Field(
        default=["energy", "temperature", "occupancy", "air_quality"],
        description="Keys of metric cards to display"
    )
    show2DVisualization: bool = Field(True, description="Show 2D SVG Building canvas")
    showQuickControls: bool = Field(True, description="Show favorite zones quick panel")
    showZoneAlerts: bool = Field(True, description="Show zone warnings/alerts")
    showReadings: bool = Field(True, description="Show room environmental sensor readings overlay")
    showGrid: bool = Field(True, description="Show 2D blueprint grid overlay")
    favoriteZones: List[str] = Field(
        default=["z-201", "z-204"],
        description="List of favorite zone IDs pinned by user"
    )
