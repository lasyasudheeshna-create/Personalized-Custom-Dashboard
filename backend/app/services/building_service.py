import copy
import json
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

BUILDING_STATE_FILE = Path(__file__).resolve().parent.parent / "data" / "building_state.json"
ROOM_LAYOUTS_DIR = BUILDING_STATE_FILE.parent / "room_layouts"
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

        self._load_state()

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
        except Exception:
            pass

    def _save_state(self) -> None:
        """Persist current building floor/zone/appliance state to JSON."""
        try:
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


building_service = BuildingService()
