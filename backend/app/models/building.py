"""
Domain Models for Smart Building Intelligence
"""
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Any


@dataclass
class ApplianceModel:
    id: str
    name: str
    type: str
    status: bool = True
    power_w: Optional[int] = None


@dataclass
class ZoneModel:
    id: str
    name: str
    code: str
    type: str
    floor_id: str
    temperature_c: float
    humidity_pct: float
    co2_ppm: int
    occupancy: int
    x: float
    y: float
    w: float
    h: float
    devices: Dict[str, bool] = field(default_factory=lambda: {"hvac": True, "lighting": True, "ventilation": False})
    appliances: List[Dict[str, Any]] = field(default_factory=list)
    layout_image: Optional[str] = None


@dataclass
class FloorModel:
    id: str
    name: str
    level: int
    width: float
    height: float
    zones: List[ZoneModel] = field(default_factory=list)
