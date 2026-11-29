# Soundtrack for Kafli 1, "Heimaey 1973": narration + music (ducked under the voice, out for the prediction pause)
# + sound effects pinned to the picture (each effect's measured energy peak, or a named second of the file, lands on
# its frame), mastered to -14 LUFS / -1 dBTP at 48 kHz, exactly the picture's length. Modelled on audio/mix.py (the
# Geysir short), but no frame number is written here: every time comes from a cue id or a shot id in
# out/kafli01/shots.json (re-exported from the chapter's sources when missing or stale) or from a word in
# src/kaflar/kafli01/words.json, so a new voice take moves every effect, the ducking and the pause with its words.
# Sample-exact offline mix (numpy); the same inputs give a byte-identical wav.
# Usage: python3 audio/kafli01_mix.py [out.wav]   (default public/audio/kafli01-mix.wav)
import glob
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np

SR, FPS = 48000, 30
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
sys.path.insert(0, P("tools"))
from voice import word_at  # noqa: E402  (`text#nth`, normalised as src/shared/timing.ts)

SHOTS = P("out/kafli01/shots.json")
WORDS = P("src/kaflar/kafli01/words.json")
VOICE = P("hljod/kafli01/voice.wav")
MUSIC = P("public/audio/music/kafli01.mp3")
SFX = P("public/audio/sfx")
OUT = P("public/audio/kafli01-mix.wav")
EXPORT = ["npx", "tsx", "tools/export_shots.ts"]
MUSIC_REC = P("hljod/kafli01/music.json")
SOURCES = (sorted(glob.glob(P("src/kaflar/kafli01/*.ts"))) + sorted(glob.glob(P("src/shared/**/*.ts"), recursive=True))
           + [WORDS, P("tools/export_shots.ts")])

db = lambda d: 10 ** (d / 20)
fr = lambda f: int(round(f / FPS * SR))  # frame -> sample (exact for whole frames: 1600 samples each)


def n_samples(total: int, fps: int = FPS, sr: int = SR) -> int:
    """the picture's length in samples"""
    return round(total / fps * sr)


def ensure_shots(path=SHOTS) -> dict:
    """shots.json, re-exported with `npx tsx tools/export_shots.ts` when it is missing or older than its sources"""
    path = str(path)
    missing = [s for s in SOURCES if not os.path.exists(s)]
    if missing:
        raise SystemExit(f"shots.json cannot be checked or rebuilt: missing {', '.join(missing)}")
    if not os.path.exists(path) or os.path.getmtime(path) < max(os.path.getmtime(s) for s in SOURCES):
        try:
            subprocess.run(EXPORT + [path], cwd=ROOT, check=True, capture_output=True, text=True)
        except OSError as e:
            why = str(e)
        except subprocess.CalledProcessError as e:
            why = "\n".join((e.stderr or "").strip().splitlines()[-8:]) or f"exit status {e.returncode}"
        else:
            why = None
        if why is not None:
            raise SystemExit(f"{path} is missing or older than the chapter's sources and could not be rebuilt:\n{why}\n"
                             "Run `npx tsx tools/export_shots.ts` from natturufraedi/, then mix again.")
    with open(path) as f:
        return json.load(f)


