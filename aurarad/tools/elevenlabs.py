"""What tools/voice.py and tools/music.py share about the ElevenLabs API: its address, the proxy's key header, one
request with the error made readable, and the account's character_count, read before and after every paid call
(Global Constraints). The counter lags a call by about a minute, so credits_after reads it again until it moves."""
import json
import time
import urllib.error
import urllib.request

API = "https://api.elevenlabs.io/v1"
HEADERS = {"xi-api-key": "proxy-injected"}  # the proxy puts the real key in
POLLS, POLL_S = 8, 15.0  # how long to wait for character_count to move after a call


def request(req: urllib.request.Request, timeout: float):
    try:
        return urllib.request.urlopen(req, timeout=timeout)
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code} {e.read()[:500].decode(errors='replace')}")


def credits() -> int:
    """this month's character_count (GET /v1/user/subscription); costs nothing"""
    with request(urllib.request.Request(f"{API}/user/subscription", headers=HEADERS), 60) as r:
        return int(json.load(r)["character_count"])


def credits_after(before: int, read=credits) -> int:
    """character_count once it has moved past `before` (it lags the call), or the last reading"""
    now = before
    for _ in range(POLLS):
        time.sleep(POLL_S)
        now = read()
        if now != before:
            break
    return now
