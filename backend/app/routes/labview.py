import xml.etree.ElementTree as ET
from pathlib import Path
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from app.schemas.labview import (
    DemoRoomAddDeviceRequest,
    DemoRoomLayoutRenameRequest,
    DemoRoomLayoutRequest,
    DemoRoomPlacementRequest,
    DemoRoomToggleRequest,
    LabVIEWControlRequest,
    LabVIEWStatusResponse,
)
from app.services.building_service import building_service

router = APIRouter(tags=["Demo Room & LabVIEW"])

MAX_DEMO_LAYOUT_BYTES = 10 * 1024 * 1024
DEMO_LAYOUT_MEDIA_TYPES = {
    "png": "image/png",
    "jpg": "image/jpeg",
    "webp": "image/webp",
    "svg": "image/svg+xml",
}


def _is_safe_svg_layout(content: bytes) -> bool:
    upper = content.upper()
    if b"<!DOCTYPE" in upper or b"<!ENTITY" in upper or b"<SCRIPT" in upper or b"<FOREIGNOBJECT" in upper:
        return False
    try:
        root = ET.fromstring(content)
    except (ET.ParseError, LookupError, ValueError):
        return False
    tag_name = root.tag.split("}")[-1].lower()
    if tag_name != "svg":
        return False
    for elem in root.iter():
        local_tag = elem.tag.split("}")[-1].lower()
        if local_tag in {"script", "foreignobject", "iframe", "object", "embed"}:
            return False
        for attr_name, attr_val in elem.attrib.items():
            clean_attr = attr_name.split("}")[-1].lower()
            if clean_attr.startswith("on") or "javascript:" in str(attr_val).lower():
                return False
    return True


def _detect_layout_extension(content_type: str, filename: str, content: bytes) -> str | None:
    ext_hint = Path(filename or "").suffix.lower().lstrip(".")
    ct = (content_type or "").lower()
    if content.startswith(b"\x89PNG\r\n\x1a\n") and (ct in {"image/png", "application/octet-stream", ""} or ext_hint == "png"):
        return "png"
    if content.startswith(b"\xff\xd8\xff") and (ct in {"image/jpeg", "image/jpg", "application/octet-stream", ""} or ext_hint in {"jpg", "jpeg"}):
        return "jpg"
    if content[:4] == b"RIFF" and content[8:12] == b"WEBP" and (ct in {"image/webp", "application/octet-stream", ""} or ext_hint == "webp"):
        return "webp"
    if (ct == "image/svg+xml" or ext_hint == "svg") and _is_safe_svg_layout(content):
        return "svg"
    return None


@router.get("/labview/status", response_model=LabVIEWStatusResponse)
@router.get("/demo-room", response_model=LabVIEWStatusResponse)
def get_labview_status():
    """Return Demo Room state and channels for UI and NI LabVIEW HTTP Client VIs."""
    return building_service.get_demo_room_status()


@router.post("/labview/control", response_model=LabVIEWStatusResponse)
def control_labview_channels(payload: LabVIEWControlRequest):
    """Update Demo Room channels from LabVIEW POST.vi or Dashboard Master Controls."""
    return building_service.control_labview_demo(payload)


@router.post("/labview/reset", response_model=LabVIEWStatusResponse)
@router.post("/demo-room/reset", response_model=LabVIEWStatusResponse)
def reset_labview_demo():
    """Restore default Demo Room layout & device states."""
    return building_service.reset_demo_room()


@router.put("/demo-room/layout", response_model=LabVIEWStatusResponse)
def update_demo_layout(payload: DemoRoomLayoutRequest):
    """Persist selected Demo Room view preset (2d / 3d)."""
    return building_service.update_demo_layout(payload.layout_preset)


@router.post("/demo-room/appliances", response_model=LabVIEWStatusResponse)
def add_demo_appliance(payload: DemoRoomAddDeviceRequest):
    """Add any supported device type (light, fan, ac, window, door, tv, curtain, plug, sensor) to Demo Room."""
    return building_service.add_demo_appliance(
        dev_type=payload.type,
        x=payload.x,
        y=payload.y,
        custom_name=payload.name,
        power_w=payload.power_w,
    )


