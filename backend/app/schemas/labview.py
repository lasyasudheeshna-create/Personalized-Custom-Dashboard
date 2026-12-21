from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class LabVIEWControlRequest(BaseModel):
    light: Optional[bool] = None
    light1: Optional[bool] = None
    light2: Optional[bool] = None
    fan: Optional[bool] = None
    ac: Optional[bool] = None
    all: Optional[bool] = None
    category: Optional[str] = None
    state: Optional[bool] = None


class DemoRoomLayoutRequest(BaseModel):
    layout_preset: str = "2d"


class DemoRoomLayoutRenameRequest(BaseModel):
    name: str


class DemoRoomPlacementRequest(BaseModel):
    in_room: Optional[bool] = None
    x: Optional[float] = None
    y: Optional[float] = None
    status: Optional[bool] = None


class DemoRoomToggleRequest(BaseModel):
    status: Optional[bool] = None


class DemoRoomAddDeviceRequest(BaseModel):
    type: str
    name: Optional[str] = None
    power_w: Optional[int] = None
    x: Optional[float] = None
    y: Optional[float] = None


class DemoRoomLayoutItem(BaseModel):
    id: str
    name: str
    is_custom: bool = False
    image_url: Optional[str] = None


class LabVIEWStatusResponse(BaseModel):
    room_id: str = "z-demo-room"
    room_name: str = "Demo Room"
    code: str = "DEMO-01"
    layout_preset: str = "2d"
    active_layout_id: str = "default"
    active_layout_name: str = "Demo Room"
    active_layout_image: Optional[str] = None
    layouts: List[DemoRoomLayoutItem] = []
    light: bool = True
    light2: bool = False
    fan: bool = False
    ac: bool = False
    light_power_w: int = 100
    fan_power_w: int = 0
    ac_power_w: int = 0
    total_power_w: int = 100
    active_count: int = 1
    temperature_c: float = 24.0
    humidity_pct: int = 62
    co2_ppm: int = 612
    energy_kwh: float = 12.5
    water_l: int = 245
    appliances: List[Dict[str, Any]] = []
    hardware_sync: Optional[Any] = None
