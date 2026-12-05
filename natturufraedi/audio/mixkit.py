# The soundtrack engine of every chapter: narration + music (ducked under the voice, out for the prediction pause)
# + sound effects pinned to the picture (each effect's measured energy peak, or a named second of the file, lands on
# its frame), mastered to -14 LUFS / -1 dBTP at 48 kHz, exactly the picture's length. A chapter's
# audio/kafliNN_mix.py holds only its data, a Chapter (effects, beds, music sections, pause pair, music loop), and
# calls run(CH). No frame number is written in either: every time comes from a cue id or a shot id in
# out/kafliNN/shots.json (re-exported from the chapter's sources when missing or stale) or from a word in
# src/kaflar/kafliNN/words.json, so a new voice take moves every effect, the ducking and the pause with its words.
# Moved from audio/kafli01_mix.py (Chapter 1's mix through it is byte-identical). Modelled on audio/mix.py (the
# Geysir short, the frozen reference). Sample-exact offline mix (numpy); the same inputs give a byte-identical wav.
import dataclasses
import glob
import hashlib
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "pipeline.json")) as _f:
    PIPELINE = json.load(_f)
SR, FPS = 48000, PIPELINE["fps"]
sys.path.insert(0, os.path.join(ROOT, "tools"))
from voice import word_at  # noqa: E402  (`text#nth`, normalised as src/shared/timing.ts)

EXPORT = ["npx", "tsx", "tools/export_shots.ts"]  # + <composition> <out.json>

db = lambda d: 10 ** (d / 20)
fr = lambda f: int(round(f / FPS * SR))  # frame -> sample (exact for whole frames: 1600 samples each)


@dataclasses.dataclass(frozen=True)
class Chapter:
    """One chapter's sound, as data. Anchors are "cue:<id>", "shot:<id>" or "word:<text>#<nth>" ("/b": its end)."""
    nn: str  # "01": every path is built from it
    effects: list  # the hits, fx(...) rows: each keeps its attack, then tucks under the voice
    music_sections: list  # [{"name", "at", "frame"}]: the boundaries the music was generated on (chosen_take(nn))
    beds: list  # the ambiences under the words, fx(...) rows: ducked under the voice
    pause: tuple[str, str] | None  # (cue the question holds on, cue of the reveal): music and effects out between;
    # each a cue id, or a "cue:<id>" / "shot:<id>" anchor (a question with no cue of its own names its shot)
    loop: dict | None  # {"from_s", "length_s", "xfade_s"}: that slice of the music, looped to the end
    root: str = ROOT  # the project the paths are under (a test seam)

    def path(self, *parts: str) -> str:
        return os.path.join(self.root, *parts)

    @property
    def comp(self) -> str:
        return f"Kafli{self.nn}"

    @property
    def shots_path(self) -> str:
        return self.path(f"out/kafli{self.nn}/shots.json")

    @property
    def words_path(self) -> str:
        return self.path(f"src/kaflar/kafli{self.nn}/words.json")

    @property
    def voice_path(self) -> str:
        return self.path(f"hljod/kafli{self.nn}/voice.wav")

    @property
    def music_path(self) -> str:
        return self.path(f"public/audio/music/kafli{self.nn}.mp3")

    @property
    def music_json(self) -> str:
        return self.path(f"hljod/kafli{self.nn}/music.json")

    @property
    def mix_path(self) -> str:
        return self.path(f"public/audio/kafli{self.nn}-mix.wav")

    @property
    def sfx_dir(self) -> str:
        return self.path("public/audio/sfx")


def music_record(nn: str, root: str = ROOT) -> dict:
    """hljod/kafliNN/music.json: the music's plan, its takes, its section frames and (when it has one) its loop"""
    with open(os.path.join(root, f"hljod/kafli{nn}/music.json")) as f:
        return json.load(f)


