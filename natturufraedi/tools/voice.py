#!/usr/bin/env python3
"""ElevenLabs narration for one chapter folder (hljod/kafliNN), generalised from the Geysir short's voice/tts.py.

Usage: voice.py <folder> narration              write <folder>/narration.txt from handrit/kafli-NN.md (no API call)
       voice.py <folder> <n>                    handrit_check --strict, narration.txt, then take-<n>.mp3 +
                                                take-<n>.align.json (costs quota)
       voice.py <folder> pick <n> <words.json> [--pause-after <word>#<nth> <seconds>]...
                                                take n -> voice.wav (atempo, 48 kHz mono), voice.mp3 and words.json
       voice.py <folder> pick                   the same again from <folder>/pick.json

narration.txt is always rewritten from the script's Raddtexti (handrit_check.raddtexti) and never edited by hand.
A take is never overwritten: each one costs about 530 characters of the month's quota. Before paying, take runs the
script through handrit_check --strict (estimated over the chapter's cap: refused), and it logs character_count before
and after the call. The API's response is saved first, with the exact text sent, as take-<n>.response.json
(git-ignored); take-<n>.mp3 and take-<n>.align.json are then written as .part files and renamed together, and the
response is deleted. After a kill, the same take number finishes from the saved response and its text without paying.

pick resolves every --pause-after and checks TOTAL (frameOf(last word end) + tail, at most the chapter's cap) before it
writes voice.wav, voice.mp3, words.json or pick.json, so a typo or an over-long take leaves the last good pick
untouched. fps, tail, tempo and the caps come from pipeline.json: maxTotal (2700), or maxTotalBy for the chapter the
folder names (Ruling 29: 3000 for kafli05, kafli07 and kafli09).

--pause-after splices digital silence into voice.wav after a word (addressed as wordAt does: normalised text and
nth occurrence), at the quietest point between the word's last letter and the next word, and moves every later
time in words.json by exactly the inserted samples. pick writes the pauses and splices to <folder>/pick.json.
"""
import base64
import json
import math
import os
import pathlib
import re
import subprocess
import sys
import urllib.request
import wave

import numpy as np

TOOLS = pathlib.Path(__file__).resolve().parent
ROOT = TOOLS.parent
sys.path.insert(0, str(TOOLS))
from align_to_words import dump_words, speech_ends, words_from_alignment  # noqa: E402
from elevenlabs import HEADERS, credits, credits_after, request  # noqa: E402
from handrit_check import check, max_total, raddtexti  # noqa: E402

PIPELINE = json.loads((ROOT / "pipeline.json").read_text(encoding="utf-8"))
VOICE_ID = "vuKNwSXHmXUQ2BKzoJCH"  # "Íslensk kennslurödd (kona)", the user's teacher voice
MODEL = "eleven_v4"
LANG = "is"
TEMPO = PIPELINE["tempo"]  # generated at speed 1.0, then ffmpeg atempo; word times are divided by this
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "speed": 1.0}  # as the Geysir takes
FPS = PIPELINE["fps"]
TAIL = PIPELINE["tail"]  # frames after the last word: TOTAL = frameOf(last word end) + TAIL
MIN_TOTAL, MAX_TOTAL = 1800, PIPELINE["maxTotal"]  # 60–90 s; a chapter in maxTotalBy has its own cap (max_total)
SR = 48000
FADE = 0.004  # seconds of fade on each side of a splice
URL = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}/with-timestamps?output_format=mp3_44100_128"


def chapter_of(folder: str | os.PathLike) -> str | None:
    """hljod/kafli05 -> "05"; None for a folder that is not a chapter's"""
    m = re.fullmatch(r"kafli(\d{2})", pathlib.Path(folder).resolve().name)
    return m.group(1) if m else None


def handrit_for(folder: str | os.PathLike) -> pathlib.Path:
    """hljod/kafli01 -> handrit/kafli-01.md"""
    nn = chapter_of(folder)
    if nn is None:
        raise ValueError(f"not a chapter folder (hljod/kafliNN): {folder}")
    return ROOT / "handrit" / f"kafli-{nn}.md"


