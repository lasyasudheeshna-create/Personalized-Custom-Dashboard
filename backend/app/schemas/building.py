from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class HardwareBindingSchema(BaseModel):
    id: str = Field(..., description="Feturtles hardware device id (e.g. '6a7c09385a4f7f2d0fe70d26')")
    ud_id: str = Field(..., description="Feturtles controller ud_id (e.g. '6a7c09385a4f7f2d0fe70d20')")
    switch_no: int = Field(..., description="Hardware switch number (e.g. 2)")


class HardwareExecuteRequest(HardwareBindingSchema):
    state: bool = Field(..., description="Target hardware switch state: True (ON) or False (OFF)")


class ApplianceSchema(BaseModel):
    id: str
    name: str  # e.g., "Light", "AC", "fans"
    type: str  # "ac", "light", "fan", "display", "plug"
    status: bool = Field(True, description="True for ON, False for OFF")
    power_w: Optional[int] = Field(None, description="Wattage power consumption")
    in_room: bool = Field(True, description="True if placed inside room 2D map, False if outside in dock")
    x: Optional[float] = Field(None, description="X coordinate inside room 2D map")
    y: Optional[float] = Field(None, description="Y coordinate inside room 2D map")
    hardware: Optional[HardwareBindingSchema] = Field(
        None,
        description="Optional external Feturtles actuator mapping (id, ud_id, switch_no)",
    )


class AppliancePlacementRequest(BaseModel):
    in_room: bool = Field(..., description="Whether appliance is placed inside the 2D room map")
    status: Optional[bool] = Field(None, description="Power status ON/OFF (auto ON when placed)")
    x: Optional[float] = Field(None, description="X position within 2D room map")
    y: Optional[float] = Field(None, description="Y position within 2D room map")


class AppliancePlacementResponse(BaseModel):
    success: bool
    zone_id: str
    appliance_id: str
    in_room: bool
    status: bool
    x: Optional[float] = None
    y: Optional[float] = None
    message: str
    hardware_sync: Optional[Dict[str, Any]] = None


class ToggleApplianceResponse(BaseModel):
    success: bool
    zone_id: str
    appliance_id: str
    appliance_name: str
    new_status: bool
    message: str
    hardware_sync: Optional[Dict[str, Any]] = None


class BatchApplianceRequest(BaseModel):
    state: bool = Field(..., description="Target state for all appliances: True (ON) or False (OFF)")


class IoTDeviceSchema(BaseModel):
    id: str
    name: str
    type: str  # 'hvac', 'lighting', 'temperature', 'co2', 'occupancy', 'plug'
    zone_id: str
    floor_id: str
    status: str = Field("active", description="'active' or 'inactive'")
    x: float = Field(..., description="X coordinate on 2D floor canvas")
    y: float = Field(..., description="Y coordinate on 2D floor canvas")
    reading: Optional[str] = Field(None, description="Current telemetry reading e.g. '21.5°C' or 'ON'")


class CreateDeviceRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)
    type: str = Field(..., description="'hvac', 'lighting', 'temperature', 'co2', 'occupancy', 'plug', 'fan'")
    zone_id: str
    floor_id: Optional[str] = Field("floor-1", description="Floor ID default 'floor-1'")
    status: str = Field("active", description="'active' or 'inactive'")
    x: Optional[float] = None
    y: Optional[float] = None
    hardware: Optional[HardwareBindingSchema] = None


class CreateRoomRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=60)
    floor_id: str = Field("floor-1", description="Floor ID default 'floor-1'")


class DeviceSummarySchema(BaseModel):
    total_devices: int
    active_devices: int
    inactive_devices: int


class ZoneDeviceState(BaseModel):
    hvac: bool = Field(True, description="HVAC/AC state")
    lighting: bool = Field(True, description="Lighting state")
    ventilation: bool = Field(False, description="Purifier/Ventilation state")


class ZoneSchema(BaseModel):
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
    devices: ZoneDeviceState
    appliances: List[ApplianceSchema] = Field(default_factory=list)
    layout_image: Optional[str] = None
    layout_format: Optional[str] = None


class FloorSchema(BaseModel):
    id: str
    name: str
    level: int
    width: float = 800.0
    height: float = 480.0
    total_zones: int
    zones: Optional[List[ZoneSchema]] = None
    devices: Optional[List[IoTDeviceSchema]] = None


class BuildingSummarySchema(BaseModel):
    building_name: str
    status: str
    total_power_kw: float
    avg_temp_c: float
    total_occupants: int
    avg_co2_ppm: int
    active_devices_count: int
    total_floors: int
    device_summary: Optional[DeviceSummarySchema] = None


class DeviceControlRequest(BaseModel):
    device_type: str = Field(..., description="Device type: 'hvac', 'lighting', or 'ventilation'")
    state: bool = Field(..., description="Target state: True (ON) or False (OFF)")


class DeviceControlResponse(BaseModel):
    success: bool
    zone_id: str
    device_type: str
    new_state: bool
    message: str