def chosen_take(nn: str, root: str = ROOT) -> dict:
    """the music take the chapter uses (music.json's "chosen"): its file, its request and the sections it was generated
    on ({"name", "at", "frame"}, which check_music compares with the picture). Never a pending take (a call that may
    not have finished)."""
    rec = music_record(nn, root)
    take = next((t for t in rec.get("takes", []) if t["take"] == rec.get("chosen")), None)
    if take is None or take.get("pending"):
        why = "is pending (its call never finished)" if take else "is not set, or names no take"
        raise SystemExit(f"hljod/kafli{nn}/music.json: \"chosen\" {why}: choose a generated take (tools/music.py)")
    return take


def n_samples(total: int, fps: int = FPS, sr: int = SR) -> int:
    """the picture's length in samples"""
    return round(total / fps * sr)


def sources(ch: Chapter) -> list:
    """the files shots.json is built from: when one is newer, shots.json is exported again"""
    return (sorted(glob.glob(ch.path(f"src/kaflar/kafli{ch.nn}/*.ts")))
            + sorted(glob.glob(ch.path("src/shared/**/*.ts"), recursive=True))
            + [ch.words_path, ch.path("tools/export_shots.ts"), ch.path("src/kaflar/registry.ts"), ch.path("pipeline.json")])


def ensure_shots(ch: Chapter, path=None) -> dict:
    """shots.json, re-exported with `npx tsx tools/export_shots.ts KafliNN` when it is missing or older than its sources"""
    path = str(path or ch.shots_path)
    src = sources(ch)
    missing = [s for s in src if not os.path.exists(s)]
    if missing:
        raise SystemExit(f"shots.json cannot be checked or rebuilt: missing {', '.join(missing)}")
    if not os.path.exists(path) or os.path.getmtime(path) < max(os.path.getmtime(s) for s in src):
        try:
            subprocess.run(EXPORT + [ch.comp, path], cwd=ch.root, check=True, capture_output=True, text=True)
        except OSError as e:
            why = str(e)
        except subprocess.CalledProcessError as e:
            why = "\n".join((e.stderr or "").strip().splitlines()[-8:]) or f"exit status {e.returncode}"
        else:
            why = None
        if why is not None:
            raise SystemExit(f"{path} is missing or older than the chapter's sources and could not be rebuilt:\n{why}\n"
                             f"Run `npx tsx tools/export_shots.ts {ch.comp}` from natturufraedi/, then mix again.")
    with open(path) as f:
        return json.load(f)


def load(path) -> np.ndarray:
    """any audio file as mono float32 at 48 kHz"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


# ---------------- the effects, pinned to the picture ----------------
_PEAKS: dict = {}


def peaks(sfx: str | None = None) -> dict:
    """each effect file's measured energy peak (seconds into it), from the Freesound manifest of the sfx folder"""
    sfx = sfx or os.path.join(ROOT, "public/audio/sfx")
    if sfx not in _PEAKS:
        with open(os.path.join(sfx, "audio-manifest.json")) as f:
            _PEAKS[sfx] = {a["file"]: a["analysis"]["energy_peak_seconds"] for a in json.load(f)["assets"]}
    return _PEAKS[sfx]


def fx(at, name, gain, df=0, skip=None, pin=None, until=None, dur=None, fin=0.0, fout=0.05):
    """One effect. `at` = "cue:<id>", "shot:<id>" or "word:<text>#<nth>" (append "/b" for its end);
    df = frames after it. The file plays from `skip` seconds (default its start); second `pin` of the file lands on
    the frame (default: `skip` when given, else the file's energy peak). It stops at the anchor `until`, after `dur`
    seconds, or at the file's end, with linear fades of `fin` / `fout` seconds. In Chapter.beds (an ambience under
    the words) it ducks under the voice; in Chapter.effects (a hit) it keeps its attack."""
    return dict(at=at, name=name, gain=gain, df=df, skip=skip, pin=pin, until=until, dur=dur, fin=fin, fout=fout)


def anchor_frame(ref: str, meta: dict, words: list) -> int:
    kind, key = ref.split(":", 1)
    key, _, edge = key.partition("/")
    if kind == "word" and edge in ("", "b"):
        return math.floor(word_at(words, key)["end" if edge else "start"] * FPS + 0.5)  # Math.round, as frameOf
    hit = [r for r in meta.get({"cue": "cues", "shot": "shots"}.get(kind, ""), []) if str(r["id"]) == key]
    if len(hit) != 1 or edge not in ("", "b"):
        raise KeyError(f"no {ref} in shots.json")
    return hit[0][edge or "a"]