def write_narration(folder: str | os.PathLike, strict: bool = False) -> str:
    """Writes <folder>/narration.txt = the script's Raddtexti; refuses a script the checker (strict: --strict)
    rejects."""
    md = handrit_for(folder)
    errs = check(str(md), strict)
    if errs:
        raise SystemExit(f"{md}: " + "; ".join(errs))
    text = raddtexti(str(md))
    pathlib.Path(folder).mkdir(parents=True, exist_ok=True)
    (pathlib.Path(folder) / "narration.txt").write_text(text + "\n", encoding="utf-8")
    return text


def tts(text: str) -> dict:
    body = {"text": text, "model_id": MODEL, "language_code": LANG, "voice_settings": SETTINGS}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={**HEADERS, "Content-Type": "application/json"})
    with request(req, 300) as r:
        return json.load(r)


def _part(path: pathlib.Path, data: bytes) -> pathlib.Path:
    """data written to <path>.part (renamed into place by the caller once everything is written)"""
    part = path.with_name(path.name + ".part")
    part.write_bytes(data)
    return part


def take(folder: str | os.PathLike, n: int) -> None:
    folder = pathlib.Path(folder)
    mp3, align = folder / f"take-{n}.mp3", folder / f"take-{n}.align.json"
    raw = folder / f"take-{n}.response.json"
    if (mp3.exists() or align.exists()) and not raw.exists():
        raise SystemExit(f"{mp3} already exists; a new take needs a new number")
    if raw.exists():  # paid for already: finish from the response and the exact text it was made from
        saved = json.loads(raw.read_text(encoding="utf-8"))
        text, d = saved["text"], saved["response"]
        print(f"take {n}: finishing from {raw} (no API call)")
    else:
        text = write_narration(folder, strict=True)
        print(f"take {n}: {len(text)} characters, voice {VOICE_ID}, {MODEL}, {LANG}")
        before = credits()
        print(f"character_count before: {before}")
        d = tts(text)
        saved = {"text": text, "credits_before": before, "response": d}
        os.replace(_part(raw, json.dumps(saved, ensure_ascii=False).encode()), raw)  # the paid response, before all else
        after = credits_after(before, credits)
        print(f"character_count after: {after} (cost {after - before})")
    meta = {k: d.get(k) for k in ("alignment", "normalized_alignment")}
    meta["request"] = {"voice_id": VOICE_ID, "model_id": MODEL, "language_code": LANG,
                       "voice_settings": SETTINGS, "text": text}
    parts = [(_part(mp3, base64.b64decode(d["audio_base64"])), mp3),
             (_part(align, json.dumps(meta, ensure_ascii=False).encode()), align)]
    for part, final in parts:
        os.replace(part, final)
    raw.unlink()
    a = d.get("alignment") or {}
    print(mp3, "chars", len(a.get("characters", [])), "end", (a.get("character_end_times_seconds") or [0])[-1])


def duration(path: str | os.PathLike) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out)


def norm(w: str) -> str:
    """As src/shared/timing.ts: lowercase, keeping only a-z, Icelandic letters and digits."""
    return re.sub(r"[^a-záéíóúýþæöð0-9]", "", w.lower())


def word_at(words: list[dict], ref: str) -> dict:
    """`<text>#<nth>` (nth defaults to 0) -> the nth word whose normalised text equals the normalised text."""
    text, _, nth = ref.partition("#")
    nth = int(nth or 0)
    hits = [w for w in words if norm(w["word"]) == norm(text)]
    if nth >= len(hits):
        raise ValueError(f"word not found: {text}#{nth}")
    return hits[nth]


def _frame_rms(x: np.ndarray, sr: int, frame: float = 0.01) -> tuple[np.ndarray, int]:
    m = max(1, int(sr * frame))
    k = len(x) // m
    f = x[:k * m].astype(np.float64).reshape(k, m)
    return np.sqrt((f ** 2).mean(axis=1)), m


