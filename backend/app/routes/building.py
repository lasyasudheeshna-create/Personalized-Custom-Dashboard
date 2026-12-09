import re
import math
import xml.etree.ElementTree as ET
from typing import List, Optional
from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
from app.schemas.building import (
    FloorSchema,
    BuildingSummarySchema,
    DeviceControlRequest,
    DeviceControlResponse,
    IoTDeviceSchema,
    CreateDeviceRequest,
    DeviceSummarySchema,
    ToggleApplianceResponse,
    BatchApplianceRequest,
    AppliancePlacementRequest,
    AppliancePlacementResponse,
    HardwareBindingSchema,
    HardwareExecuteRequest,
    ApplianceSchema,
    CreateRoomRequest,
    ZoneSchema,
)
from app.services.building_service import building_service
from app.services.feturtles_service import feturtles_service

router = APIRouter(prefix="/building", tags=["Smart Building"])

MAX_ROOM_LAYOUT_BYTES = 10 * 1024 * 1024
ROOM_LAYOUT_MEDIA_TYPES = {
    "png": "image/png",
    "jpg": "image/jpeg",
    "webp": "image/webp",
    "svg": "image/svg+xml",
}
SVG_PATH_DATA = re.compile(r"[MmLlHhVvCcSsQqTtAaZz0-9eE+.,\-\s]+")
SVG_COLOR = re.compile(r"rgb\(\d{1,3},\d{1,3},\d{1,3}\)")
SVG_LENGTH = re.compile(r"\d+(?:\.\d+)?")
SVG_VIEWBOX_NUMBER = re.compile(r"-?\d+(?:\.\d+)?")
SVG_DESCRIPTION = re.compile(r"Created with imagetracer\.js version \d+(?:\.\d+){1,2}")


def _is_safe_generated_svg(content: bytes) -> bool:
    if b"<!DOCTYPE" in content.upper() or b"<!ENTITY" in content.upper():
        return False
    try:
        root = ET.fromstring(content)
    except (ET.ParseError, LookupError, ValueError):
        return False

    svg_namespace = "{http://www.w3.org/2000/svg}"
    if root.tag != f"{svg_namespace}svg":
        return False

    root_attributes = {"width", "height", "viewBox", "version", "desc"}
    path_attributes = {"fill", "stroke", "stroke-width", "opacity", "d"}
    if any(child.tag != f"{svg_namespace}path" or list(child) for child in root):
        return False
    if len(root) > 50000:
        return False

    for element in (root, *list(root)):
        if element is root:
            allowed_attributes = root_attributes
        else:
            allowed_attributes = path_attributes
            if not element.attrib.get("d") or not SVG_PATH_DATA.fullmatch(element.attrib["d"]):
                return False

        if set(element.attrib) - allowed_attributes:
            return False
        for attribute, value in element.attrib.items():
            if attribute in {"fill", "stroke"} and value != "none":
                if not SVG_COLOR.fullmatch(value):
                    return False
                channels = [int(channel) for channel in re.findall(r"\d+", value)]
                if any(channel > 255 for channel in channels):
                    return False
            elif attribute == "stroke-width":
                if not SVG_LENGTH.fullmatch(value) or float(value) > 10:
                    return False
            elif attribute == "opacity":
                if not SVG_LENGTH.fullmatch(value) or float(value) > 1:
                    return False
            elif attribute in {"width", "height"}:
                if not SVG_LENGTH.fullmatch(value):
                    return False
            elif attribute == "viewBox":
                values = value.replace(",", " ").split()
                if len(values) != 4 or any(not SVG_VIEWBOX_NUMBER.fullmatch(part) for part in values):
                    return False
                if not all(math.isfinite(float(part)) for part in values) or float(values[2]) <= 0 or float(values[3]) <= 0:
                    return False
            elif attribute == "version" and value != "1.1":
                return False
            elif attribute == "desc" and not SVG_DESCRIPTION.fullmatch(value):
                return False
    return True


@router.post("/reset-placement")
def reset_all_to_available(zone_id: Optional[str] = Query(None, description="Optional room/zone filter")):
    """
    Reset appliances in a specific room (or all rooms if omitted) back to Available Devices.
    """
    building_service.reset_all_to_available(zone_id=zone_id)
    return {
        "success": True,
        "zone_id": zone_id,
        "hardware_handled": True,
        "message": f"Devices reset to Available Devices{' for ' + zone_id if zone_id else ''}",
    }


