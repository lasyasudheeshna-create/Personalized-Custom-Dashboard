import json
import logging
import os
import urllib.error
import urllib.request
from typing import Any, Dict, Optional

logger = logging.getLogger(__name__)

DEFAULT_FETURTLES_URL = "http://10.4.21.219:8611/api/feturtles/devices/execute"


class FeturtlesService:
    """Client for dispatching OnOff hardware execution commands to the Feturtles API."""

    def __init__(self, execute_url: Optional[str] = None, timeout_seconds: float = 3.0):
        self.execute_url = execute_url or os.getenv("FETURTLES_API_URL", DEFAULT_FETURTLES_URL)
        self.timeout_seconds = timeout_seconds

    def build_on_off_payload(
        self,
        device_id: str,
        ud_id: str,
        switch_no: int,
        state: bool,
    ) -> Dict[str, Any]:
        return {
            "intent": "action.entities.EXEC",
            "payload": {
                "params": {"_state": bool(state)},
                "command": "action.devices.commands.OnOff",
                "device": {
                    "id": str(device_id),
                    "customData": {
                        "switch_no": int(switch_no),
                        "ud_id": str(ud_id),
                    },
                },
            },
        }

    def execute_on_off(
        self,
        device_id: str,
        ud_id: str,
        switch_no: int,
        state: bool,
    ) -> Dict[str, Any]:
        payload = self.build_on_off_payload(
            device_id=device_id,
            ud_id=ud_id,
            switch_no=switch_no,
            state=state,
        )
        body = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            self.execute_url,
            data=body,
            method="POST",
            headers={
                "accept": "*/*",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout_seconds) as resp:
                raw = resp.read().decode("utf-8", errors="replace")
                try:
                    parsed = json.loads(raw) if raw else None
                except json.JSONDecodeError:
                    parsed = raw
                logger.info(
                    "Feturtles execute succeeded (%s) for device=%s switch=%s state=%s",
                    resp.status,
                    device_id,
                    switch_no,
                    state,
                )
                return {
                    "sent": True,
                    "ok": 200 <= resp.status < 300,
                    "status_code": resp.status,
                    "url": self.execute_url,
                    "request": payload,
                    "response": parsed,
                }
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            logger.warning(
                "Feturtles HTTP error %s for device=%s switch=%s: %s",
                exc.code,
                device_id,
                switch_no,
                err_body,
            )
            return {
                "sent": True,
                "ok": False,
                "status_code": exc.code,
                "url": self.execute_url,
                "request": payload,
                "error": err_body or str(exc),
            }
        except Exception as exc:
            logger.warning(
                "Feturtles request failed for device=%s switch=%s: %s",
                device_id,
                switch_no,
                exc,
            )
            return {
                "sent": False,
                "ok": False,
                "status_code": None,
                "url": self.execute_url,
                "request": payload,
                "error": str(exc),
            }


feturtles_service = FeturtlesService()