def load(path) -> np.ndarray:
    """any audio file as mono float32 at 48 kHz"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


# ---------------- the effects, pinned to the picture ----------------
# measured energy peaks (seconds into each file) from the Freesound manifest
with open(P(SFX, "audio-manifest.json")) as _f:
    PEAKS = {a["file"]: a["analysis"]["energy_peak_seconds"] for a in json.load(_f)["assets"]}

POP, SPLASH, BUBBLES, TICK, THUMP = "fs-321163.mp3", "fs-442773.mp3", "fs-539823.mp3", "fs-418896.mp3", "fs-683031.mp3"
WOOSH, RISER, IMPACT, SHIMMER, PLUNGE, SWOOSH = "fs-683096.mp3", "fs-503813.mp3", "fs-754564.mp3", "fs-714565.mp3", "fs-786514.mp3", "fs-632763.mp3"
RUMBLE, QUAKE, STEAM, HOSE, HORN, WAVES, WIND, CHEER = (
    "fs-184313.mp3", "fs-222521.mp3", "fs-365071.mp3", "fs-675571.mp3", "fs-441223.mp3", "fs-384359.mp3", "fs-525292.mp3", "fs-333404.mp3")


def fx(at, name, gain, df=0, skip=None, pin=None, until=None, dur=None, fin=0.0, fout=0.05, bed=False):
    """One effect. `at` = "cue:<id>", "shot:<id>" or "word:<text>#<nth>" (append "/b" for its end);
    df = frames after it. The file plays from `skip` seconds (default its start); second `pin` of the file lands on
    the frame (default: `skip` when given, else the file's energy peak). It stops at the anchor `until`, after `dur`
    seconds, or at the file's end, with linear fades of `fin` / `fout` seconds. A `bed` (an ambience under the
    words) ducks under the voice; the hits do not."""
    return dict(at=at, name=name, gain=gain, df=df, skip=skip, pin=pin, until=until, dur=dur, fin=fin, fout=fout, bed=bed)


EFFECTS = [
    # rows 1-2, the hook: hoses spray the lava wall, which hisses and rumbles; "BRUNASLÖNGUR?!" slams with the flash
    fx("shot:1", HOSE, -3, skip=0.4, until="shot:3", fin=0.25, fout=0.5, bed=True),
    fx("shot:1", RUMBLE, -17, skip=0.5, until="shot:3", fin=0.4, fout=0.5, bed=True),
    fx("shot:1", STEAM, -4, df=6),
    fx("shot:2", STEAM, -4, df=4),
    fx("cue:slam-hose", WOOSH, -11, df=-3),
    fx("cue:slam-hose", IMPACT, -9),
    fx("cue:slam-hose", SPLASH, -12),
    # rows 3-8, the 1973 night: winter wind over the sleeping town, the date, the clock ticking into the tear
    fx("shot:3", WIND, -12, skip=15.0, until="shot:4", fin=0.5, fout=0.6, bed=True),
    fx("cue:badge-jan", POP, -12),
    fx("cue:badge-clock", TICK, -13, until="cue:burst-bumm", fout=0.03),
    # BÚMM: the ground tears open (white flash + burst), then the eruption rumbles on under the flight
    fx("cue:burst-bumm", RISER, -8, df=-1),
    fx("cue:burst-bumm", IMPACT, -5, skip=0.55, pin=PEAKS[IMPACT]),  # swells trimmed: "nótt" stays clear
    fx("cue:burst-bumm", QUAKE, -10, skip=0.7, dur=1.4, fin=0.01, fout=0.9),  # the crack starts on the flash
    fx("cue:burst-bumm", RUMBLE, -15, skip=6.0, until="shot:10", fin=0.8, fout=1.0, bed=True),
    fx("shot:7", HORN, -19, df=6, skip=1.9, dur=4.6, fout=1.2),  # the boats leave the harbour
    fx("shot:9", BUBBLES, -6, skip=0.25, until="shot:10", fin=0.3, fout=0.4, bed=True),  # the lava creeps on
    # row 9, the stakes board: harbour, fish, town crossed out
    fx("cue:stakes", SWOOSH, -11),
    fx("cue:x-hofn", THUMP, -11),
    fx("cue:x-fiskur", THUMP, -11),
    fx("cue:x-baer", THUMP, -12),
    # rows 10-21, the explanation in the stofa and on the boards
    fx("word:af#0", POP, -12, df=-2),  # "AF HVERJU?" on its field
    fx("cue:map", SWOOSH, -11),
    fx("cue:map-rift", PLUNGE, -16),
    fx("cue:plates", SWOOSH, -11),
    fx("cue:plates-apart", RUMBLE, -18, skip=2.0, dur=2.4, fin=0.3, fout=0.8, bed=True),
    fx("cue:slam-2cm", POP, -7),
    fx("cue:toe", POP, -12),
    fx("cue:lamp", SWOOSH, -11),
    fx("cue:lamp-rise", BUBBLES, -8, skip=0.25, dur=3.0, fin=0.2, fout=0.6),
    fx("cue:lamp-in", BUBBLES, -10, skip=1.5, dur=2.5, fin=0.2, fout=0.6),
    fx("cue:tag-lettari", POP, -12),
    fx("cue:tag-berg", POP, -12),
    fx("cue:tag-vax", POP, -12),
    fx("word:slökktuð#0", HOSE, -6, df=-2, skip=1.0, dur=1.0, fin=0.05, fout=0.4),  # Kári's imaginary "PSSSS!"
    fx("shot:20", BUBBLES, -8, skip=0.25, until="cue:slam-1000", fin=0.3, fout=0.3, bed=True),  # the front bubbles
    fx("shot:20", RUMBLE, -18, skip=12.0, until="shot:21", fin=0.4, fout=0.5, bed=True),
    fx("cue:slam-1000", POP, -6),
    fx("cue:cool", SWOOSH, -11),
    # STORKNAR: after the silent pause the drop lands (cool-snap + 5 frames), the kvika snaps to rock, the
    # thermometer plunges. The impact starts at its peak (its swell trimmed) so nothing sounds inside the pause.
    fx("cue:cool-snap", IMPACT, -7, df=5, skip=0.55, pin=PEAKS[IMPACT]),
    fx("cue:cool-snap", STEAM, -2, df=5, skip=0.6, fin=0.01),  # the hiss rises from the landing into its burst
    fx("cue:cool-snap", QUAKE, -15, df=5, skip=0.7, dur=1.4, fin=0.01, fout=0.8),  # the kvika cracks into rock
    fx("cue:cool-snap", PLUNGE, -13, df=6),
    fx("cue:cool-rock", THUMP, -12),
    # rows 22-26, the fight and the win: the pump ship's hoses, six million tonnes, the wall, the boat home
    fx("shot:23", HOSE, -2, skip=3.0, until="shot:24", fin=0.3, fout=0.2, bed=True),
    fx("shot:23", STEAM, -5, df=10),
    fx("cue:badge-months", POP, -12),
    fx("cue:slam-6m", POP, -7),
    fx("cue:slam-6m", SPLASH, -13),
    fx("shot:24", HOSE, 0, skip=6.0, until="shot:25", fout=0.4, bed=True),
    fx("shot:24", STEAM, -4, df=8),
    fx("word:storknar#1", STEAM, -4),  # the front cools into a wall
    fx("shot:25", RUMBLE, -18, skip=18.0, until="shot:26", fin=0.4, fout=0.6, bed=True),
    fx("cue:slam-100m", POP, -6),
    fx("shot:27", HORN, -19, skip=9.6, until="shot:28", fout=0.8),
    fx("cue:stamp-saved", THUMP, -7),
    fx("cue:stamp-saved", CHEER, -18, df=12),
    # rows 27-31, today: the new land, the storm breakers, the last word
    fx("cue:slam-area", POP, -7, df=1, skip=0.27, pin=PEAKS[POP]),  # swells trimmed and one frame on: they start
    fx("cue:slam-area", SHIMMER, -12, df=1, skip=0.7, pin=PEAKS[SHIMMER]),  # after the soft "um" before "þrjú"
    fx("shot:30", WAVES, -10, df=20, skip=7.707 - 20 / FPS, pin=7.707, until="shot:31", fin=0.1, fout=0.5),  # from the cut
    fx("shot:30", WIND, -16, skip=17.0, until="shot:31", fin=0.4, fout=0.5, bed=True),
    fx("shot:32", WIND, -18, skip=24.0, until="shot:32/b", fin=0.6, fout=0.8, bed=True),  # Eldfell over the town
    fx("word:lið#0/b", SHIMMER, -13, skip=0.65, pin=PEAKS[SHIMMER]),  # the button, after the last word (swell trimmed)
]


def anchor_frame(ref: str, meta: dict, words: list) -> int:
    kind, key = ref.split(":", 1)
    key, _, edge = key.partition("/")
    if kind == "word" and edge in ("", "b"):
        return math.floor(word_at(words, key)["end" if edge else "start"] * FPS + 0.5)  # Math.round, as frameOf
    hit = [r for r in meta.get({"cue": "cues", "shot": "shots"}.get(kind, ""), []) if str(r["id"]) == key]
    if len(hit) != 1 or edge not in ("", "b"):
        raise KeyError(f"no {ref} in shots.json")
    return hit[0][edge or "a"]


def sfx_events(meta: dict, words: list) -> list:
    """every effect as {"file", "gain", "dur", "at" (sample where `pin` lands), "start" (first sample played), "skip",
    "fin", "fout", "bed"}; dur is the played length in seconds (None: to the file's end)"""
    out = []
    for e in EFFECTS:
        at = fr(anchor_frame(e["at"], meta, words) + e["df"])
        skip = e["skip"] or 0.0
        pin = e["pin"] if e["pin"] is not None else (e["skip"] if e["skip"] is not None else PEAKS[e["name"]])
        start = at - round((pin - skip) * SR)
        dur = e["dur"]
        if e["until"]:
            dur = (fr(anchor_frame(e["until"], meta, words)) - start) / SR
            if dur <= 0:
                raise ValueError(f"{e['name']} at {e['at']} ends before it starts ({e['until']})")
        out.append(dict(file=e["name"], gain=e["gain"], dur=dur, at=at, start=start, skip=skip, fin=e["fin"], fout=e["fout"], bed=e["bed"]))
    return out


_CACHE: dict = {}


def place(events: list, n: int) -> np.ndarray:
    """the effects summed into one bus of n samples"""
    bus = np.zeros(n, np.float64)
    cache = _CACHE
    for e in events:
        x = cache.get(e["file"])
        if x is None:
            x = cache[e["file"]] = load(os.path.join(SFX, e["file"]))
        x = x[round(e["skip"] * SR):].astype(np.float64)
        if e["dur"] is not None:
            x = x[: round(e["dur"] * SR)]
        x = x.copy()
        k = round(e["fin"] * SR)
        if 0 < k < len(x):
            x[:k] *= np.linspace(0, 1, k)
        k = round(e["fout"] * SR)
        if 0 < k < len(x):
            x[-k:] *= np.linspace(1, 0, k)
        s, t = e["start"], e["start"] + len(x)
        a, b = max(0, s), min(n, t)
        if a < b:
            bus[a:b] += x[a - s: b - s] * db(e["gain"])
    return bus


# ---------------- the prediction pause and the music ----------------
def frame_rms(x: np.ndarray, w: int = SR // 100) -> np.ndarray:
    k = len(x) // w
    return np.sqrt((x[: k * w].astype(np.float64).reshape(k, w) ** 2).mean(axis=1))


def pause_window(meta: dict, voice: np.ndarray) -> tuple:
    """(s0, s1) samples: from where the voice falls silent after "kólnar?" (the longest run of 10 ms frames under
    -40 dBFS between the cue cool-hover and the cue cool-snap) to the STORKNAR sting (cue cool-snap)"""
    cue = {c["id"]: c for c in meta["cues"]}
    a, b = fr(cue["cool-hover"]["a"]), fr(cue["cool-snap"]["a"])
    w = SR // 100
    quiet = frame_rms(voice[a:b], w) < db(-40)
    best, run, i0 = (0, 0), 0, 0
    for i, q in enumerate(quiet):
        run = run + 1 if q else 0
        if run == 1:
            i0 = i
        if run > best[1] - best[0]:
            best = (i0, i0 + run)
    if best[1] - best[0] < 50:
        raise ValueError("no prediction pause (>= 0.5 s of silence) between cool-hover and cool-snap")
    return a + best[0] * w, b


def movavg(x: np.ndarray, w: int) -> np.ndarray:
    """centred moving average via cumulative sums (O(N)), as audio/mix.py"""
    c = np.cumsum(np.concatenate([[0.0], x.astype(np.float64)]))
    i = np.arange(len(x))
    lo, hi = np.clip(i - w // 2, 0, len(x)), np.clip(i + w // 2 + 1, 0, len(x))
    return (c[hi] - c[lo]) / np.maximum(1, hi - lo)


# the music's level (audio/mix.py: -11 dB for a music file 2 dB louder) and how far it drops while the voice speaks
MUSIC_DB, DUCK_DB = -8.0, -9.0
BED_DUCK_DB = -6.0  # how far the ambience beds drop while the voice speaks
HIT_DUCK_DB, ATTACK = -6.0, 0.04  # the hits keep their first 40 ms, then their bodies tuck this far under the voice


def duck_curve(voice: np.ndarray, n: int, depth: float) -> np.ndarray:
    """sidechain from the voice envelope (50 ms RMS over -38 dBFS, 250 ms hold, 120 ms glide), as audio/mix.py"""
    v = np.zeros(n)
    v[: min(n, len(voice))] = voice[:n]
    env = np.sqrt(movavg(v ** 2, int(0.05 * SR)))
    active = movavg((env > db(-38)).astype(np.float64), int(0.25 * SR)) > 0.01
    return movavg(np.where(active, db(depth), 1.0), int(0.12 * SR))


def music_gain(n: int, meta: dict, voice: np.ndarray) -> np.ndarray:
    """the music's gain per sample: its level, ducked under the voice, faded in and out at the ends, gone from
    the end of "kólnar?" until the STORKNAR sting and back in after it"""
    g = np.full(n, db(MUSIC_DB)) * duck_curve(voice, n, DUCK_DB)
    s0, s1 = pause_window(meta, voice)
    down, up = int(0.35 * SR), int(0.6 * SR)
    g[s0 - down: s0] *= np.linspace(1, 0, down)
    g[s0: s1] = 0.0
    g[s1: s1 + up] *= np.linspace(0, 1, up)
    g[: fr(6)] *= np.linspace(0, 1, fr(6))
    g[n - fr(30):] *= np.linspace(1, 0, fr(30))
    return g


def hit_gain(events: list, voice: np.ndarray, n: int) -> np.ndarray:
    """the hits' gain: ducked under the voice like the beds, except around each hit's attack (a 15 ms glide up to
    50 ms before its landing point, held to ATTACK after it, a 30 ms glide down), so the hit still lands, its body
    never covers a word, and the gain never jumps"""
    pre, att, rise, rel = SR // 20, round(ATTACK * SR), SR // 66, SR // 33
    shape = np.concatenate([np.linspace(0, 1, rise, endpoint=False), np.ones(pre + att), np.linspace(1, 0, rel)])
    keep = np.zeros(n)
    for e in events:
        lo = e["at"] - pre - rise
        s, t = max(0, lo), min(n, lo + len(shape))
        if s < t:
            keep[s:t] = np.maximum(keep[s:t], shape[s - lo: t - lo])
    return np.maximum(duck_curve(voice, n, HIT_DUCK_DB), keep)


def music_record() -> dict:
    with open(MUSIC_REC) as f:
        return json.load(f)


def check_music(meta: dict, words: list) -> None:
    """the music was generated with its sections on shot and cue boundaries (music.json); stop when they moved"""
    moved = []
    for sec in music_record()["sections"]:
        now = anchor_frame(sec["at"], meta, words)
        if now != sec["frame"]:
            moved.append(f"{sec['name']} ({sec['at']}): frame {sec['frame']} -> {now}")
    if moved:
        raise SystemExit("The music's sections no longer match the picture:\n  " + "\n  ".join(moved) + "\n"
                         "Regenerate the music from the plan in hljod/kafli01/music.json (or consciously update its "
                         "section frames), then mix again.")


def music_track(n: int, words: list, meta: dict) -> np.ndarray:
    """the take as generated, with its warm callback carried to the end: from the bar line where the take begins to
    wind down, the two bars before it (music.json callback_loop, a bar-aligned slice of the same section, key and
    tempo) loop with a one-beat linear crossfade at each seam, fading out from the last word ("lið") to the end"""
    x = load(MUSIC).astype(np.float64)
    lp = music_record()["callback_loop"]
    a, L, xf = round(lp["from_s"] * SR), round(lp["length_s"] * SR), round(lp["xfade_s"] * SR)
    j = a + L  # the join: the slice repeats from the bar line where it ends, so each seam continues the music
    cycle = x[a:j].copy()
    ramp = np.linspace(0, 1, xf)
    cycle[:xf] = x[a: a + xf] * ramp + x[j: j + xf] * (1 - ramp)
    y = fit(x, n)
    y[j:] = np.tile(cycle, -(-(n - j) // L))[: n - j]
    f0 = fr(anchor_frame("word:lið#0", meta, words))
    y[f0:] *= np.linspace(1, 0, n - f0)
    return y


def hush(n: int, window: tuple) -> np.ndarray:
    """1 everywhere but the pause window (20 ms in, 5 ms out): no effect tail rings into the silence"""
    s0, s1 = window
    h, e, u = np.ones(n), SR // 50, SR // 200
    h[s0 - e: s0] = np.linspace(1, 0, e)
    h[s0: s1] = 0.0
    h[s1: s1 + u] = np.linspace(0, 1, u)
    return h


# ---------------- master ----------------
def ebur128(x: np.ndarray) -> tuple:
    """(integrated LUFS, true peak dBTP) of the mono signal as written: dual-mono stereo"""
    run = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                          "-af", "pan=stereo|c0=c0|c1=c0,ebur128=peak=true", "-f", "null", "-"],
                         input=x.astype("<f4").tobytes(), capture_output=True)
    err = run.stderr.decode(errors="replace")
    if run.returncode != 0 or "Summary:" not in err:
        raise RuntimeError(f"ffmpeg ebur128 failed (exit {run.returncode}):\n" + "\n".join(err.strip().splitlines()[-8:]))
    s = err[err.rindex("Summary:"):]
    i = float(s.split("I:")[1].split()[0])
    tp = float(s.split("True peak:")[1].split("Peak:")[1].split()[0])
    return i, tp


def sliding_min(x: np.ndarray, r: int) -> np.ndarray:
    """min over [i-r, i+r] (van Herk / Gil-Werman, O(N))"""
    k, n = 2 * r + 1, len(x)
    pad = np.concatenate([np.full(r, np.inf), x, np.full(r + (-(n + 2 * r)) % k, np.inf)]).reshape(-1, k)
    pre = np.minimum.accumulate(pad, axis=1).ravel()
    suf = np.minimum.accumulate(pad[:, ::-1], axis=1)[:, ::-1].ravel()
    return np.minimum(suf[:n], pre[k - 1: k - 1 + n])


def limit(x: np.ndarray, ceiling_db: float, r: int = SR // 100) -> np.ndarray:
    """look-ahead peak limiter: the gain each sample needs, held over +-r and glided over +-r, so it never lets a
    sample over the ceiling and never steps"""
    need = np.minimum(1.0, db(ceiling_db) / np.maximum(np.abs(x), 1e-12))
    return x * movavg(sliding_min(need, r), 2 * r)


def quantise(x: np.ndarray) -> np.ndarray:
    return np.clip(np.round(x * 32767), -32768, 32767) / 32767


def master(x: np.ndarray, target: float = -14.0, tp_max: float = -1.0) -> tuple:
    """gain to `target` LUFS, then limit until the true peak sits under `tp_max` (deterministic iterations)"""
    i0, _ = ebur128(x)
    gain, ceiling = target - i0, -1.5
    for _ in range(8):
        y = quantise(limit(x * db(gain), ceiling))
        i, tp = ebur128(y)
        if abs(i - target) <= 0.2 and tp <= tp_max - 0.05:
            return y, i0, i, tp
        gain += target - i
        if tp > tp_max - 0.05:
            ceiling -= tp - (tp_max - 0.05) + 0.1
    raise RuntimeError(f"master did not converge: {i:.2f} LUFS, {tp:.2f} dBTP")


def write(path: str, x: np.ndarray) -> None:
    """16-bit dual-mono stereo wav, written directly (no encoder metadata, so the bytes depend on the samples only)"""
    pcm = np.round(np.repeat(x, 2) * 32767).astype("<i2")
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def fit(x: np.ndarray, n: int) -> np.ndarray:
    """x cut or zero-padded to n samples, as float64"""
    y = np.zeros(n)
    y[: min(n, len(x))] = x[:n]
    return y


def music_stem(n: int, meta: dict, words: list, voice: np.ndarray) -> np.ndarray:
    """the music as mixed"""
    return music_track(n, words, meta) * music_gain(n, meta, voice)


def sfx_stem(n: int, meta: dict, words: list, voice: np.ndarray) -> np.ndarray:
    """the effects as mixed: beds ducked under the voice, hits ducked after their attacks, nothing in the pause"""
    events = sfx_events(meta, words)
    beds = place([e for e in events if e["bed"]], n) * duck_curve(voice, n, BED_DUCK_DB)
    hit = [e for e in events if not e["bed"]]
    hits = place(hit, n) * hit_gain(hit, voice, n)
    return (beds + hits) * hush(n, pause_window(meta, voice))


def mix(meta: dict, words: list) -> tuple:
    check_music(meta, words)
    n = n_samples(meta["total"])
    voice = load(VOICE)
    full = fit(voice, n) + music_stem(n, meta, words, voice) + sfx_stem(n, meta, words, voice)
    return master(full), sfx_events(meta, words), pause_window(meta, voice)


def main(argv: list) -> int:
    out = argv[1] if len(argv) > 1 else OUT
    meta = ensure_shots()
    with open(WORDS) as f:
        words = json.load(f)
    (y, i0, i, tp), events, (s0, s1) = mix(meta, words)
    write(out, y)
    print(f"{out}: {len(y)} samples ({len(y) / SR:.4f} s, TOTAL {meta['total']}), {len(events)} effects, "
          f"pre-master {i0:.1f} LUFS -> {i:.1f} LUFS, {tp:.1f} dBTP; music out {s0 / SR:.3f}-{s1 / SR:.3f} s")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
