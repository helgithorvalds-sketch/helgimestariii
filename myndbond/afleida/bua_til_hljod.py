# -*- coding: utf-8 -*-
"""Les handritið inn með ElevenLabs og vistar mp3 + tímastimpla fyrir hvern bút.

Keyrsla:  python bua_til_hljod.py            (sleppir bútum sem eru til)
          python bua_til_hljod.py --allt     (les allt inn aftur)

Lykillinn kemur úr ELEVENLABS_API_KEY (eða er settur inn af proxy).
"""
import base64
import json
import os
import sys
import urllib.request
from pathlib import Path

from handrit import BUTAR

ROD = os.environ.get("ELEVENLABS_VOICE_ID", "vuKNwSXHmXUQ2BKzoJCH")  # Íslensk kennslurödd (kona)
MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_v4")
MAPPA = Path(__file__).parent / "hljod"
MAPPA.mkdir(exist_ok=True)


def lesa_inn(lykill: str, texti: str, fyrri: str | None, naesti: str | None) -> None:
    url = (f"https://api.elevenlabs.io/v1/text-to-speech/{ROD}/with-timestamps"
           "?output_format=mp3_44100_128")
    gogn = {
        "text": texti,
        "model_id": MODEL,
        "language_code": "is",
        "voice_settings": {"stability": 0.6, "similarity_boost": 0.8, "speed": 0.92},
    }
    if fyrri:
        gogn["previous_text"] = fyrri
    if naesti:
        gogn["next_text"] = naesti
    beidni = urllib.request.Request(
        url, data=json.dumps(gogn).encode(), method="POST",
        headers={"Content-Type": "application/json",
                 "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy")})
    with urllib.request.urlopen(beidni, timeout=300) as svar:
        nidurstada = json.load(svar)
    (MAPPA / f"{lykill}.mp3").write_bytes(base64.b64decode(nidurstada["audio_base64"]))
    rodun = nidurstada.get("normalized_alignment") or nidurstada["alignment"]
    (MAPPA / f"{lykill}.json").write_text(
        json.dumps({"texti": texti, "rodun": nidurstada["alignment"],
                    "stodlud_rodun": rodun}, ensure_ascii=False))


def main() -> None:
    allt = "--allt" in sys.argv
    adeins = [a for a in sys.argv[1:] if not a.startswith("--")]
    for i, (lykill, texti) in enumerate(BUTAR):
        if adeins and lykill not in adeins:
            continue
        if not allt and not adeins and (MAPPA / f"{lykill}.mp3").exists():
            continue
        fyrri = BUTAR[i - 1][1] if i > 0 else None
        naesti = BUTAR[i + 1][1] if i + 1 < len(BUTAR) else None
        print("Les inn:", lykill, flush=True)
        lesa_inn(lykill, texti, fyrri, naesti)


if __name__ == "__main__":
    main()