def sfx_events(ch: Chapter, meta: dict, words: list) -> list:
    """every effect (the hits, then the beds) as {"file", "gain", "dur", "at" (sample where `pin` lands), "start"
    (first sample played), "skip", "fin", "fout", "bed"}; dur is the played length in seconds (None: to the end)"""
    pk = peaks(ch.sfx_dir)
    out = []
    for bed, rows in ((False, ch.effects), (True, ch.beds)):
        for e in rows:
            at = fr(anchor_frame(e["at"], meta, words) + e["df"])
            skip = e["skip"] or 0.0
            pin = e["pin"] if e["pin"] is not None else (e["skip"] if e["skip"] is not None else pk[e["name"]])
            start = at - round((pin - skip) * SR)
            dur = e["dur"]
            if e["until"]:
                dur = (fr(anchor_frame(e["until"], meta, words)) - start) / SR
                if dur <= 0:
                    raise ValueError(f"{e['name']} at {e['at']} ends before it starts ({e['until']})")
            out.append(dict(file=e["name"], gain=e["gain"], dur=dur, at=at, start=start, skip=skip, fin=e["fin"], fout=e["fout"], bed=bed))
    return out


_CACHE: dict = {}


def place(events: list, n: int, sfx: str) -> np.ndarray:
    """the effects (files in the folder sfx) summed into one bus of n samples"""
    bus = np.zeros(n, np.float64)
    cache = _CACHE
    for e in events:
        path = os.path.join(sfx, e["file"])
        x = cache.get(path)
        if x is None:
            x = cache[path] = load(path)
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


def pause_window(ch: Chapter, meta: dict, voice: np.ndarray) -> tuple | None:
    """(s0, s1) samples: from where the voice falls silent after the question (the longest run of 10 ms frames under
    -40 dBFS between the pause pair's first anchor and its second) to the reveal (the second); None without a pause"""
    if ch.pause is None:
        return None
    hover, snap = ch.pause
    ref = lambda k: k if ":" in k else f"cue:{k}"
    if any(ref(k).startswith("word:") for k in ch.pause):
        raise ValueError("a pause anchor is a cue or a shot")
    a, b = fr(anchor_frame(ref(hover), meta, [])), fr(anchor_frame(ref(snap), meta, []))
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
        raise ValueError(f"no prediction pause (>= 0.5 s of silence) between {hover} and {snap}")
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


def music_gain(ch: Chapter, n: int, meta: dict, voice: np.ndarray) -> np.ndarray:
    """the music's gain per sample: its level, ducked under the voice, faded in and out at the ends, and (with a
    pause pair) gone from the end of the question until the reveal and back in after it"""
    g = np.full(n, db(MUSIC_DB)) * duck_curve(voice, n, DUCK_DB)
    window = pause_window(ch, meta, voice)
    if window is not None:
        s0, s1 = window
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


def check_music(ch: Chapter, meta: dict, words: list) -> None:
    """the music was generated with its sections on these anchors' frames (music_sections); stop when they moved"""
    moved = []
    for sec in ch.music_sections:
        now = anchor_frame(sec["at"], meta, words)
        if now != sec["frame"]:
            moved.append(f"{sec['name']} ({sec['at']}): frame {sec['frame']} -> {now}")
    if moved:
        raise SystemExit("The music's sections no longer match the picture:\n  " + "\n  ".join(moved) + "\n"
                         f"Regenerate the music from the plan in hljod/kafli{ch.nn}/music.json (python3 tools/music.py "
                         f"{ch.nn} generate), or consciously update its section frames, then mix again.")