@router.get("/summary", response_model=BuildingSummarySchema)
def get_building_summary():
    """
    Get aggregated building telemetry: total power, avg temperature, occupancy, IAQ, device stats.
    """
    return building_service.get_summary()


@router.get("/devices/summary", response_model=DeviceSummarySchema)
def get_device_summary():
    """
    Get IoT device & appliance summary counts: total, active, and inactive devices.
    """
    return building_service.get_device_summary()


@router.get("/devices", response_model=List[IoTDeviceSchema])
def list_devices(floor_id: Optional[str] = Query(None, description="Optional floor filter")):
    """
    List IoT devices across the building or filtered by floor.
    """
    return building_service.get_devices(floor_id)


@router.post("/devices", response_model=IoTDeviceSchema, status_code=201)
def add_device(request: CreateDeviceRequest):
    """
    Add a new IoT device to the building's 2D floor plan.
    """
    return building_service.add_device(request)


@router.patch("/devices/{device_id}/toggle", response_model=IoTDeviceSchema)
def toggle_device(device_id: str):
    """
    Toggle device status between active and inactive.
    """
    device = building_service.toggle_device(device_id)
    if not device:
        raise HTTPException(status_code=404, detail=f"Device '{device_id}' not found")
    return device


@router.delete("/devices/{device_id}")
def delete_device(device_id: str):
    """
    Delete a device from the 2D layout.
    """
    success = building_service.delete_device(device_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Device '{device_id}' not found")
    return {"success": True, "message": f"Device '{device_id}' removed from 2D layout"}


@router.get("/floors", response_model=List[FloorSchema])
def list_floors():
    """
    List all monitored floors in the smart building.
    """
    return building_service.get_floors()


@router.get("/floors/{floor_id}", response_model=FloorSchema)
def get_floor_details(floor_id: str):
    """
    Get 2D layout coordinates, zone sensor data, and placed IoT devices on a floor.
    """
    floor = building_service.get_floor_details(floor_id)
    if not floor:
        raise HTTPException(status_code=404, detail=f"Floor '{floor_id}' not found")
    return floor


@router.post("/zones", response_model=ZoneSchema, status_code=201)
async def add_room(
    name: str = Form(...),
    floor_id: str = Form("floor-1"),
    layout_file: UploadFile = File(...),
):
    """
    Create an empty room using its uploaded 2D plan image.
    """
    content_type = layout_file.content_type
    content = await layout_file.read(MAX_ROOM_LAYOUT_BYTES + 1)
    if len(content) > MAX_ROOM_LAYOUT_BYTES:
        raise HTTPException(status_code=413, detail="Room plan image must be 10 MB or smaller")

    extension = None
    if content_type == "image/svg+xml" and _is_safe_generated_svg(content):
        extension = "svg"
    elif content_type == "image/png" and content.startswith(b"\x89PNG\r\n\x1a\n"):
        extension = "png"
    elif content_type == "image/jpeg" and content.startswith(b"\xff\xd8\xff"):
        extension = "jpg"
    elif content_type == "image/webp" and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        extension = "webp"
    if extension is None:
        raise HTTPException(
            status_code=415,
            detail="Upload a valid generated SVG or PNG, JPEG, or WebP 2D room plan image",
        )

    try:
        room = building_service.add_room(
            CreateRoomRequest(name=name, floor_id=floor_id),
            layout_data=content,
            layout_extension=extension,
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    if not room:
        raise HTTPException(status_code=404, detail=f"Floor '{floor_id}' not found")
    return room


@router.get("/rooms/{zone_id}/layout")
def get_room_layout(zone_id: str):
    layout_path = building_service.get_room_layout_path(zone_id)
    if not layout_path:
        raise HTTPException(status_code=404, detail=f"Room plan for '{zone_id}' not found")
    extension = layout_path.suffix.lstrip(".")
    return FileResponse(layout_path, media_type=ROOM_LAYOUT_MEDIA_TYPES[extension])


@router.patch("/zones/{zone_id}/appliances/{appliance_id}/toggle", response_model=ToggleApplianceResponse)
def toggle_appliance(
    zone_id: str,
    appliance_id: str,
    state: Optional[bool] = Query(None, description="Optional explicit target state (True=ON, False=OFF)"),
):
    """
    Operate an appliance in a specific room ON or OFF (and trigger linked hardware API).
    """
    res = building_service.toggle_appliance(zone_id, appliance_id, state=state)
    if not res.success:
        raise HTTPException(status_code=404, detail=res.message)
    return res


@router.patch("/zones/{zone_id}/appliances/{appliance_id}/hardware", response_model=ApplianceSchema)
def bind_appliance_hardware(zone_id: str, appliance_id: str, request: HardwareBindingSchema):
    """
    Bind hardware actuator IDs (id, ud_id, switch_no) to a room appliance.
    """
    updated = building_service.update_appliance_hardware(
        zone_id=zone_id,
        appliance_id=appliance_id,
        hardware=request.model_dump(),
    )
    if not updated:
        raise HTTPException(status_code=404, detail=f"Appliance '{appliance_id}' not found in zone '{zone_id}'")
    return updated


@router.delete("/zones/{zone_id}/appliances/{appliance_id}/hardware", response_model=ApplianceSchema)
def unbind_appliance_hardware(zone_id: str, appliance_id: str):
    """
    Clear hardware actuator binding from a room appliance.
    """
    updated = building_service.update_appliance_hardware(
        zone_id=zone_id,
        appliance_id=appliance_id,
        hardware=None,
    )
    if not updated:
        raise HTTPException(status_code=404, detail=f"Appliance '{appliance_id}' not found in zone '{zone_id}'")
    return updated


@router.post("/hardware/execute")
def execute_hardware_command(request: HardwareExecuteRequest):
    """
    Dispatch a direct OnOff execution request to the Feturtles hardware API.
    """
    return feturtles_service.execute_on_off(
        device_id=request.id,
        ud_id=request.ud_id,
        switch_no=request.switch_no,
        state=request.state,
    )


@router.patch("/zones/{zone_id}/appliances/{appliance_id}/placement", response_model=AppliancePlacementResponse)
def update_appliance_placement(zone_id: str, appliance_id: str, request: AppliancePlacementRequest):
    """
    Update 2D room placement and power status for an appliance.
    Dragging into room automatically turns appliance ON.
    """
    res = building_service.update_appliance_placement(
        zone_id=zone_id,
        appliance_id=appliance_id,
        in_room=request.in_room,
        status=request.status,
        x=request.x,
        y=request.y,
    )
    if not res.success:
        raise HTTPException(status_code=404, detail=res.message)
    return res


@router.delete("/zones/{zone_id}/appliances/{appliance_id}")
def delete_appliance(zone_id: str, appliance_id: str):
    """
    Remove an appliance from a room.
    """
    success = building_service.delete_appliance(zone_id, appliance_id)
    if not success:
        raise HTTPException(status_code=404, detail="Appliance not found")
    return {"success": True, "message": f"Appliance '{appliance_id}' removed from zone '{zone_id}'"}


@router.post("/zones/{zone_id}/appliances/all")
def set_all_appliances_state(zone_id: str, request: BatchApplianceRequest):
    """
    Operate all appliances in a room ON or OFF simultaneously.
    """
    success = building_service.set_all_appliances(zone_id, request.state)
    if not success:
        raise HTTPException(status_code=404, detail=f"Zone '{zone_id}' not found")
    return {
        "success": True,
        "zone_id": zone_id,
        "state": request.state,
        "hardware_handled": True,
        "message": f"All appliances in zone turned {'ON' if request.state else 'OFF'}",
    }


@router.post("/zones/{zone_id}/control", response_model=DeviceControlResponse)
def control_zone_device(zone_id: str, request: DeviceControlRequest):
    """
    Toggle or update actuator device state (HVAC, Lighting, Ventilation) for a given zone.
    """
    if request.device_type not in ["hvac", "lighting", "ventilation"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid device_type. Supported types: 'hvac', 'lighting', 'ventilation'",
        )
    res = building_service.control_device(zone_id, request.device_type, request.state)
    if not res.success:
        raise HTTPException(status_code=404, detail=res.message)
    return res