def quietest_point(x: np.ndarray, sr: int, a: float, b: float, win: float = 0.02) -> int:
    """Sample index between a and b (seconds) where the energy over `win` is lowest; on a tie (true digital
    silence) the middle of the longest tied stretch."""
    h = max(1, int(win * sr / 2))
    i0, i1 = max(int(round(a * sr)), h), min(int(round(b * sr)), len(x) - h)
    if i1 <= i0:
        return min(max(int(round(a * sr)), 0), len(x))
    e = np.convolve(x[i0 - h:i1 + h].astype(np.float64) ** 2, np.ones(2 * h + 1), mode="valid")[:i1 - i0]
    low = np.flatnonzero(e <= e.min() + 1e-9)
    runs = np.split(low, np.flatnonzero(np.diff(low) > 1) + 1)
    best = max(runs, key=len)
    return i0 + int(best[len(best) // 2])


def insert_silence(x: np.ndarray, at: int, n: int, fade: int) -> np.ndarray:
    """x with n zero samples inserted before index `at`; the `fade` samples on each side ramp to and from zero."""
    before, after = x[:at].copy(), x[at:].copy()
    f = min(fade, len(before), len(after))
    if f:
        before[-f:] = np.round(before[-f:] * np.linspace(1.0, 0.0, f, endpoint=False)).astype(x.dtype)
        after[:f] = np.round(after[:f] * np.linspace(0.0, 1.0, f, endpoint=False)).astype(x.dtype)
    return np.concatenate([before, np.zeros(n, dtype=x.dtype), after])


def shift_words(words: list[dict], at: float, seconds: float) -> list[dict]:
    """Every word time at or after `at` (seconds) moves by `seconds`; earlier times stay. Returns new dicts."""
    keys = ("start", "end", "speech_end")
    return [{k: (v + seconds if k in keys and v >= at else v) for k, v in w.items()} for w in words]


def quiet_run(x: np.ndarray, sr: int, at: int, db: float = -40.0) -> tuple[float, float]:
    """The silence (10 ms frames under `db` dBFS RMS) around sample `at`, as (start, end) seconds."""
    rms, m = _frame_rms(x, sr)
    quiet = rms < 32768 * 10 ** (db / 20)
    k = min(at // m, len(quiet) - 1)
    a = b = k
    while a > 0 and quiet[a - 1]:
        a -= 1
    while b < len(quiet) and quiet[b]:
        b += 1
    return a * m / sr, b * m / sr


def pause_after(x: np.ndarray, sr: int, words: list[dict], ref: str, seconds: float):
    """Splices `seconds` of digital silence after the word `ref`. Returns (samples, words, splice record)."""
    w = word_at(words, ref)
    a = w.get("speech_end", w["end"])
    b = words[w["i"] + 1]["start"] if w["i"] + 1 < len(words) else len(x) / sr
    at = quietest_point(x, sr, a, b)
    n, fade = round(seconds * sr), round(FADE * sr)
    splice = {"after": ref, "at_sample": at, "samples": n, "sample_rate": sr, "fade": fade}
    return insert_silence(x, at, n, fade), shift_words(words, at / sr, n / sr), splice


def read_wav(path: str | os.PathLike) -> tuple[np.ndarray, int]:
    with wave.open(str(path)) as w:
        if w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise ValueError(f"{path}: expected 16-bit mono")
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").copy(), w.getframerate()


def write_wav(path: str | os.PathLike, x: np.ndarray, sr: int) -> None:
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(x.astype("<i2").tobytes())


def total_frames(words: list[dict]) -> int:
    """TOTAL as story.ts makes it: Math.round(last word end x fps) + TAIL, the end as words.json stores it (to the ms)"""
    return math.floor(round(words[-1]["end"], 3) * FPS + 0.5) + TAIL


def pick(folder: str | os.PathLike, n: int, words_path: str | os.PathLike,
         pauses: list[tuple[str, float]] = ()) -> None:
    """take n -> voice.wav, voice.mp3, words.json and pick.json: all of it worked out and checked first (every pause
    word found, TOTAL within MIN_TOTAL and the chapter's max_total), then written as .part files and renamed into
    place"""
    folder = pathlib.Path(folder)
    words_path = pathlib.Path(words_path)
    mp3, wav, out = folder / f"take-{n}.mp3", folder / "voice.wav", folder / "voice.mp3"
    finals = [wav, out, words_path, folder / "pick.json"]
    parts = [f.with_name(f.name + ".part") for f in finals]
    ff = ["ffmpeg", "-y", "-v", "error"]
    try:
        subprocess.run(ff + ["-i", str(mp3), "-af", f"atempo={TEMPO}", "-ar", str(SR), "-ac", "1", "-f", "wav", str(parts[0])],
                       check=True)
        alignment = json.loads((folder / f"take-{n}.align.json").read_text(encoding="utf-8"))["alignment"]
        words = [{**w, "speech_end": e}
                 for w, e in zip(words_from_alignment(alignment, TEMPO), speech_ends(alignment, TEMPO))]
        splices = []
        if pauses:
            x, sr = read_wav(parts[0])
            for ref, seconds in pauses:
                y, words, splice = pause_after(x, sr, words, ref, seconds)
                before, after = quiet_run(x, sr, splice["at_sample"]), quiet_run(y, sr, splice["at_sample"])
                x = y
                splices.append(splice)
                print(f"pause after {ref}: splice at {splice['at_sample'] / sr:.3f} s, +{splice['samples']} samples; "
                      f"silence {before[1] - before[0]:.2f} s -> {after[1] - after[0]:.2f} s")
            write_wav(parts[0], x, sr)
        total = total_frames(words)
        last = total - TAIL
        dur = duration(parts[0])
        print(f"{wav}: {dur:.3f} s = {round(dur * FPS)} frames; {len(words)} words, last word ends at frame {last}, "
              f"TOTAL = {last} + {TAIL} = {total}")
        cap = max_total(chapter_of(folder))
        if not MIN_TOTAL <= total <= cap:
            raise SystemExit(f"TOTAL {total} is outside {MIN_TOTAL}–{cap} frames ({MIN_TOTAL // FPS}–{cap // FPS} s) "
                             f"for {folder.resolve().name}; nothing was written")
        # every check has passed: write the rest, then put all four in place
        subprocess.run(ff + ["-i", str(parts[0]), "-b:a", "192k", "-f", "mp3", str(parts[1])], check=True)
        words_path.parent.mkdir(parents=True, exist_ok=True)
        dump_words(words, str(parts[2]))
        resolved = words_path.resolve()
        rel = resolved.relative_to(ROOT) if resolved.is_relative_to(ROOT) else resolved
        record = {"take": n, "words": str(rel), "pause_after": [[r, s] for r, s in pauses], "splices": splices}
        parts[3].write_text(json.dumps(record, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        for part, final in zip(parts, finals):
            os.replace(part, final)
    finally:
        for part in parts:
            part.unlink(missing_ok=True)


def _pick_args(folder: str, args: list[str]) -> tuple[int, str, list[tuple[str, float]]]:
    if not args:
        rec = json.loads((pathlib.Path(folder) / "pick.json").read_text(encoding="utf-8"))
        return rec["take"], str(ROOT / rec["words"]), [(r, float(s)) for r, s in rec["pause_after"]]
    if len(args) < 2 or not args[0].isdigit():
        raise ValueError("pick <n> <words.json>")
    pauses, rest = [], args[2:]
    while rest:
        if len(rest) < 3 or rest[0] != "--pause-after":
            raise ValueError("--pause-after <word>#<nth> <seconds>")
        pauses.append((rest[1], float(rest[2])))
        rest = rest[3:]
    return int(args[0]), args[1], pauses


def main(argv: list[str]) -> int:
    usage = "\n".join(__doc__.strip().splitlines()[2:8])
    if len(argv) == 2 and argv[1] == "narration":
        text = write_narration(argv[0])
        print(f"{argv[0]}/narration.txt: {len(text)} characters")
    elif len(argv) == 2 and argv[1].isdigit():
        take(argv[0], int(argv[1]))
    elif len(argv) >= 2 and argv[1] == "pick":
        try:
            n, words_path, pauses = _pick_args(argv[0], argv[2:])
        except (ValueError, FileNotFoundError) as e:
            print(f"{e}\n{usage}")
            return 2
        pick(argv[0], n, words_path, pauses)
    else:
        print(usage)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