def sha256(path: str) -> str:
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def check_music_file(ch: Chapter) -> None:
    """the music file the mix reads (public/audio/music/kafliNN.mp3) is the chosen take: its sha256 is the one the take
    records; stop naming both when it is not (a new take generated but not chosen, a stray copy), since the music's
    section frames belong to the chosen take. A chosen take that records no sha256 stops it too: its file may be the
    music file itself, which would always match."""
    take = chosen_take(ch.nn, ch.root)
    rel = os.path.relpath(ch.music_path, ch.root)
    want = take.get("sha256")
    if not want:
        raise SystemExit(f"hljod/kafli{ch.nn}/music.json: the chosen music take {take['take']} ({take.get('file', '?')}) records "
                         f"no sha256, so {rel} cannot be checked against it; record the take's sha256 (tools/music.py "
                         "does), then mix again.")
    have = sha256(ch.music_path)
    if have != want:
        raise SystemExit(f"{rel} (sha256 {have[:16]}) is not the chosen music take {take['take']} ({take.get('file', '?')}, "
                         f"sha256 {want[:16]}).\nCopy the chosen take there, or choose the take it is in "
                         f"hljod/kafli{ch.nn}/music.json, then mix again.")


def music_track(ch: Chapter, n: int, words: list) -> np.ndarray:
    """the take as generated, fading out from the last word to the end. With a loop: from the bar line where the take
    begins to wind down, the slice before it (a bar-aligned slice of the same section, key and tempo) loops with a
    linear crossfade of xfade_s at each seam, so the music carries on to the end"""
    x = load(ch.music_path).astype(np.float64)
    y = fit(x, n)
    if ch.loop is not None:
        lp = ch.loop
        a, L, xf = round(lp["from_s"] * SR), round(lp["length_s"] * SR), round(lp["xfade_s"] * SR)
        j = a + L  # the join: the slice repeats from the bar line where it ends, so each seam continues the music
        cycle = x[a:j].copy()
        ramp = np.linspace(0, 1, xf)
        cycle[:xf] = x[a: a + xf] * ramp + x[j: j + xf] * (1 - ramp)
        y[j:] = np.tile(cycle, -(-(n - j) // L))[: n - j]
    f0 = fr(math.floor(words[-1]["start"] * FPS + 0.5))  # the last word's first frame (frameOf)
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


def music_stem(ch: Chapter, n: int, meta: dict, words: list, voice: np.ndarray) -> np.ndarray:
    """the music as mixed"""
    return music_track(ch, n, words) * music_gain(ch, n, meta, voice)


def sfx_stem(ch: Chapter, n: int, meta: dict, words: list, voice: np.ndarray) -> np.ndarray:
    """the effects as mixed: beds ducked under the voice, hits ducked after their attacks, nothing in the pause"""
    events = sfx_events(ch, meta, words)
    beds = place([e for e in events if e["bed"]], n, ch.sfx_dir) * duck_curve(voice, n, BED_DUCK_DB)
    hit = [e for e in events if not e["bed"]]
    hits = place(hit, n, ch.sfx_dir) * hit_gain(hit, voice, n)
    window = pause_window(ch, meta, voice)
    return (beds + hits) * hush(n, window) if window is not None else beds + hits


def mix(ch: Chapter, meta: dict, words: list) -> tuple:
    check_music_file(ch)
    check_music(ch, meta, words)
    events = sfx_events(ch, meta, words)  # resolves every anchor before any audio is loaded
    n = n_samples(meta["total"])
    voice = load(ch.voice_path)
    full = fit(voice, n) + music_stem(ch, n, meta, words, voice) + sfx_stem(ch, n, meta, words, voice)
    return master(full), events, pause_window(ch, meta, voice)


def run(ch: Chapter, out: str | None = None) -> str:
    """mixes the chapter into `out` (default public/audio/kafliNN-mix.wav) and returns that path"""
    out = str(out or ch.mix_path)
    meta = ensure_shots(ch)
    with open(ch.words_path) as f:
        words = json.load(f)
    (y, i0, i, tp), events, window = mix(ch, meta, words)
    write(out, y)
    pause = f"; music out {window[0] / SR:.3f}-{window[1] / SR:.3f} s" if window is not None else ""
    print(f"{out}: {len(y)} samples ({len(y) / SR:.4f} s, TOTAL {meta['total']}), {len(events)} effects, "
          f"pre-master {i0:.1f} LUFS -> {i:.1f} LUFS, {tp:.1f} dBTP{pause}")
    return out
