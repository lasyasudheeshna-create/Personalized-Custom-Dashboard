import tempfile
import unittest
import importlib
from pathlib import Path
from unittest.mock import patch

from app.schemas.building import CreateRoomRequest

building_service_module = importlib.import_module("app.services.building_service")
SVG_PLAN = (
    b'<svg viewBox="0 0 20 20" version="1.1" '
    b'xmlns="http://www.w3.org/2000/svg" '
    b'desc="Created with imagetracer.js version 1.2.6">'
    b'<path fill="rgb(56,189,248)" stroke="rgb(56,189,248)" '
    b'stroke-width="0" opacity="1" d="M0 0L20 20Z"/></svg>'
)


class BuildingRoomCreationTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.state_file = Path(self.temp_dir.name) / "building_state.json"
        self.layout_dir = Path(self.temp_dir.name) / "room_layouts"
        self.state_file_patch = patch.object(
            building_service_module, "BUILDING_STATE_FILE", self.state_file
        )
        self.layout_dir_patch = patch.object(
            building_service_module, "ROOM_LAYOUTS_DIR", self.layout_dir
        )
        self.state_file_patch.start()
        self.layout_dir_patch.start()
        self.service = building_service_module.BuildingService()

    def tearDown(self):
        self.layout_dir_patch.stop()
        self.state_file_patch.stop()
        self.temp_dir.cleanup()

    def test_created_room_has_no_devices_and_persists_its_layout(self):
        room = self.service.add_room(
            CreateRoomRequest(name="SCRC Room 7"),
            layout_data=SVG_PLAN,
            layout_extension="svg",
        )

        self.assertEqual(room.appliances, [])
        self.assertEqual(room.occupancy, 0)
        self.assertEqual((room.x, room.y), (800.0, 40.0))
        self.assertEqual(self.service.get_floor_details("floor-1").width, 1180.0)

        reloaded = building_service_module.BuildingService()
        floor = reloaded.get_floor_details("floor-1")
        restored_room = next(zone for zone in floor.zones if zone.id == room.id)
        self.assertEqual(restored_room.name, "SCRC Room 7")
        self.assertEqual(restored_room.appliances, [])
        self.assertEqual(restored_room.layout_format, "svg")
        self.assertEqual(
            reloaded.get_room_layout_path(room.id).read_bytes(),
            SVG_PLAN,
        )

    def test_duplicate_room_name_is_rejected(self):
        self.service.add_room(
            CreateRoomRequest(name="SCRC Room 7"),
            layout_data=SVG_PLAN,
            layout_extension="svg",
        )

        with self.assertRaises(ValueError):
            self.service.add_room(
                CreateRoomRequest(name="scrc room 7"),
                layout_data=SVG_PLAN,
                layout_extension="svg",
            )

    def test_failed_persistence_rolls_back_room_and_floor_dimensions(self):
        with patch.object(self.service, "_save_state", side_effect=RuntimeError("disk unavailable")):
            with self.assertRaises(RuntimeError):
                self.service.add_room(
                    CreateRoomRequest(name="SCRC Room 7"),
                    layout_data=SVG_PLAN,
                    layout_extension="svg",
                )

        floor = self.service.get_floor_details("floor-1")
        self.assertEqual(len(floor.zones), 4)
        self.assertEqual(floor.width, 800.0)
        self.assertEqual(list(self.layout_dir.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
