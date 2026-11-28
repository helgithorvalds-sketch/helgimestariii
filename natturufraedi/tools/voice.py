#!/usr/bin/env python3
"""ElevenLabs narration for one chapter folder (hljod/kafliNN), generalised from the Geysir short's voice/tts.py.

Usage: voice.py <folder> narration              write <folder>/narration.txt from handrit/kafli-NN.md (no API call)
       voice.py <folder> <n>                    narration.txt, then take-<n>.mp3 + take-<n>.align.json (costs quota)
       voice.py <folder> pick <n> <words.json>  take n -> voice.wav (atempo, 48 kHz mono), voice.mp3 and words.json

narration.txt is always rewritten from the script's Raddtexti (handrit_check.raddtexti) and never edited by hand.
A take is never overwritten: each one costs about 1.5k characters of the month's quota.
"""
import base64
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.request

TOOLS = pathlib.Path(__file__).resolve().parent
ROOT = TOOLS.parent
sys.path.insert(0, str(TOOLS))
from align_to_words import write_words  # noqa: E402
from handrit_check import check, raddtexti  # noqa: E402

VOICE_ID = "vuKNwSXHmXUQ2BKzoJCH"  # "Íslensk kennslurödd (kona)", the user's teacher voice
MODEL = "eleven_v4"
LANG = "is"
TEMPO = 1.12  # generated at speed 1.0, then ffmpeg atempo; word times are divided by this
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "speed": 1.0}  # as the Geysir takes
FPS = 30
TAIL = 18  # frames after the last word, as Task 7's TOTAL = frameOf(last word end) + 18
URL = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps?output_format=mp3_44100_128"


def handrit_for(folder: str | os.PathLike) -> pathlib.Path:
    """hljod/kafli01 -> handrit/kafli-01.md"""
    m = re.fullmatch(r"kafli(\d{2})", pathlib.Path(folder).resolve().name)
    if not m:
        raise ValueError(f"not a chapter folder (hljod/kafliNN): {folder}")
    return ROOT / "handrit" / f"kafli-{m.group(1)}.md"


def write_narration(folder: str | os.PathLike) -> str:
    """Writes <folder>/narration.txt = the script's Raddtexti; refuses a script the checker rejects."""
    md = handrit_for(folder)
    errs = check(str(md))
    if errs:
        raise SystemExit(f"{md}: " + "; ".join(errs))
    text = raddtexti(str(md))
    pathlib.Path(folder).mkdir(parents=True, exist_ok=True)
    (pathlib.Path(folder) / "narration.txt").write_text(text + "\n", encoding="utf-8")
    return text


def tts(text: str) -> dict:
    body = {"text": text, "model_id": MODEL, "language_code": LANG, "voice_settings": SETTINGS}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
    try:
        return json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code} {e.read()[:500].decode(errors='replace')}")


def _write(path: pathlib.Path, data: bytes) -> None:
    part = path.with_name(path.name + ".part")
    part.write_bytes(data)
    os.replace(part, path)


def take(folder: str | os.PathLike, n: int) -> None:
    folder = pathlib.Path(folder)
    mp3, align = folder / f"take-{n}.mp3", folder / f"take-{n}.align.json"
    if mp3.exists() or align.exists():
        raise SystemExit(f"{mp3} already exists; a new take needs a new number")
    text = write_narration(folder)
    print(f"take {n}: {len(text)} characters, voice {VOICE_ID}, {MODEL}, {LANG}")
    d = tts(text)
    _write(mp3, base64.b64decode(d["audio_base64"]))
    meta = {k: d.get(k) for k in ("alignment", "normalized_alignment")}
    meta["request"] = {"voice_id": VOICE_ID, "model_id": MODEL, "language_code": LANG,
                       "voice_settings": SETTINGS, "text": text}
    _write(align, json.dumps(meta, ensure_ascii=False).encode())
    a = d.get("alignment") or {}
    print(mp3, "chars", len(a.get("characters", [])), "end", (a.get("character_end_times_seconds") or [0])[-1])


def duration(path: str | os.PathLike) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def pick(folder: str | os.PathLike, n: int, words_path: str | os.PathLike) -> None:
    folder = pathlib.Path(folder)
    mp3, wav, out = folder / f"take-{n}.mp3", folder / "voice.wav", folder / "voice.mp3"
    ff = ["ffmpeg", "-y", "-v", "error"]
    subprocess.run(ff + ["-i", str(mp3), "-af", f"atempo={TEMPO}", "-ar", "48000", "-ac", "1", str(wav)], check=True)
    subprocess.run(ff + ["-i", str(wav), "-b:a", "192k", str(out)], check=True)
    pathlib.Path(words_path).parent.mkdir(parents=True, exist_ok=True)
    words = write_words(str(folder / f"take-{n}.align.json"), str(words_path), TEMPO)
    dur = duration(wav)
    last = round(words[-1]["end"] * FPS)
    print(f"{wav}: {dur:.3f} s = {round(dur * FPS)} frames; {len(words)} words, last word ends at frame {last}, "
          f"TOTAL = {last} + {TAIL} = {last + TAIL}")


def main(argv: list[str]) -> int:
    usage = "\n".join(__doc__.strip().splitlines()[2:5])
    if len(argv) == 2 and argv[1] == "narration":
        text = write_narration(argv[0])
        print(f"{argv[0]}/narration.txt: {len(text)} characters")
    elif len(argv) == 2 and argv[1].isdigit():
        take(argv[0], int(argv[1]))
    elif len(argv) == 4 and argv[1] == "pick" and argv[2].isdigit():
        pick(argv[0], int(argv[2]), argv[3])
    else:
        print(usage)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
