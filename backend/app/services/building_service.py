import copy
import json
import re
import uuid
from pathlib import Path
from typing import Dict, List, Optional, Any, Tuple
from app.models.building import FloorModel, ZoneModel
from app.services.feturtles_service import feturtles_service
from app.schemas.building import (
    FloorSchema,
    ZoneSchema,
    BuildingSummarySchema,
    DeviceControlResponse,
    IoTDeviceSchema,
    CreateDeviceRequest,
    DeviceSummarySchema,
    ApplianceSchema,
    ToggleApplianceResponse,
    AppliancePlacementRequest,
    AppliancePlacementResponse,
    CreateRoomRequest,
)
from app.schemas.labview import (
    DemoRoomLayoutItem,
    DemoRoomPlacementRequest,
    LabVIEWControlRequest,
    LabVIEWStatusResponse,
)

DEMO_ROOM_DEFAULT_COORDS: Dict[str, Dict[str, float]] = {
    "light": {"x": 350.0, "y": 195.0},
    "fan": {"x": 225.0, "y": 125.0},
    "ac": {"x": 480.0, "y": 95.0},
}

BUILDING_STATE_FILE = Path(__file__).resolve().parent.parent / "data" / "building_state.json"
ROOM_LAYOUTS_DIR = BUILDING_STATE_FILE.parent / "room_layouts"
DEMO_LAYOUTS_DIR = BUILDING_STATE_FILE.parent / "demo_layouts"
ROOM_LAYOUT_EXTENSIONS = {"png", "jpg", "webp", "svg"}

DEFAULT_ROOM_COORDS: Dict[str, Dict[str, Dict[str, float]]] = {
    "z-scrc-6": {
        "light": {"x": 440.0, "y": 105.0},
        "ac": {"x": 222.0, "y": 105.0},
        "fan": {"x": 350.0, "y": 220.0},
    },
    "z-scrc-3": {
        "light": {"x": 230.0, "y": 130.0},
        "ac": {"x": 330.0, "y": 54.0},
        "fan": {"x": 407.0, "y": 204.0},
    },
    "z-scrc-4": {
        "light": {"x": 245.0, "y": 120.0},
        "ac": {"x": 502.0, "y": 53.0},
        "fan": {"x": 245.0, "y": 210.0},
    },
    "z-5g": {
        "light": {"x": 220.0, "y": 140.0},
        "ac": {"x": 480.0, "y": 110.0},
        "fan": {"x": 350.0, "y": 240.0},
    },
}


DEFAULT_APPLIANCE_HARDWARE: Dict[Tuple[str, str], Dict[str, Any]] = {
    ("z-scrc-6", "app-scrc6-light"): {
        "id": "6a7c09385a4f7f2d0fe70d23",
        "ud_id": "6a7c09385a4f7f2d0fe70d20",
        "switch_no": 1,
    },
    ("z-scrc-6", "app-scrc6-light2"): {
        "id": "6a7c09385a4f7f2d0fe70d2c",
        "ud_id": "6a7c09385a4f7f2d0fe70d20",
        "switch_no": 4,
    },
    ("z-scrc-6", "app-scrc6-light3"): {
        "id": "6a855c74b6993bfa675049e1",
        "ud_id": "6a855c74b6993bfa675049de",
        "switch_no": 1,
    },
    ("z-scrc-6", "app-scrc6-fans"): {
        "id": "6a7c09385a4f7f2d0fe70d26",
        "ud_id": "6a7c09385a4f7f2d0fe70d20",
        "switch_no": 2,
    },
    ("z-scrc-6", "app-scrc6-fans2"): {
        "id": "6a7c09385a4f7f2d0fe70d29",
        "ud_id": "6a7c09385a4f7f2d0fe70d20",
        "switch_no": 3,
    },
    ("z-scrc-3", "app-scrc3-light"): {
        "id": "6aa12de34a0effb37c81c0f0",
        "ud_id": "6aa12de34a0effb37c81c0ec",
        "switch_no": 1,
    },
    ("z-scrc-3", "app-scrc3-light2"): {
        "id": "6aa12de34a0effb37c81c0f4",
        "ud_id": "6aa12de34a0effb37c81c0ec",
        "switch_no": 2,
    },
    ("z-scrc-3", "app-scrc3-fans"): {
        "id": "6aa12de34a0effb37c81c110",
        "ud_id": "6aa12de34a0effb37c81c0ec",
        "switch_no": 9,
    },
    ("z-scrc-3", "app-scrc3-fans2"): {
        "id": "6aa12de34a0effb37c81c0f8",
        "ud_id": "6aa12de34a0effb37c81c0ec",
        "switch_no": 3,
    },
}

