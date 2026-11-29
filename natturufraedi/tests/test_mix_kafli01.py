"""Kafli 1's soundtrack (audio/kafli01_mix.py): pinned to the picture's cues, silent through the prediction pause,
mastered to the Global Constraints (48 kHz, exact length, -14 LUFS, <= -1 dBTP) and reproducible byte for byte."""
import importlib
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import wave

import numpy as np
import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "audio"))
WAV = ROOT / "public/audio/kafli01-mix.wav"
WORDS = ROOT / "src/kaflar/kafli01/words.json"
SR, FPS = 48000, 30


@pytest.fixture(scope="module")
def km():
    return importlib.import_module("kafli01_mix")


@pytest.fixture(scope="module")
def meta(km):
    return km.ensure_shots()


def cue(meta, cid):
    return next(c for c in meta["cues"] if c["id"] == cid)


def fr(frame):
    return round(frame / FPS * SR)


def shifted(meta, words, frames):
    """The same chapter with every shot, cue and word `frames` later (a new voice take that starts later)."""
    m = json.loads(json.dumps(meta))
    for s in m["shots"] + m["cues"]:
        s["a"] += frames
        s["b"] += frames
    m["total"] += frames
    w = [dict(x, start=x["start"] + frames / FPS, end=x["end"] + frames / FPS) for x in words]
    return m, w


# ---------------- cheap: no audio rendered ----------------

def test_length_is_the_picture_length_in_samples(km):
    assert km.n_samples(2674) == round(2674 / 30 * 48000) == 4278400
    assert km.n_samples(1999) == round(1999 / 30 * 48000)


def test_shots_json_is_rebuilt_when_missing_or_stale_and_kept_when_fresh(km, tmp_path):
    p = tmp_path / "shots.json"
    m = km.ensure_shots(p)  # missing -> exported
    assert p.exists() and m["composition"] == "Kafli01" and any(c["id"] == "cool-snap" for c in m["cues"])
    p.write_text('{"stale": true}')
    os.utime(p, (0, 0))  # older than the chapter's sources
    assert "cues" in km.ensure_shots(p)
    p.write_text('{"fresh": true}')
    t = time.time() + 3600
    os.utime(p, (t, t))  # newer than every source: used as it is
    assert km.ensure_shots(p) == {"fresh": True}


def test_a_clear_message_when_shots_json_cannot_be_built(km, tmp_path, monkeypatch):
    monkeypatch.setattr(km, "EXPORT", ["/nonexistent/npx", "tsx", "tools/export_shots.ts"])
    with pytest.raises(SystemExit) as e:
        km.ensure_shots(tmp_path / "shots.json")
    assert "npx tsx tools/export_shots.ts" in str(e.value)


def test_every_sound_effect_follows_the_cues_shots_and_words(km, meta):
    words = json.loads(WORDS.read_text())
    ev = km.sfx_events(meta, words)
    m2, w2 = shifted(meta, words, 30)
    ev2 = km.sfx_events(m2, w2)
    assert len(ev) == len(ev2) >= 20
    for e, e2 in zip(ev, ev2):
        assert (e2["file"], e2["gain"], e2["dur"]) == (e["file"], e["gain"], e["dur"])
        assert e2["at"] - e["at"] == 30 * SR // FPS  # +30 frames = +48000 samples, for every effect
        assert e2["start"] - e["start"] == 30 * SR // FPS


@pytest.mark.parametrize("cid, within", [("burst-bumm", 0), ("cool-snap", 6)])
def test_the_tear_and_the_reveal_get_real_hits(km, meta, cid, within):
    """BÚMM lands on the burst's first frame, STORKNAR as the drop lands (<= 6 frames after the cue), each peaking
    within 6 dB of full scale before the master (the voice peaks around -1 dBFS)"""
    words = json.loads(WORDS.read_text())
    a = fr(cue(meta, cid)["a"])
    hits = [e for e in km.sfx_events(meta, words) if a <= e["at"] <= a + fr(within) and not e["bed"]]
    bus = km.place(hits, a + 2 * SR)
    assert 20 * np.log10(np.abs(bus[a - SR // 10:]).max()) >= -6


def test_music_is_silent_through_the_prediction_pause(km, meta):
    voice = km.load(km.VOICE)
    n = km.n_samples(meta["total"])
    s0, s1 = km.pause_window(meta, voice)
    # the window holds the voice's spliced silence after "kólnar?" and ends on the STORKNAR sting
    pick = json.loads((ROOT / "hljod/kafli01/pick.json").read_text())["splices"][0]
    mid = pick["at_sample"] + pick["samples"] // 2
    q0, q1 = mid, mid
    while abs(voice[q0 - 1]) < 1e-4:
        q0 -= 1
    while abs(voice[q1]) < 1e-4:
        q1 += 1
    assert fr(cue(meta, "cool-hover")["a"]) < s0 <= q0 and q1 <= s1 == fr(cue(meta, "cool-snap")["a"])
    g = km.music_gain(n, meta, voice)
    assert g.shape == (n,) and not g[s0:s1].any()
    assert g[s0 - SR // 2] > 0.05 and g[s1 + SR] > 0.05  # music before and after the pause


# ---------------- the rendered mix ----------------

@pytest.fixture(scope="module")
def mixed(km):
    subprocess.run([sys.executable, str(ROOT / "audio/kafli01_mix.py")], cwd=ROOT, check=True)
    return WAV


def ebur128(path):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summary = err[err.rindex("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
    tp = float(re.search(r"True peak:\s+Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
    return i, tp


def test_the_mix_is_48k_and_exactly_the_picture_long(mixed, meta):
    with wave.open(str(mixed)) as w:
        assert w.getframerate() == 48000
        assert abs(w.getnframes() - round(meta["total"] / 30 * 48000)) <= 1


def test_the_mix_is_mastered_to_minus_14_lufs_and_minus_1_dbtp(mixed):
    i, tp = ebur128(mixed)
    assert -15.0 <= i <= -13.0
    assert tp <= -1.0


def test_the_mix_is_silent_in_the_prediction_pause(mixed):
    pick = json.loads((ROOT / "hljod/kafli01/pick.json").read_text())["splices"][0]
    with wave.open(str(mixed)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, w.getnchannels())[:, 0] / 32768
    a, b = pick["at_sample"] + SR // 20, pick["at_sample"] + pick["samples"] - SR // 20
    rms = np.sqrt(np.mean(x[a:b] ** 2))
    assert rms < 10 ** (-60 / 20)


def test_the_mix_is_deterministic(mixed, tmp_path):
    again = tmp_path / "again.wav"
    subprocess.run([sys.executable, str(ROOT / "audio/kafli01_mix.py"), str(again)], cwd=ROOT, check=True)
    assert again.read_bytes() == mixed.read_bytes()