@router.put("/demo-room/appliances/{appliance_id}/placement", response_model=LabVIEWStatusResponse)
def update_demo_placement(appliance_id: str, payload: DemoRoomPlacementRequest):
    """Place, move, or remove a Demo Room device on the 2D layout."""
    res = building_service.update_demo_placement(appliance_id, payload)
    if res is None:
        raise HTTPException(status_code=404, detail=f"Demo device '{appliance_id}' not found")
    return res


@router.post("/demo-room/appliances/{appliance_id}/toggle", response_model=LabVIEWStatusResponse)
def toggle_demo_appliance(appliance_id: str, payload: DemoRoomToggleRequest = DemoRoomToggleRequest()):
    """Toggle a single Demo Room appliance ON/OFF."""
    res = building_service.toggle_demo_appliance(appliance_id, payload.status)
    if res is None:
        raise HTTPException(status_code=404, detail=f"Demo device '{appliance_id}' not found")
    return res


@router.delete("/demo-room/appliances/{appliance_id}", response_model=LabVIEWStatusResponse)
def delete_demo_appliance(appliance_id: str):
    """Remove an added Demo Room appliance."""
    return building_service.delete_demo_appliance(appliance_id)


@router.post("/demo-room/layouts/upload", response_model=LabVIEWStatusResponse, status_code=201)
async def upload_demo_layout(
    layout_file: UploadFile = File(...),
    name: str = Form(""),
    include_starter_devices: bool = Form(True),
):
    """Upload a PNG/JPG/WebP/SVG floor plan file and activate it in Demo Room."""
    content = await layout_file.read(MAX_DEMO_LAYOUT_BYTES + 1)
    if len(content) > MAX_DEMO_LAYOUT_BYTES:
        raise HTTPException(status_code=413, detail="Layout file must be 10 MB or smaller")
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded layout file is empty")

    extension = _detect_layout_extension(
        layout_file.content_type or "",
        layout_file.filename or "",
        content,
    )
    if extension is None:
        raise HTTPException(
            status_code=415,
            detail="Choose a valid PNG, JPG, WebP, or SVG layout image file",
        )

    fallback_name = Path(layout_file.filename or "Custom Layout").stem.replace("_", " ").replace("-", " ").strip()
    clean_name = (name or "").strip() or (fallback_name.title() if fallback_name else "Custom Room")
    return building_service.add_demo_custom_layout(
        name=clean_name,
        layout_data=content,
        layout_extension=extension,
        include_starter_devices=include_starter_devices,
    )


@router.get("/demo-room/layouts/{layout_id}/image")
def get_demo_layout_image(layout_id: str):
    """Serve the image file for an uploaded custom Demo Room layout."""
    layout_path = building_service.get_demo_layout_image_path(layout_id)
    if not layout_path:
        raise HTTPException(status_code=404, detail=f"Layout image '{layout_id}' not found")
    extension = layout_path.suffix.lstrip(".").lower()
    media_type = DEMO_LAYOUT_MEDIA_TYPES.get(extension, "application/octet-stream")
    return FileResponse(layout_path, media_type=media_type, headers={"Cache-Control": "no-store"})


@router.put("/demo-room/layouts/{layout_id}/select", response_model=LabVIEWStatusResponse)
def select_demo_layout(layout_id: str):
    """Switch active Demo Room layout (built-in 'default' or custom layout id)."""
    res = building_service.select_demo_layout(layout_id)
    if res is None:
        raise HTTPException(status_code=404, detail=f"Demo layout '{layout_id}' not found")
    return res


@router.put("/demo-room/layouts/{layout_id}/rename", response_model=LabVIEWStatusResponse)
def rename_demo_layout(layout_id: str, payload: DemoRoomLayoutRenameRequest):
    """Rename an uploaded custom Demo Room layout."""
    clean_name = payload.name.strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Layout name cannot be empty")
    res = building_service.rename_demo_custom_layout(layout_id, clean_name)
    if res is None:
        raise HTTPException(status_code=404, detail=f"Custom layout '{layout_id}' not found")
    return res


@router.delete("/demo-room/layouts/{layout_id}", response_model=LabVIEWStatusResponse)
def delete_demo_layout(layout_id: str):
    """Delete a custom uploaded Demo Room layout."""
    res = building_service.delete_demo_custom_layout(layout_id)
    if res is None:
        raise HTTPException(status_code=404, detail=f"Custom layout '{layout_id}' not found")
    return res