DEFAULT_APPLIANCE_HARDWARE_BY_NAME: Dict[Tuple[str, str], Dict[str, Any]] = {
    ("z-scrc-6", "L1"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-light")],
    ("z-scrc-6", "L2"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-light2")],
    ("z-scrc-6", "L3"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-light3")],
    ("z-scrc-6", "F1"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-fans")],
    ("z-scrc-6", "F2"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-fans2")],
    ("z-scrc-3", "L1"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-light")],
    ("z-scrc-3", "L2"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-light2")],
    ("z-scrc-3", "F1"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-fans")],
    ("z-scrc-3", "F2"): DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-fans2")],
}

# Hardware mappings for custom Demo Dashboard room layouts
_SCRC3_DEMO_LIGHT1_HW: Dict[str, Any] = {
    "id": "6aa12de34a0effb37c81c0f0",
    "ud_id": "6aa12de34a0effb37c81c0ec",
    "switch_no": 1,
}
_SCRC3_DEMO_LIGHT2_HW: Dict[str, Any] = {
    "id": "6aa12de34a0effb37c81c0f4",
    "ud_id": "6aa12de34a0effb37c81c0ec",
    "switch_no": 2,
}
_SCRC3_DEMO_FAN1_HW: Dict[str, Any] = {
    "id": "6aa12de34a0effb37c81c110",
    "ud_id": "6aa12de34a0effb37c81c0ec",
    "switch_no": 9,
}
_SCRC3_DEMO_FAN2_HW: Dict[str, Any] = {
    "id": "6aa12de34a0effb37c81c0f8",
    "ud_id": "6aa12de34a0effb37c81c0ec",
    "switch_no": 3,
}
_SCRC3_DEMO_LAYOUT_KEYS = ("scrc room3", "scrc room 3", "layout-ac5e91f6")
_SCRC3_DEMO_NAME_HARDWARE_MAP: Dict[str, Dict[str, Any]] = {
    "light 1": _SCRC3_DEMO_LIGHT1_HW,
    "l1": _SCRC3_DEMO_LIGHT1_HW,
    "light front": _SCRC3_DEMO_LIGHT1_HW,
    "light 2": _SCRC3_DEMO_LIGHT2_HW,
    "l2": _SCRC3_DEMO_LIGHT2_HW,
    "light back": _SCRC3_DEMO_LIGHT2_HW,
    "fan 1": _SCRC3_DEMO_FAN1_HW,
    "f1": _SCRC3_DEMO_FAN1_HW,
    "fan front": _SCRC3_DEMO_FAN1_HW,
    "f1 (fan front)": _SCRC3_DEMO_FAN1_HW,
    "fan 2": _SCRC3_DEMO_FAN2_HW,
    "f2": _SCRC3_DEMO_FAN2_HW,
    "fan back": _SCRC3_DEMO_FAN2_HW,
    "f2 (fan back)": _SCRC3_DEMO_FAN2_HW,
}
DEMO_LAYOUT_HARDWARE_MAP: Dict[Tuple[str, str], Dict[str, Any]] = {
    **{(layout_key, "app-demo-light-1"): _SCRC3_DEMO_LIGHT1_HW for layout_key in _SCRC3_DEMO_LAYOUT_KEYS},
    **{(layout_key, "app-demo-light-2"): _SCRC3_DEMO_LIGHT2_HW for layout_key in _SCRC3_DEMO_LAYOUT_KEYS},
    **{(layout_key, "app-demo-fan-1"): _SCRC3_DEMO_FAN1_HW for layout_key in _SCRC3_DEMO_LAYOUT_KEYS},
    **{(layout_key, "app-demo-fan-2"): _SCRC3_DEMO_FAN2_HW for layout_key in _SCRC3_DEMO_LAYOUT_KEYS},
}


class BuildingService:
    def __init__(self):
        # 4 SCRC Building Rooms with Lights, Fans, and AC in each room
        self._floors: Dict[str, FloorModel] = {
            "floor-1": FloorModel(
                id="floor-1",
                name="SCRC Building - Ground Floor",
                level=1,
                width=800.0,
                height=480.0,
                zones=[
                    ZoneModel(
                        id="z-scrc-3",
                        name="Scrc Room 3",
                        code="SCRC-03",
                        type="Smart Research Lab",
                        floor_id="floor-1",
                        temperature_c=22.4,
                        humidity_pct=46.0,
                        co2_ppm=435,
                        occupancy=12,
                        x=40.0,
                        y=40.0,
                        w=340.0,
                        h=160.0,
                        devices={"hvac": False, "lighting": False, "ventilation": False},
                        appliances=[
                            {
                                "id": "app-scrc3-light",
                                "name": "L1",
                                "type": "light",
                                "status": False,
                                "power_w": 120,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-light")]),
                            },
                            {
                                "id": "app-scrc3-light2",
                                "name": "L2",
                                "type": "light",
                                "status": False,
                                "power_w": 120,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-light2")]),
                            },
                            {"id": "app-scrc3-ac", "name": "AC", "type": "ac", "status": False, "power_w": 1500, "in_room": False, "x": None, "y": None},
                            {
                                "id": "app-scrc3-fans",
                                "name": "F1",
                                "type": "fan",
                                "status": False,
                                "power_w": 75,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-fans")]),
                            },
                            {
                                "id": "app-scrc3-fans2",
                                "name": "F2",
                                "type": "fan",
                                "status": False,
                                "power_w": 75,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-3", "app-scrc3-fans2")]),
                            },
                        ],
                    ),
                    ZoneModel(
                        id="z-scrc-6",
                        name="Scrc Room 6",
                        code="SCRC-06",
                        type="Qualcomm Edge AI & Smart Building Lab",
                        floor_id="floor-1",
                        temperature_c=21.8,
                        humidity_pct=48.0,
                        co2_ppm=480,
                        occupancy=16,
                        x=420.0,
                        y=40.0,
                        w=340.0,
                        h=160.0,
                        devices={"hvac": False, "lighting": False, "ventilation": False},
                        appliances=[
                            {
                                "id": "app-scrc6-light",
                                "name": "L1",
                                "type": "light",
                                "status": False,
                                "power_w": 140,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-light")]),
                            },
                            {
                                "id": "app-scrc6-light2",
                                "name": "L2",
                                "type": "light",
                                "status": False,
                                "power_w": 140,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-light2")]),
                            },
                            {
                                "id": "app-scrc6-light3",
                                "name": "L3",
                                "type": "light",
                                "status": False,
                                "power_w": 60,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-light3")]),
                            },
                            {"id": "app-scrc6-ac", "name": "AC", "type": "ac", "status": False, "power_w": 1800, "in_room": False, "x": None, "y": None},
                            {
                                "id": "app-scrc6-fans",
                                "name": "F1",
                                "type": "fan",
                                "status": False,
                                "power_w": 85,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-fans")]),
                            },
                            {
                                "id": "app-scrc6-fans2",
                                "name": "F2",
                                "type": "fan",
                                "status": False,
                                "power_w": 85,
                                "in_room": False,
                                "x": None,
                                "y": None,
                                "hardware": copy.deepcopy(DEFAULT_APPLIANCE_HARDWARE[("z-scrc-6", "app-scrc6-fans2")]),
                            },
                        ],
                    ),
                    ZoneModel(
                        id="z-scrc-4",
                        name="Scrc Room 4",
                        code="SCRC-04",
                        type="Collaboration & Meeting",
                        floor_id="floor-1",
                        temperature_c=22.8,
                        humidity_pct=45.0,
                        co2_ppm=450,
                        occupancy=8,
                        x=40.0,
                        y=280.0,
                        w=340.0,
                        h=160.0,
                        devices={"hvac": False, "lighting": False, "ventilation": False},
                        appliances=[
                            {"id": "app-scrc4-light", "name": "L1", "type": "light", "status": False, "power_w": 100, "in_room": False, "x": None, "y": None},
                            {"id": "app-scrc4-ac", "name": "AC", "type": "ac", "status": False, "power_w": 1500, "in_room": False, "x": None, "y": None},
                            {"id": "app-scrc4-fans", "name": "F1", "type": "fan", "status": False, "power_w": 75, "in_room": False, "x": None, "y": None},
                        ],
                    ),
                    ZoneModel(
                        id="z-5g",
                        name="5G Room",
                        code="5G-LAB",
                        type="5G Infrastructure & Testbed",
                        floor_id="floor-1",
                        temperature_c=19.5,
                        humidity_pct=42.0,
                        co2_ppm=410,
                        occupancy=4,
                        x=420.0,
                        y=280.0,
                        w=340.0,
                        h=160.0,
                        devices={"hvac": False, "lighting": False, "ventilation": False},
                        appliances=[
                            {"id": "app-5g-light", "name": "L1", "type": "light", "status": False, "power_w": 160, "in_room": False, "x": None, "y": None},
                            {"id": "app-5g-ac", "name": "AC", "type": "ac", "status": False, "power_w": 2200, "in_room": False, "x": None, "y": None},
                            {"id": "app-5g-fans", "name": "F1", "type": "fan", "status": False, "power_w": 110, "in_room": False, "x": None, "y": None},
                        ],
                    ),
                ],
            ),
        }

        # 3 IoT Devices (L1, AC, F1) in each of the 4 rooms, initially in Available Devices
        self._devices: Dict[str, IoTDeviceSchema] = {
            # Scrc Room 3
            "dev-scrc3-ac": IoTDeviceSchema(
                id="dev-scrc3-ac",
                name="AC",
                type="hvac",
                zone_id="z-scrc-3",
                floor_id="floor-1",
                status="inactive",
                x=95.0,
                y=110.0,
                reading="OFF",
            ),
            "dev-scrc3-lights": IoTDeviceSchema(
                id="dev-scrc3-lights",
                name="L1",
                type="lighting",
                zone_id="z-scrc-3",
                floor_id="floor-1",
                status="inactive",
                x=190.0,
                y=110.0,
                reading="OFF",
            ),
            "dev-scrc3-fans": IoTDeviceSchema(
                id="dev-scrc3-fans",
                name="F1",
                type="fan",
                zone_id="z-scrc-3",
                floor_id="floor-1",
                status="inactive",
                x=285.0,
                y=110.0,
                reading="OFF",
            ),

            # Scrc Room 6
            "dev-scrc6-ac": IoTDeviceSchema(
                id="dev-scrc6-ac",
                name="AC",
                type="hvac",
                zone_id="z-scrc-6",
                floor_id="floor-1",
                status="inactive",
                x=475.0,
                y=110.0,
                reading="OFF",
            ),
            "dev-scrc6-lights": IoTDeviceSchema(
                id="dev-scrc6-lights",
                name="L1",
                type="lighting",
                zone_id="z-scrc-6",
                floor_id="floor-1",
                status="inactive",
                x=570.0,
                y=110.0,
                reading="OFF",
            ),
            "dev-scrc6-fans": IoTDeviceSchema(
                id="dev-scrc6-fans",
                name="F1",
                type="fan",
                zone_id="z-scrc-6",
                floor_id="floor-1",
                status="inactive",
                x=665.0,
                y=110.0,
                reading="OFF",
            ),

            # Scrc Room 4
            "dev-scrc4-ac": IoTDeviceSchema(
                id="dev-scrc4-ac",
                name="AC",
                type="hvac",
                zone_id="z-scrc-4",
                floor_id="floor-1",
                status="inactive",
                x=95.0,
                y=350.0,
                reading="OFF",
            ),
            "dev-scrc4-lights": IoTDeviceSchema(
                id="dev-scrc4-lights",
                name="L1",
                type="lighting",
                zone_id="z-scrc-4",
                floor_id="floor-1",
                status="inactive",
                x=190.0,
                y=350.0,
                reading="OFF",
            ),
            "dev-scrc4-fans": IoTDeviceSchema(
                id="dev-scrc4-fans",
                name="F1",
                type="fan",
                zone_id="z-scrc-4",
                floor_id="floor-1",
                status="inactive",
                x=285.0,
                y=350.0,
                reading="OFF",
            ),

            # 5G Room
            "dev-5g-ac": IoTDeviceSchema(
                id="dev-5g-ac",
                name="AC",
                type="hvac",
                zone_id="z-5g",
                floor_id="floor-1",
                status="inactive",
                x=475.0,
                y=350.0,
                reading="OFF",
            ),
            "dev-5g-lights": IoTDeviceSchema(
                id="dev-5g-lights",
                name="L1",
                type="lighting",
                zone_id="z-5g",
                floor_id="floor-1",
                status="inactive",
                x=570.0,
                y=350.0,
                reading="OFF",
            ),
            "dev-5g-fans": IoTDeviceSchema(
                id="dev-5g-fans",
                name="F1",
                type="fan",
                zone_id="z-5g",
                floor_id="floor-1",
                status="inactive",
                x=665.0,
                y=350.0,
                reading="OFF",
            ),
        }

        self._demo_room: Dict[str, Any] = self._default_demo_room()

        self._load_state()

    def _default_demo_appliances(self) -> List[Dict[str, Any]]:
        return [
            {"id": "app-demo-light-1", "device_code": "LD-001", "name": "Light 1", "type": "light", "status": True, "power_w": 100, "in_room": True, "x": 185.0, "y": 185.0},
            {"id": "app-demo-light-2", "device_code": "LD-002", "name": "Light 2", "type": "light", "status": False, "power_w": 100, "in_room": True, "x": 445.0, "y": 185.0},
            {"id": "app-demo-fan-1", "device_code": "FN-001", "name": "Fan 1", "type": "fan", "status": False, "power_w": 75, "in_room": True, "x": 335.0, "y": 195.0},
            {"id": "app-demo-ac-1", "device_code": "AC-001", "name": "AC 1", "type": "ac", "status": False, "power_w": 1500, "in_room": True, "x": 505.0, "y": 58.0},
        ]

    def _default_demo_room(self) -> Dict[str, Any]:
        starter = self._default_demo_appliances()
        return {
            "id": "z-demo-room",
            "name": "Demo Room",
            "code": "DEMO-01",
            "type": "LabVIEW Interactive Demo Room",
            "layout_preset": "2d",
            "active_layout_id": "default",
            "custom_layouts": [],
            "default_appliances": copy.deepcopy(starter),
            "temperature_c": 24.0,
            "humidity_pct": 62,
            "co2_ppm": 612,
            "appliances": starter,
        }

    def _sync_active_demo_layout_storage(self) -> None:
        active_id = self._demo_room.get("active_layout_id", "default")
        current_apps = copy.deepcopy(self._demo_room.get("appliances", []))
        if active_id == "default":
            self._demo_room["default_appliances"] = current_apps
            return
        for layout in self._demo_room.get("custom_layouts", []):
            if layout.get("id") == active_id:
                layout["appliances"] = current_apps
                return

    def _load_state(self) -> None:
        """Load persisted floor/zone/appliance state from JSON if available."""
        try:
            if not BUILDING_STATE_FILE.exists():
                return
            data = json.loads(BUILDING_STATE_FILE.read_text(encoding="utf-8"))
            floors_data = data.get("floors", {})
            for fid, fdata in floors_data.items():
                if fid in self._floors:
                    fl = self._floors[fid]
                    fl.width = fdata.get("width", fl.width)
                    fl.height = fdata.get("height", fl.height)
                    zones_map = {z.get("id"): z for z in fdata.get("zones", [])}
                    known_zone_ids = {z.id for z in fl.zones}
                    for zone_id, saved_z in zones_map.items():
                        if zone_id in known_zone_ids:
                            zone = next(z for z in fl.zones if z.id == zone_id)
                            for field_name in (
                                "name", "code", "type", "floor_id", "temperature_c",
                                "humidity_pct", "co2_ppm", "occupancy", "x", "y", "w", "h",
                                "layout_image",
                            ):
                                if field_name in saved_z:
                                    setattr(zone, field_name, saved_z[field_name])
                            if isinstance(saved_z.get("appliances"), list):
                                zone.appliances = saved_z["appliances"]
                            if isinstance(saved_z.get("devices"), dict):
                                zone.devices = saved_z["devices"]
                            self._normalize_zone_appliances(zone)
                            self._sync_zone_device_flags(zone)
                        elif all(
                            key in saved_z
                            for key in ("name", "code", "type", "floor_id", "x", "y", "w", "h")
                        ):
                            zone = ZoneModel(
                                id=zone_id,
                                name=saved_z["name"],
                                code=saved_z["code"],
                                type=saved_z["type"],
                                floor_id=saved_z["floor_id"],
                                temperature_c=saved_z.get("temperature_c", 22.0),
                                humidity_pct=saved_z.get("humidity_pct", 45.0),
                                co2_ppm=saved_z.get("co2_ppm", 450),
                                occupancy=saved_z.get("occupancy", 0),
                                x=saved_z["x"],
                                y=saved_z["y"],
                                w=saved_z["w"],
                                h=saved_z["h"],
                                devices=saved_z.get(
                                    "devices",
                                    {"hvac": False, "lighting": False, "ventilation": False},
                                ),
                                appliances=saved_z.get("appliances", []),
                                layout_image=saved_z.get("layout_image"),
                            )
                            self._normalize_zone_appliances(zone)
                            self._sync_zone_device_flags(zone)
                            fl.zones.append(zone)
            devices_data = data.get("devices", {})
            if isinstance(devices_data, dict) and len(devices_data) > 0:
                self._devices = {
                    did: IoTDeviceSchema(**ddata)
                    for did, ddata in devices_data.items()
                }
            saved_demo = data.get("demo_room")
            if isinstance(saved_demo, dict):
                if saved_demo.get("layout_preset") in ("2d", "3d"):
                    self._demo_room["layout_preset"] = saved_demo["layout_preset"]
                saved_custom = saved_demo.get("custom_layouts")
                if isinstance(saved_custom, list):
                    self._demo_room["custom_layouts"] = [
                        l for l in saved_custom if isinstance(l, dict) and l.get("id") and l.get("image_filename")
                    ]
                saved_default_apps = saved_demo.get("default_appliances")
                if isinstance(saved_default_apps, list):
                    self._demo_room["default_appliances"] = saved_default_apps
                saved_active_id = saved_demo.get("active_layout_id", "default")
                valid_ids = {"default"} | {l["id"] for l in self._demo_room["custom_layouts"]}
                self._demo_room["active_layout_id"] = saved_active_id if saved_active_id in valid_ids else "default"

                saved_apps = saved_demo.get("appliances")
                has_modern_schema = isinstance(saved_apps, list) and (
                    len(saved_apps) == 0 or any(isinstance(a, dict) and a.get("device_code") for a in saved_apps)
                )
                if has_modern_schema:
                    self._demo_room["appliances"] = saved_apps
                elif self._demo_room["active_layout_id"] == "default":
                    self._demo_room["appliances"] = copy.deepcopy(self._demo_room["default_appliances"])
        except Exception:
            pass

    def _save_state(self) -> None:
        """Persist current building floor/zone/appliance state to JSON."""
        try:
            self._sync_active_demo_layout_storage()
            BUILDING_STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
            payload = {
                "floors": {
                    fid: {
                        "id": fl.id,
                        "width": fl.width,
                        "height": fl.height,
                        "zones": [
                            {
                                "id": z.id,
                                "name": z.name,
                                "code": z.code,
                                "type": z.type,
                                "floor_id": z.floor_id,
                                "temperature_c": z.temperature_c,
                                "humidity_pct": z.humidity_pct,
                                "co2_ppm": z.co2_ppm,
                                "occupancy": z.occupancy,
                                "x": z.x,
                                "y": z.y,
                                "w": z.w,
                                "h": z.h,
                                "layout_image": z.layout_image,
                                "devices": z.devices,
                                "appliances": z.appliances,
                            }
                            for z in fl.zones
                        ],
                    }
                    for fid, fl in self._floors.items()
                },
                "devices": {did: dev.model_dump() for did, dev in self._devices.items()},
                "demo_room": self._demo_room,
            }
            BUILDING_STATE_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        except OSError as exc:
            raise RuntimeError("Failed to persist building state") from exc

    def _sync_zone_device_flags(self, zone: ZoneModel) -> None:
        """Synchronize zone actuator flags (hvac, lighting, ventilation) with active appliances."""
        zone.devices = {
            "hvac": any(a.get("type") == "ac" and a.get("status") for a in zone.appliances),
            "lighting": any(a.get("type") == "light" and a.get("status") for a in zone.appliances),
            "ventilation": any(a.get("type") == "fan" and a.get("status") for a in zone.appliances),
        }

    def _dispatch_hardware_for_appliance(
        self, app: Dict[str, Any], target_state: bool
    ) -> Optional[Dict[str, Any]]:
        """Send an OnOff execution request to Feturtles if the appliance has hardware binding."""
        hw = app.get("hardware")
        if not isinstance(hw, dict):
            return None
        dev_id = hw.get("id")
        ud_id = hw.get("ud_id")
        switch_no = hw.get("switch_no")
        if not dev_id or not ud_id or switch_no is None:
            return None
        return feturtles_service.execute_on_off(
            device_id=dev_id,
            ud_id=ud_id,
            switch_no=int(switch_no),
            state=bool(target_state),
        )

    def update_appliance_hardware(
        self, zone_id: str, appliance_id: str, hardware: Optional[Dict[str, Any]]
    ) -> Optional[ApplianceSchema]:
        """Bind or clear Feturtles hardware actuator identifiers (id, ud_id, switch_no) on an appliance."""
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == zone_id:
                    for app in z.appliances:
                        if app["id"] == appliance_id:
                            if hardware:
                                app["hardware"] = {
                                    "id": str(hardware["id"]).strip(),
                                    "ud_id": str(hardware["ud_id"]).strip(),
                                    "switch_no": int(hardware["switch_no"]),
                                }
                            else:
                                app.pop("hardware", None)
                            self._save_state()
                            return ApplianceSchema(**app)
        return None

    def _default_coords(self, zone_id: str, app_type: str) -> Dict[str, float]:
        room_defaults = DEFAULT_ROOM_COORDS.get(zone_id, DEFAULT_ROOM_COORDS["z-5g"])
        return room_defaults.get(app_type, {"x": 300.0, "y": 180.0})

    def _normalize_zone_appliances(self, zone: ZoneModel) -> None:
        """
        Ensure lights are sequentially named L1, L2, L3... and fans F1, F2, F3... per room.
        """
        zone.appliances = [
            a for a in zone.appliances
            if a.get("name", "").strip().lower() not in ["ac2", "ac 2"]
        ]
        light_idx = 0
        fan_idx = 0
        for app in zone.appliances:
            app_type = (app.get("type") or "").strip().lower()
            nm = (app.get("name") or "").strip().lower()
            if app_type in ["light", "lighting"] or nm.startswith("light"):
                light_idx += 1
                app["type"] = "light"
                app["name"] = f"L{light_idx}"
            elif app_type in ["fan", "fans"] or nm.startswith("fan") or nm.startswith("exhaust"):
                fan_idx += 1
                app["type"] = "fan"
                app["name"] = f"F{fan_idx}"

            default_hw = DEFAULT_APPLIANCE_HARDWARE.get(
                (zone.id, app.get("id", ""))
            ) or DEFAULT_APPLIANCE_HARDWARE_BY_NAME.get(
                (zone.id, (app.get("name") or "").strip().upper())
            )
            stale_scrc6_in_scrc3 = (
                zone.id == "z-scrc-3"
                and isinstance(app.get("hardware"), dict)
                and app["hardware"].get("ud_id") == "6a7c09385a4f7f2d0fe70d20"
            )
            if default_hw and (not app.get("hardware") or stale_scrc6_in_scrc3):
                app["hardware"] = copy.deepcopy(default_hw)

        # Sync device names per zone
        dev_light_idx = 0
        dev_fan_idx = 0
        for dev in self._devices.values():
            if dev.zone_id != zone.id:
                continue
            dt = (dev.type or "").strip().lower()
            dn = (dev.name or "").strip().lower()
            if dt in ["light", "lighting"] or dn.startswith("light"):
                dev_light_idx += 1
                dev.name = f"L{dev_light_idx}"
                dev.type = "lighting"
            elif dt in ["fan", "fans"] or dn.startswith("fan") or dn.startswith("exhaust"):
                dev_fan_idx += 1
                dev.name = f"F{dev_fan_idx}"
                dev.type = "fan"

    def get_device_summary(self) -> DeviceSummarySchema:
        all_appliances = []
        for fl in self._floors.values():
            for z in fl.zones:
                all_appliances.extend(z.appliances)
        
        total = len(all_appliances)
        active = sum(1 for a in all_appliances if a.get("status"))
        inactive = total - active
        return DeviceSummarySchema(
            total_devices=total,
            active_devices=active,
            inactive_devices=inactive,
        )

    def get_summary(self) -> BuildingSummarySchema:
        all_zones = [z for fl in self._floors.values() for z in fl.zones]
        total_occupants = sum(z.occupancy for z in all_zones)
        avg_temp = round(sum(z.temperature_c for z in all_zones) / len(all_zones), 1) if all_zones else 22.0
        avg_co2 = round(sum(z.co2_ppm for z in all_zones) / len(all_zones)) if all_zones else 450
        active_watts = sum(
            (a.get("power_w") or 100)
            for z in all_zones
            for a in z.appliances
            if a.get("status")
        )
        total_power_kw = round(active_watts / 1000.0, 2)

        dev_summary = self.get_device_summary()

        return BuildingSummarySchema(
            building_name="BuildIQ - SCRC Complex",
            status="Operational",
            total_power_kw=total_power_kw,
            avg_temp_c=avg_temp,
            total_occupants=total_occupants,
            avg_co2_ppm=avg_co2,
            active_devices_count=dev_summary.active_devices,
            total_floors=len(self._floors),
            device_summary=dev_summary,
        )

    def get_floors(self) -> List[FloorSchema]:
        return [
            FloorSchema(
                id=fl.id,
                name=fl.name,
                level=fl.level,
                width=fl.width,
                height=fl.height,
                total_zones=len(fl.zones),
            )
            for fl in self._floors.values()
        ]

    def add_room(
        self,
        req: CreateRoomRequest,
        layout_data: bytes,
        layout_extension: str,
    ) -> Optional[ZoneSchema]:
        floor = self._floors.get(req.floor_id)
        if not floor:
            return None

        if layout_extension not in ROOM_LAYOUT_EXTENSIONS:
            raise ValueError("Room plan must be a PNG, JPEG, WebP, or SVG file")
        if not layout_data:
            raise ValueError("Room plan image is required")
        name = req.name.strip()
        if len(name) < 2:
            raise ValueError("Room name must contain at least 2 non-whitespace characters")
        if any(zone.name.casefold() == name.casefold() for zone in floor.zones):
            raise ValueError(f"A room named '{name}' already exists on this floor")

        used_codes = {zone.code for zone in floor.zones}
        code_index = 1
        while f"ROOM-{code_index:02d}" in used_codes:
            code_index += 1

        room_index = len(floor.zones)
        if room_index < 4:
            positions = [(40.0, 40.0), (420.0, 40.0), (40.0, 280.0), (420.0, 280.0)]
            x, y = positions[room_index]
        else:
            extra_index = room_index - 4
            column = 2 + extra_index // 2
            row = extra_index % 2
            x, y = 40.0 + column * 380.0, 40.0 + row * 240.0

        previous_width, previous_height = floor.width, floor.height
        floor.width = max(floor.width, x + 380.0)
        floor.height = max(floor.height, 480.0)
        room_id = f"z-room-{uuid.uuid4().hex[:12]}"
        room = ZoneModel(
            id=room_id,
            name=name,
            code=f"ROOM-{code_index:02d}",
            type="Custom Room",
            floor_id=floor.id,
            temperature_c=22.0,
            humidity_pct=45.0,
            co2_ppm=450,
            occupancy=0,
            x=x,
            y=y,
            w=340.0,
            h=160.0,
            devices={"hvac": False, "lighting": False, "ventilation": False},
            appliances=[],
            layout_image=f"{room_id}.{layout_extension}",
        )
        layout_path = ROOM_LAYOUTS_DIR / room.layout_image
        try:
            ROOM_LAYOUTS_DIR.mkdir(parents=True, exist_ok=True)
            layout_path.write_bytes(layout_data)
        except OSError as exc:
            raise RuntimeError("Failed to save the room plan image") from exc

        floor.zones.append(room)
        try:
            self._save_state()
        except RuntimeError:
            floor.zones.remove(room)
            floor.width, floor.height = previous_width, previous_height
            layout_path.unlink(missing_ok=True)
            raise
        return ZoneSchema(
            id=room.id,
            name=room.name,
            code=room.code,
            type=room.type,
            floor_id=room.floor_id,
            temperature_c=room.temperature_c,
            humidity_pct=room.humidity_pct,
            co2_ppm=room.co2_ppm,
            occupancy=room.occupancy,
            x=room.x,
            y=room.y,
            w=room.w,
            h=room.h,
            devices=room.devices,
            appliances=[],
            layout_image=f"/building/rooms/{room.id}/layout",
            layout_format=layout_extension,
        )

    def get_room_layout_path(self, zone_id: str) -> Optional[Path]:
        for floor in self._floors.values():
            for zone in floor.zones:
                if zone.id == zone_id and zone.layout_image:
                    filename = Path(zone.layout_image)
                    if filename.name != zone.layout_image or filename.suffix.lstrip(".") not in ROOM_LAYOUT_EXTENSIONS:
                        return None
                    path = ROOM_LAYOUTS_DIR / filename
                    return path if path.is_file() else None
        return None

    def get_floor_details(self, floor_id: str) -> Optional[FloorSchema]:
        fl = self._floors.get(floor_id) or self._floors.get("floor-1")
        if not fl:
            return None
        
        # Normalize lights (L1, L2, L3...) and fans (F1, F2, F3...) across all zones
        for z in fl.zones:
            self._normalize_zone_appliances(z)
        
        zone_schemas = [
            ZoneSchema(
                id=z.id,
                name=z.name,
                code=z.code,
                type=z.type,
                floor_id=z.floor_id,
                temperature_c=z.temperature_c,
                humidity_pct=z.humidity_pct,
                co2_ppm=z.co2_ppm,
                occupancy=z.occupancy,
                x=z.x,
                y=z.y,
                w=z.w,
                h=z.h,
                devices=z.devices,
                appliances=[ApplianceSchema(**app) for app in z.appliances],
                layout_image=(
                    f"/building/rooms/{z.id}/layout" if z.layout_image else None
                ),
                layout_format=(
                    Path(z.layout_image).suffix.lstrip(".") if z.layout_image else None
                ),
            )
            for z in fl.zones
        ]

        floor_devices = [d for d in self._devices.values() if d.floor_id == fl.id]

        return FloorSchema(
            id=fl.id,
            name=fl.name,
            level=fl.level,
            width=fl.width,
            height=fl.height,
            total_zones=len(fl.zones),
            zones=zone_schemas,
            devices=floor_devices,
        )

    def toggle_appliance(self, zone_id: str, appliance_id: str, state: Optional[bool] = None) -> ToggleApplianceResponse:
        """
        Toggle an appliance (AC, Lights, Fans) in a specified room
        """
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == zone_id:
                    for app in z.appliances:
                        if app["id"] == appliance_id:
                            if state is not None:
                                app["status"] = state
                            else:
                                app["status"] = not app["status"]
                            
                            new_status = app["status"]
                            if new_status:
                                app["in_room"] = True
                                if app.get("x") is None or app.get("y") is None:
                                    coords = self._default_coords(zone_id, app.get("type", "light"))
                                    app["x"] = coords["x"]
                                    app["y"] = coords["y"]
                            
                            # Also sync corresponding device pin status
                            for dev in self._devices.values():
                                if dev.zone_id == zone_id and dev.name.lower() == app["name"].lower():
                                    dev.status = "active" if new_status else "inactive"
                                    dev.reading = "ON" if new_status else "OFF"

                            self._sync_zone_device_flags(z)
                            self._save_state()
                            hardware_sync = self._dispatch_hardware_for_appliance(app, new_status)

                            return ToggleApplianceResponse(
                                success=True,
                                zone_id=zone_id,
                                appliance_id=appliance_id,
                                appliance_name=app["name"],
                                new_status=new_status,
                                message=f"'{app['name']}' in {z.name} turned {'ON' if new_status else 'OFF'}",
                                hardware_sync=hardware_sync,
                            )
        
        return ToggleApplianceResponse(
            success=False,
            zone_id=zone_id,
            appliance_id=appliance_id,
            appliance_name="",
            new_status=False,
            message=f"Appliance '{appliance_id}' not found in zone '{zone_id}'",
        )

    def set_all_appliances(self, zone_id: str, state: bool) -> bool:
        """
        Batch set all appliances (Lights, Fans, AC) in a room ON or OFF
        """
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == zone_id:
                    for app in z.appliances:
                        old_status = bool(app.get("status"))
                        app["status"] = state
                        if state:
                            app["in_room"] = True
                            if app.get("x") is None or app.get("y") is None:
                                coords = self._default_coords(zone_id, app.get("type", "light"))
                                app["x"] = coords["x"]
                                app["y"] = coords["y"]
                        if old_status != state:
                            self._dispatch_hardware_for_appliance(app, state)
                    for dev in self._devices.values():
                        if dev.zone_id == zone_id:
                            dev.status = "active" if state else "inactive"
                            dev.reading = "ON" if state else "OFF"
                    self._sync_zone_device_flags(z)
                    self._save_state()
                    return True
        return False

    def reset_all_to_available(self, zone_id: Optional[str] = None) -> bool:
        """
        Reset appliances back to Available Devices (in_room=False, status=False).
        If zone_id is provided, resets only that room; otherwise resets all rooms.
        """
        self._devices = {k: d for k, d in self._devices.items() if d.name.strip().lower() not in ["ac2", "ac 2"]}

        for fl in self._floors.values():
            for z in fl.zones:
                if zone_id and z.id != zone_id:
                    continue
                self._normalize_zone_appliances(z)
                for app in z.appliances:
                    if app.get("status"):
                        self._dispatch_hardware_for_appliance(app, False)
                    app["in_room"] = False
                    app["status"] = False
                    app["x"] = None
                    app["y"] = None
                self._sync_zone_device_flags(z)
        for dev in self._devices.values():
            if zone_id and dev.zone_id != zone_id:
                continue
            dev.status = "inactive"
            dev.reading = "OFF"
        self._save_state()
        return True

    def delete_appliance(self, zone_id: str, appliance_id: str) -> bool:
        """
        Delete an appliance from a zone by ID and clean up any linked device entry.
        """
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == zone_id:
                    before_len = len(z.appliances)
                    z.appliances = [
                        a for a in z.appliances
                        if a.get("id") != appliance_id and a.get("name", "").strip().lower() not in ["ac2", "ac 2"]
                    ]
                    if len(z.appliances) == before_len:
                        return False
                    # Remove linked device if present
                    linked_dev_id = appliance_id[4:] if appliance_id.startswith("app-") else appliance_id
                    self._devices.pop(linked_dev_id, None)
                    self._normalize_zone_appliances(z)
                    self._sync_zone_device_flags(z)
                    self._save_state()
                    return True
        return False

    def update_appliance_placement(
        self,
        zone_id: str,
        appliance_id: str,
        in_room: bool,
        status: Optional[bool] = None,
        x: Optional[float] = None,
        y: Optional[float] = None,
    ) -> AppliancePlacementResponse:
        """
        Update an appliance's placement (inside room 2D map vs outside dock) and (x, y) position.
        When dragged into the room (in_room=True), it automatically powers ON (status=True) unless specified.
        """
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == zone_id:
                    for app in z.appliances:
                        if app["id"] == appliance_id:
                            old_status = bool(app.get("status"))
                            app["in_room"] = in_room
                            if status is not None:
                                app["status"] = status
                            elif in_room:
                                app["status"] = True
                            else:
                                app["status"] = False

                            if not in_room:
                                app["x"] = None
                                app["y"] = None
                            else:
                                if x is not None:
                                    app["x"] = round(float(x), 1)
                                if y is not None:
                                    app["y"] = round(float(y), 1)

                            # Sync IoT device if matching
                            for dev in self._devices.values():
                                if dev.zone_id == zone_id and (dev.name.lower() in app["name"].lower() or app["name"].lower() in dev.name.lower()):
                                    dev.status = "active" if app["status"] else "inactive"
                                    dev.reading = "ON" if app["status"] else "OFF"
                                    if x is not None and y is not None:
                                        dev.x = app["x"]
                                        dev.y = app["y"]

                            self._sync_zone_device_flags(z)
                            self._save_state()
                            hardware_sync = (
                                self._dispatch_hardware_for_appliance(app, bool(app["status"]))
                                if old_status != bool(app["status"])
                                else None
                            )

                            return AppliancePlacementResponse(
                                success=True,
                                zone_id=zone_id,
                                appliance_id=appliance_id,
                                in_room=app["in_room"],
                                status=app["status"],
                                x=app.get("x"),
                                y=app.get("y"),
                                message=f"Appliance '{app['name']}' in room: {in_room}, status: {'ON' if app['status'] else 'OFF'}",
                                hardware_sync=hardware_sync,
                            )
        return AppliancePlacementResponse(
            success=False,
            zone_id=zone_id,
            appliance_id=appliance_id,
            in_room=in_room,
            status=False,
            message=f"Appliance '{appliance_id}' not found in zone '{zone_id}'",
        )

    def get_devices(self, floor_id: Optional[str] = None) -> List[IoTDeviceSchema]:
        if floor_id:
            return [d for d in self._devices.values() if d.floor_id == floor_id]
        return list(self._devices.values())

    def add_device(self, req: CreateDeviceRequest) -> IoTDeviceSchema:
        floor_id = req.floor_id or "floor-1"
        fl = self._floors.get(floor_id) or self._floors.get("floor-1")

        dev_id = f"dev-{uuid.uuid4().hex[:6]}"
        target_x = float(req.x) if req.x is not None else 260.0
        target_y = float(req.y) if req.y is not None else 160.0

        device = IoTDeviceSchema(
            id=dev_id,
            name=req.name,
            type=req.type,
            zone_id=req.zone_id,
            floor_id=floor_id,
            status=req.status,
            x=round(target_x, 1),
            y=round(target_y, 1),
            reading="ON" if req.status == "active" else "OFF",
        )
        self._devices[dev_id] = device

        if fl:
            for z in fl.zones:
                if z.id == req.zone_id:
                    app_type = req.type
                    if app_type in ["lighting"]:
                        app_type = "light"
                    elif app_type in ["hvac"]:
                        app_type = "ac"
                    elif app_type in ["fans"]:
                        app_type = "fan"

                    power_w = 1500 if app_type == "ac" else 75 if app_type == "fan" else 120
                    if req.x is None or req.y is None:
                        existing_in_room = [a for a in z.appliances if a.get("in_room")]
                        count = len(existing_in_room)
                        target_x = max(94.0, min(606.0, 180.0 + float((count * 90) % 360)))
                        target_y = max(74.0, min(340.0, 120.0 + float((int((count * 90) / 360) * 80) % 180)))
                        device.x = round(target_x, 1)
                        device.y = round(target_y, 1)

                    new_app_dict = {
                        "id": f"app-{dev_id}",
                        "name": req.name,
                        "type": app_type,
                        "status": req.status == "active",
                        "power_w": power_w,
                        "in_room": True,
                        "x": round(target_x, 1),
                        "y": round(target_y, 1),
                    }
                    if req.hardware:
                        new_app_dict["hardware"] = req.hardware.model_dump()
                    z.appliances.append(new_app_dict)
                    self._normalize_zone_appliances(z)
                    self._sync_zone_device_flags(z)
                    if new_app_dict["status"]:
                        self._dispatch_hardware_for_appliance(new_app_dict, True)
                    break

        self._save_state()
        return device

    def toggle_device(self, device_id: str) -> Optional[IoTDeviceSchema]:
        dev = self._devices.get(device_id)
        if not dev:
            return None
        dev.status = "inactive" if dev.status == "active" else "active"
        dev.reading = "ON" if dev.status == "active" else "OFF"
        
        # Sync corresponding appliance in zone
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == dev.zone_id:
                    for app in z.appliances:
                        if app["name"].lower() == dev.name.lower():
                            new_state = (dev.status == "active")
                            old_status = bool(app.get("status"))
                            app["status"] = new_state
                            if old_status != new_state:
                                self._dispatch_hardware_for_appliance(app, new_state)
                    self._sync_zone_device_flags(z)
        self._save_state()
        return dev

    def delete_device(self, device_id: str) -> bool:
        if device_id in self._devices:
            dev = self._devices[device_id]
            # Also remove corresponding appliance
            for fl in self._floors.values():
                for z in fl.zones:
                    if z.id == dev.zone_id:
                        z.appliances = [a for a in z.appliances if a["id"] != f"app-{device_id}" and a["name"].lower() != dev.name.lower()]
                        self._normalize_zone_appliances(z)
                        self._sync_zone_device_flags(z)
            del self._devices[device_id]
            self._save_state()
            return True
        return False

    def control_device(self, zone_id: str, device_type: str, state: bool) -> DeviceControlResponse:
        for fl in self._floors.values():
            for z in fl.zones:
                if z.id == zone_id:
                    z.devices[device_type] = state
                    app_type = "ac" if device_type == "hvac" else "light" if device_type == "lighting" else "fan"
                    for app in z.appliances:
                        if app.get("type") == app_type:
                            old_status = bool(app.get("status"))
                            app["status"] = state
                            if state:
                                app["in_room"] = True
                                if app.get("x") is None or app.get("y") is None:
                                    coords = self._default_coords(zone_id, app_type)
                                    app["x"] = coords["x"]
                                    app["y"] = coords["y"]
                            if old_status != state:
                                self._dispatch_hardware_for_appliance(app, state)
                    self._save_state()
                    return DeviceControlResponse(
                        success=True,
                        zone_id=zone_id,
                        device_type=device_type,
                        new_state=state,
                        message=f"{device_type.upper()} in {z.name} updated to {'ON' if state else 'OFF'}",
                    )
        
        return DeviceControlResponse(
            success=False,
            zone_id=zone_id,
            device_type=device_type,
            new_state=state,
            message=f"Zone '{zone_id}' not found",
        )

    def _get_active_demo_layout_name(self) -> str:
        active_id = self._demo_room.get("active_layout_id", "default")
        if active_id == "default":
            return self._demo_room.get("name", "Demo Room")
        for layout in self._demo_room.get("custom_layouts", []):
            if layout.get("id") == active_id:
                return layout.get("name", "Custom Room")
        return self._demo_room.get("name", "Demo Room")

    def _ensure_demo_appliance_hardware(self, app: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        hw = app.get("hardware")
        if isinstance(hw, dict) and hw.get("id") and hw.get("ud_id") and hw.get("switch_no") is not None:
            return hw
        active_id = str(self._demo_room.get("active_layout_id", "default")).strip().lower()
        active_name = re.sub(r"\s+", " ", self._get_active_demo_layout_name().strip().lower())
        app_id = str(app.get("id", "")).strip()
        app_name = re.sub(r"\s+", " ", str(app.get("name", "")).strip().lower())
        mapped = (
            DEMO_LAYOUT_HARDWARE_MAP.get((active_id, app_id))
            or DEMO_LAYOUT_HARDWARE_MAP.get((active_name, app_id))
            or (
                _SCRC3_DEMO_NAME_HARDWARE_MAP.get(app_name)
                if active_id in _SCRC3_DEMO_LAYOUT_KEYS or active_name in _SCRC3_DEMO_LAYOUT_KEYS
                else None
            )
        )
        if mapped:
            app["hardware"] = copy.deepcopy(mapped)
            return app["hardware"]
        return None

    def get_demo_room_status(self, hardware_sync: Optional[Any] = None) -> LabVIEWStatusResponse:
        """Build Demo Room status payload formatted for both UI and LabVIEW HTTP Client VIs."""
        apps = self._demo_room.get("appliances", [])
        for app in apps:
            if isinstance(app, dict):
                self._ensure_demo_appliance_hardware(app)
        lights = [a for a in apps if str(a.get("type", "")).lower() == "light"]
        fans = [a for a in apps if str(a.get("type", "")).lower() == "fan"]
        acs = [a for a in apps if str(a.get("type", "")).lower() == "ac"]

        light1_on = bool(lights[0].get("status")) if len(lights) > 0 else False
        light2_on = bool(lights[1].get("status")) if len(lights) > 1 else False
        fan_on = any(bool(a.get("status")) for a in fans)
        ac_on = any(bool(a.get("status")) for a in acs)

        light_w = sum(int(a.get("power_w") or 100) for a in lights if a.get("status"))
        fan_w = sum(int(a.get("power_w") or 75) for a in fans if a.get("status"))
        ac_w = sum(int(a.get("power_w") or 1500) for a in acs if a.get("status"))
        other_w = sum(
            int(a.get("power_w") or 0)
            for a in apps
            if a.get("status") and str(a.get("type", "")).lower() not in ("light", "fan", "ac")
        )
        total_w = light_w + fan_w + ac_w + other_w
        window_open = any(
            bool(a.get("status")) for a in apps if str(a.get("type", "")).lower() == "window"
        )

        temp_c = 24.0 - (2.0 if ac_on else 0.0) - (0.5 if fan_on else 0.0) - (0.4 if window_open else 0.0)
        humidity_pct = 62 - (6 if ac_on else 0)
        co2_ppm = 612 - (48 if fan_on else 0) - (55 if window_open else 0)
        energy_kwh = round(12.5 + (total_w / 1000.0) * 0.4, 1)

        active_layout_id = self._demo_room.get("active_layout_id", "default")
        custom_layouts = self._demo_room.get("custom_layouts", [])
        layouts = [
            DemoRoomLayoutItem(
                id="default",
                name="Demo Room",
                is_custom=False,
                image_url=None,
            )
        ]
        active_layout_name = "Demo Room"
        active_layout_image: Optional[str] = None
        for layout in custom_layouts:
            lid = layout.get("id")
            if not lid:
                continue
            img_url = f"/demo-room/layouts/{lid}/image"
            layouts.append(
                DemoRoomLayoutItem(
                    id=lid,
                    name=layout.get("name", "Custom Room"),
                    is_custom=True,
                    image_url=img_url,
                )
            )
            if lid == active_layout_id:
                active_layout_name = layout.get("name", "Custom Room")
                active_layout_image = img_url

        return LabVIEWStatusResponse(
            room_id=self._demo_room.get("id", "z-demo-room"),
            room_name=self._demo_room.get("name", "Demo Room"),
            code=self._demo_room.get("code", "DEMO-01"),
            layout_preset=self._demo_room.get("layout_preset", "2d"),
            active_layout_id=active_layout_id,
            active_layout_name=active_layout_name,
            active_layout_image=active_layout_image,
            layouts=layouts,
            light=light1_on,
            light2=light2_on,
            fan=fan_on,
            ac=ac_on,
            light_power_w=light_w,
            fan_power_w=fan_w,
            ac_power_w=ac_w,
            total_power_w=total_w,
            active_count=sum(1 for a in apps if a.get("status")),
            temperature_c=round(temp_c, 1),
            humidity_pct=int(humidity_pct),
            co2_ppm=int(co2_ppm),
            energy_kwh=energy_kwh,
            water_l=245,
            appliances=copy.deepcopy(apps),
            hardware_sync=hardware_sync,
        )

    def _set_demo_channel(self, channel_type: str, target_state: bool) -> List[Dict[str, Any]]:
        hw_results: List[Dict[str, Any]] = []
        for app in self._demo_room.get("appliances", []):
            if str(app.get("type", "")).lower() == channel_type:
                app["status"] = bool(target_state)
                if target_state and not app.get("in_room"):
                    app["in_room"] = True
                    if app.get("x") is None or app.get("y") is None:
                        coords = DEMO_ROOM_DEFAULT_COORDS.get(channel_type, {"x": 340.0, "y": 195.0})
                        app["x"] = coords["x"]
                        app["y"] = coords["y"]
                self._ensure_demo_appliance_hardware(app)
                hw = self._dispatch_hardware_for_appliance(app, bool(target_state))
                if hw is not None:
                    hw_results.append({"appliance_id": app.get("id"), **hw})
        return hw_results

    def control_labview_demo(self, payload: LabVIEWControlRequest) -> LabVIEWStatusResponse:
        """Apply boolean channel updates sent by NI LabVIEW POST.vi or Master Controls."""
        apps = self._demo_room.get("appliances", [])
        lights = [a for a in apps if str(a.get("type", "")).lower() == "light"]
        hw_results: List[Dict[str, Any]] = []
        if payload.all is not None:
            for app in apps:
                app["status"] = bool(payload.all)
                self._ensure_demo_appliance_hardware(app)
                hw = self._dispatch_hardware_for_appliance(app, bool(payload.all))
                if hw is not None:
                    hw_results.append({"appliance_id": app.get("id"), **hw})
        if payload.light is not None:
            hw_results.extend(self._set_demo_channel("light", payload.light))
        if payload.light1 is not None and len(lights) > 0:
            lights[0]["status"] = bool(payload.light1)
            self._ensure_demo_appliance_hardware(lights[0])
            hw = self._dispatch_hardware_for_appliance(lights[0], bool(payload.light1))
            if hw is not None:
                hw_results.append({"appliance_id": lights[0].get("id"), **hw})
        if payload.light2 is not None and len(lights) > 1:
            lights[1]["status"] = bool(payload.light2)
            self._ensure_demo_appliance_hardware(lights[1])
            hw = self._dispatch_hardware_for_appliance(lights[1], bool(payload.light2))
            if hw is not None:
                hw_results.append({"appliance_id": lights[1].get("id"), **hw})
        if payload.fan is not None:
            hw_results.extend(self._set_demo_channel("fan", payload.fan))
        if payload.ac is not None:
            hw_results.extend(self._set_demo_channel("ac", payload.ac))
        if payload.category and payload.state is not None:
            hw_results.extend(self._set_demo_channel(payload.category.strip().lower(), payload.state))
        self._save_state()
        hw_summary = None
        if hw_results:
            hw_summary = {
                "sent": any(r.get("sent") for r in hw_results),
                "ok": all(r.get("ok") for r in hw_results),
                "results": hw_results,
            }
        return self.get_demo_room_status(hardware_sync=hw_summary)

    def update_demo_layout(self, layout_preset: str) -> LabVIEWStatusResponse:
        if layout_preset in ("2d", "3d"):
            self._demo_room["layout_preset"] = layout_preset
            self._save_state()
        return self.get_demo_room_status()

    def add_demo_appliance(
        self,
        dev_type: str,
        x: Optional[float] = None,
        y: Optional[float] = None,
        custom_name: Optional[str] = None,
        power_w: Optional[int] = None,
    ) -> LabVIEWStatusResponse:
        raw_display = (dev_type or "Device").strip()
        raw_type = raw_display.lower()
        alias_map = {
            "hvac": "ac",
            "air conditioner": "ac",
            "fans": "fan",
            "ceiling fan": "fan",
            "lighting": "light",
            "bulb": "light",
            "lights": "light",
            "windows": "window",
            "smart window": "window",
            "doors": "door",
            "smart door": "door",
            "curtains": "curtain",
            "blinds": "curtain",
            "outlet": "plug",
            "socket": "plug",
            "smart plug": "plug",
            "smart tv": "tv",
            "television": "tv",
        }
        slug = re.sub(r"[^a-z0-9]+", "-", raw_type).strip("-") or "custom"
        norm = alias_map.get(raw_type, alias_map.get(slug, slug))
        catalog = {
            "light": ("LD", "Light", 100, {"x": 185.0, "y": 185.0}),
            "fan": ("FN", "Fan", 75, {"x": 335.0, "y": 195.0}),
            "ac": ("AC", "AC", 1500, {"x": 505.0, "y": 58.0}),
            "window": ("WN", "Window", 0, {"x": 265.0, "y": 44.0}),
            "door": ("DR", "Door", 15, {"x": 125.0, "y": 270.0}),
            "tv": ("TV", "Smart TV", 140, {"x": 313.0, "y": 255.0}),
            "curtain": ("CT", "Curtain", 45, {"x": 135.0, "y": 48.0}),
            "plug": ("PL", "Smart Plug", 120, {"x": 495.0, "y": 195.0}),
            "sensor": ("SN", "Sensor", 5, {"x": 140.0, "y": 125.0}),
        }
        clean_words = [w for w in re.split(r"[^a-zA-Z0-9]+", raw_display) if w]
        auto_prefix = (
            "".join(w[0].upper() for w in clean_words[:2])
            if len(clean_words) >= 2
            else (clean_words[0][:2].upper() if clean_words else "DV")
        )
        auto_label = raw_display.title() if raw_display else "Device"
        prefix, base_label, default_power, def_coords = catalog.get(
            norm, (auto_prefix, auto_label, 50, {"x": 340.0, "y": 195.0})
        )
        apps = self._demo_room.get("appliances", [])
        existing_same = [a for a in apps if str(a.get("type", "")).lower() == norm]
        used_nums = set()
        for item in existing_same:
            parts = str(item.get("name", "")).split()
            if parts and parts[-1].isdigit():
                used_nums.add(int(parts[-1]))
        next_num = 1
        while next_num in used_nums:
            next_num += 1
        label = custom_name.strip() if custom_name and custom_name.strip() else f"{base_label} {next_num}"
        final_power = int(power_w) if power_w is not None else default_power
        new_app = {
            "id": f"app-demo-{norm}-{uuid.uuid4().hex[:6]}",
            "device_code": f"{prefix}-{next_num:03d}",
            "name": label,
            "type": norm,
            "type_label": base_label,
            "status": False,
            "power_w": final_power,
            "in_room": True,
            "x": float(x) if x is not None else def_coords["x"],
            "y": float(y) if y is not None else def_coords["y"],
        }
        self._ensure_demo_appliance_hardware(new_app)
        apps.append(new_app)
        self._save_state()
        return self.get_demo_room_status()

    def delete_demo_appliance(self, appliance_id: str) -> LabVIEWStatusResponse:
        apps = self._demo_room.get("appliances", [])
        self._demo_room["appliances"] = [a for a in apps if a.get("id") != appliance_id]
        self._save_state()
        return self.get_demo_room_status()

    def update_demo_placement(
        self, appliance_id: str, req: DemoRoomPlacementRequest
    ) -> Optional[LabVIEWStatusResponse]:
        for app in self._demo_room.get("appliances", []):
            if app.get("id") == appliance_id:
                app_type = str(app.get("type", "")).lower()
                if req.in_room is not None:
                    app["in_room"] = bool(req.in_room)
                    if not req.in_room:
                        app["x"] = None
                        app["y"] = None
                        app["status"] = False
                if app.get("in_room"):
                    if req.x is not None:
                        app["x"] = float(req.x)
                    if req.y is not None:
                        app["y"] = float(req.y)
                    if app.get("x") is None or app.get("y") is None:
                        coords = DEMO_ROOM_DEFAULT_COORDS.get(app_type, {"x": 340.0, "y": 195.0})
                        app["x"] = coords["x"]
                        app["y"] = coords["y"]
                hw_sync = None
                if req.status is not None:
                    app["status"] = bool(req.status)
                    self._ensure_demo_appliance_hardware(app)
                    hw_sync = self._dispatch_hardware_for_appliance(app, bool(req.status))
                self._save_state()
                return self.get_demo_room_status(hardware_sync=hw_sync)
        return None

    def toggle_demo_appliance(
        self, appliance_id: str, status: Optional[bool] = None
    ) -> Optional[LabVIEWStatusResponse]:
        for app in self._demo_room.get("appliances", []):
            if app.get("id") == appliance_id:
                app_type = str(app.get("type", "")).lower()
                next_state = (not bool(app.get("status"))) if status is None else bool(status)
                app["status"] = next_state
                if next_state and not app.get("in_room"):
                    app["in_room"] = True
                    if app.get("x") is None or app.get("y") is None:
                        coords = DEMO_ROOM_DEFAULT_COORDS.get(app_type, {"x": 340.0, "y": 195.0})
                        app["x"] = coords["x"]
                        app["y"] = coords["y"]
                self._ensure_demo_appliance_hardware(app)
                hw_sync = self._dispatch_hardware_for_appliance(app, next_state)
                self._save_state()
                return self.get_demo_room_status(hardware_sync=hw_sync)
        return None

    def reset_demo_room(self) -> LabVIEWStatusResponse:
        starter = self._default_demo_appliances()
        self._demo_room["appliances"] = starter
        self._sync_active_demo_layout_storage()
        self._save_state()
        return self.get_demo_room_status()

    def add_demo_custom_layout(
        self,
        name: str,
        layout_data: bytes,
        layout_extension: str,
        include_starter_devices: bool = True,
    ) -> LabVIEWStatusResponse:
        self._sync_active_demo_layout_storage()
        layout_id = f"layout-{uuid.uuid4().hex[:8]}"
        filename = f"{layout_id}.{layout_extension}"
        DEMO_LAYOUTS_DIR.mkdir(parents=True, exist_ok=True)
        (DEMO_LAYOUTS_DIR / filename).write_bytes(layout_data)

        starter_apps = self._default_demo_appliances() if include_starter_devices else []
        custom_entry = {
            "id": layout_id,
            "name": name.strip() or "Custom Room",
            "image_filename": filename,
            "appliances": copy.deepcopy(starter_apps),
        }
        self._demo_room.setdefault("custom_layouts", []).append(custom_entry)
        self._demo_room["active_layout_id"] = layout_id
        self._demo_room["appliances"] = starter_apps
        self._save_state()
        return self.get_demo_room_status()

    def get_demo_layout_image_path(self, layout_id: str) -> Optional[Path]:
        for layout in self._demo_room.get("custom_layouts", []):
            if layout.get("id") == layout_id and layout.get("image_filename"):
                filename = Path(layout["image_filename"])
                if filename.name != layout["image_filename"] or filename.suffix.lstrip(".").lower() not in ROOM_LAYOUT_EXTENSIONS:
                    return None
                path = DEMO_LAYOUTS_DIR / filename
                return path if path.is_file() else None
        return None

    def select_demo_layout(self, layout_id: str) -> Optional[LabVIEWStatusResponse]:
        self._sync_active_demo_layout_storage()
        if layout_id == "default":
            self._demo_room["active_layout_id"] = "default"
            default_apps = self._demo_room.get("default_appliances")
            self._demo_room["appliances"] = copy.deepcopy(
                default_apps if isinstance(default_apps, list) else self._default_demo_appliances()
            )
            self._save_state()
            return self.get_demo_room_status()

        for layout in self._demo_room.get("custom_layouts", []):
            if layout.get("id") == layout_id:
                self._demo_room["active_layout_id"] = layout_id
                saved_apps = layout.get("appliances")
                self._demo_room["appliances"] = copy.deepcopy(
                    saved_apps if isinstance(saved_apps, list) else self._default_demo_appliances()
                )
                self._save_state()
                return self.get_demo_room_status()
        return None

    def rename_demo_custom_layout(self, layout_id: str, new_name: str) -> Optional[LabVIEWStatusResponse]:
        clean = (new_name or "").strip()
        if not clean or layout_id == "default":
            return None
        for layout in self._demo_room.get("custom_layouts", []):
            if layout.get("id") == layout_id:
                layout["name"] = clean
                self._save_state()
                return self.get_demo_room_status()
        return None

    def delete_demo_custom_layout(self, layout_id: str) -> Optional[LabVIEWStatusResponse]:
        if layout_id == "default":
            return None
        custom_layouts = self._demo_room.get("custom_layouts", [])
        target = next((l for l in custom_layouts if l.get("id") == layout_id), None)
        if not target:
            return None
        self._demo_room["custom_layouts"] = [l for l in custom_layouts if l.get("id") != layout_id]
        if target.get("image_filename"):
            img_path = DEMO_LAYOUTS_DIR / Path(target["image_filename"]).name
            img_path.unlink(missing_ok=True)
        if self._demo_room.get("active_layout_id") == layout_id:
            self._demo_room["active_layout_id"] = "default"
            default_apps = self._demo_room.get("default_appliances")
            self._demo_room["appliances"] = copy.deepcopy(
                default_apps if isinstance(default_apps, list) else self._default_demo_appliances()
            )
        self._save_state()
        return self.get_demo_room_status()


building_service = BuildingService()
