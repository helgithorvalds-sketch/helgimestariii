"""Kafli 1's soundtrack (audio/kafli01_mix.py, Chapter 1's data on audio/mixkit.py): pinned to the picture's cues,
silent through the prediction pause, mastered to the Global Constraints (48 kHz, exact length, -14 LUFS, <= -1 dBTP)
and reproducible byte for byte. The rendered mix is written to a temporary folder, never to public/audio/."""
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
import mixkit as mk  # noqa: E402

WORDS = ROOT / "src/kaflar/kafli01/words.json"
SR, FPS = 48000, 30


@pytest.fixture(scope="module")
def km():
    return importlib.import_module("kafli01_mix")


@pytest.fixture(scope="module")
def ch(km):
    return km.CH


@pytest.fixture(scope="module")
def meta(ch):
    return mk.ensure_shots(ch)


@pytest.fixture(scope="module")
def words():
    return json.loads(WORDS.read_text())


@pytest.fixture(scope="module")
def voice(ch):
    return mk.load(ch.voice_path)


def cue(meta, cid):
    return next(c for c in meta["cues"] if c["id"] == cid)


def word(words, ref):
    text, nth = ref.split("#")
    norm = lambda w: re.sub(r"[^a-záéíóúýþæöð0-9]", "", w.lower())
    return [w for w in words if norm(w["word"]) == text][int(nth)]


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(np.square(x, dtype=np.float64))) + 1e-12)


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

def test_length_is_the_picture_length_in_samples():
    assert mk.n_samples(2674) == round(2674 / 30 * 48000) == 4278400
    assert mk.n_samples(1999) == round(1999 / 30 * 48000)


def test_shots_json_is_rebuilt_when_missing_or_stale_and_kept_when_fresh(ch, tmp_path):
    p = tmp_path / "shots.json"
    m = mk.ensure_shots(ch, p)  # missing -> exported
    assert p.exists() and m["composition"] == "Kafli01" and any(c["id"] == "cool-snap" for c in m["cues"])
    p.write_text('{"stale": true}')
    os.utime(p, (0, 0))  # older than the chapter's sources
    assert "cues" in mk.ensure_shots(ch, p)
    p.write_text('{"fresh": true}')
    t = time.time() + 3600
    os.utime(p, (t, t))  # newer than every source: used as it is
    assert mk.ensure_shots(ch, p) == {"fresh": True}


def test_a_clear_message_when_shots_json_cannot_be_built(ch, tmp_path, monkeypatch):
    monkeypatch.setattr(mk, "EXPORT", ["/nonexistent/npx", "tsx", "tools/export_shots.ts"])
    with pytest.raises(SystemExit) as e:
        mk.ensure_shots(ch, tmp_path / "shots.json")
    assert "npx tsx tools/export_shots.ts Kafli01" in str(e.value)
    monkeypatch.setattr(mk, "EXPORT", ["node", "-e", "console.error(['tsx', 'says', 'boom'].join('-')); process.exit(1)", "--"])
    with pytest.raises(SystemExit) as e:
        mk.ensure_shots(ch, tmp_path / "shots.json")
    assert "tsx-says-boom" in str(e.value) and "npx tsx tools/export_shots.ts Kafli01" in str(e.value)
    sources = mk.sources
    monkeypatch.setattr(mk, "sources", lambda c: sources(c) + [str(tmp_path / "gone.ts")])
    with pytest.raises(SystemExit) as e:
        mk.ensure_shots(ch, tmp_path / "shots.json")
    assert "gone.ts" in str(e.value)


def test_every_sound_effect_follows_the_cues_shots_and_words(ch, meta):
    words = json.loads(WORDS.read_text())
    ev = mk.sfx_events(ch, meta, words)
    m2, w2 = shifted(meta, words, 30)
    ev2 = mk.sfx_events(ch, m2, w2)
    assert len(ev) == len(ev2) >= 20
    for e, e2 in zip(ev, ev2):
        assert (e2["file"], e2["gain"], e2["dur"]) == (e["file"], e["gain"], e["dur"])
        assert e2["at"] - e["at"] == 30 * SR // FPS  # +30 frames = +48000 samples, for every effect
        assert e2["start"] - e["start"] == 30 * SR // FPS


@pytest.mark.parametrize("cid, within", [("burst-bumm", 0), ("cool-snap", 6)])
def test_the_tear_and_the_reveal_get_real_hits(ch, meta, words, voice, cid, within):
    """BÚMM lands on the burst's first frame, STORKNAR as the drop lands (<= 6 frames after the cue), each peaking
    within 6 dB of full scale before the master (the voice peaks around -1 dBFS) as mixed: after the hits' duck"""
    n = mk.n_samples(meta["total"])
    a = fr(cue(meta, cid)["a"])
    assert any(a <= e["at"] <= a + fr(within) and not e["bed"] for e in mk.sfx_events(ch, meta, words))
    sfx = mk.sfx_stem(ch, n, meta, words, voice)
    assert 20 * np.log10(np.abs(sfx[a - SR // 10: a + fr(within) + SR // 4]).max()) >= -6


def test_the_hits_gain_never_steps(ch, meta, words, voice):
    """the hits' duck opens for each attack and closes after it with glides, never a jump (a one-sample 0.5 -> 1
    step ticks audibly): no sample-to-sample change over 0.005"""
    n = mk.n_samples(meta["total"])
    hits = [e for e in mk.sfx_events(ch, meta, words) if not e["bed"]]
    g = mk.hit_gain(hits, voice, n)
    assert g.min() >= 10 ** (mk.HIT_DUCK_DB / 20) - 1e-9 and g.max() <= 1 + 1e-9
    steps = np.abs(np.diff(g))
    assert steps.max() < 0.005, f"gain steps {steps.max():.3f} at {np.argmax(steps) / SR:.3f} s"


def test_music_is_silent_through_the_prediction_pause(ch, meta, voice):
    n = mk.n_samples(meta["total"])
    s0, s1 = mk.pause_window(ch, meta, voice)
    # the window holds the voice's spliced silence after "kólnar?" and ends on the STORKNAR sting
    pick = json.loads((ROOT / "hljod/kafli01/pick.json").read_text())["splices"][0]
    mid = pick["at_sample"] + pick["samples"] // 2
    q0, q1 = mid, mid
    while abs(voice[q0 - 1]) < 1e-4:
        q0 -= 1
    while abs(voice[q1]) < 1e-4:
        q1 += 1
    assert fr(cue(meta, "cool-hover")["a"]) < s0 <= q0 and q1 <= s1 == fr(cue(meta, "cool-snap")["a"])
    g = mk.music_gain(ch, n, meta, voice)
    assert g.shape == (n,) and not g[s0:s1].any()
    assert g[s0 - SR // 2] > 0.05 and g[s1 + SR] > 0.05  # music before and after the pause
    # no effect landing after the pause starts sounding inside it (the hush would cut its attack)
    late = [e for e in mk.sfx_events(ch, meta, json.loads(WORDS.read_text())) if e["at"] >= s0]
    assert late and all(e["start"] >= s1 for e in late), [e["file"] for e in late if e["start"] < s1]


def test_the_music_sections_still_match_the_picture(ch, meta, words):
    """the music was generated with its sections on these shot and cue boundaries; a re-voice that moves them must
    fail loudly until the music is regenerated (or the boundaries are consciously updated)"""
    rec = json.loads((ROOT / "hljod/kafli01/music.json").read_text())
    take = next(t for t in rec["takes"] if t["take"] == rec["chosen"])  # take 2
    assert ch.music_sections == take["sections"]
    for sec in take["sections"]:
        assert mk.anchor_frame(sec["at"], meta, words) == sec["frame"], sec
    assert take["sections"][-1]["frame"] == meta["total"]
    mk.check_music(ch, meta, words)  # passes today
    m2, w2 = shifted(meta, words, 30)
    with pytest.raises(SystemExit) as e:
        mk.check_music(ch, m2, w2)
    assert "regenerate" in str(e.value).lower()


def test_warm_music_carries_the_callback(ch, meta, words, voice):
    """from "Hraunið sem ætlaði að loka höfninni…" through "…skipti um lið." the music stays audible (ducked under
    the voice as everywhere): every second of it above -45 dBFS RMS"""
    n = mk.n_samples(meta["total"])
    stem = mk.music_stem(ch, n, meta, words, voice)
    a, b = round(word(words, "hraunið#3")["start"] * SR), round(word(words, "lið#0")["end"] * SR)
    quiet = [(round(s / SR, 1), round(rms_db(stem[s: min(b, s + SR)]), 1)) for s in range(a, b, SR)
             if rms_db(stem[s: min(b, s + SR)]) <= -45]
    assert not quiet, f"music under -45 dBFS at {quiet}"
    assert rms_db(stem[a:b]) < rms_db(np.asarray(voice[a:b])) - 10  # still well under the voice


def test_the_voice_stays_on_top_of_every_word(ch, meta, words, voice):
    """voice on top (spec 7.6): over every spoken word the effects, as mixed, sit at least 3 dB under the voice,
    including the BÚMM on "rifnar" and the sting on "storknar" (their attacks still peak: see the real-hit test)"""
    n = mk.n_samples(meta["total"])
    sfx = mk.sfx_stem(ch, n, meta, words, voice)
    v = np.zeros(n)
    v[: min(n, len(voice))] = voice[:n]
    w10 = SR // 100  # measured over the 10 ms frames of each word where the voice actually sounds (> -40 dBFS):
    k10 = n // w10   # a word's span in words.json can hold the silence after it, where an effect may play
    fv = np.sqrt((v[: k10 * w10].reshape(k10, w10) ** 2).mean(axis=1))
    fs = np.sqrt((sfx[: k10 * w10].reshape(k10, w10) ** 2).mean(axis=1))
    loud = []
    for k, w in enumerate(words):
        end = min(w["end"], words[k + 1]["start"]) if k + 1 < len(words) else w["end"]
        f = np.arange(round(w["start"] * 100), round(end * 100))
        f = f[fv[f] > 10 ** (-40 / 20)]
        if len(f) < 3:
            continue
        over = rms_db(fs[f]) - rms_db(fv[f])
        if over > -3:
            loud.append((w["word"], w["start"], round(over, 1)))
    assert not loud, f"effects within 3 dB of the voice on {loud}"


# ---------------- the rendered mix ----------------

@pytest.fixture(scope="module")
def mixed(tmp_path_factory):
    """the mix as the CLI writes it, into a temporary folder (never public/audio/kafli01-mix.wav)"""
    wav = tmp_path_factory.mktemp("mix") / "kafli01-mix.wav"
    subprocess.run([sys.executable, str(ROOT / "audio/kafli01_mix.py"), str(wav)], cwd=ROOT, check=True)
    return wav


def ebur128(path):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summary = err[err.rindex("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
    tp = float(re.search(r"True peak:\s+Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
    return i, tp


PRODUCTION_WAV = ROOT / "public/audio/kafli01-mix.wav"  # the delivered mix (in final/kafli-01.mp4)
PRODUCTION_MTIME = PRODUCTION_WAV.stat().st_mtime_ns if PRODUCTION_WAV.exists() else None


def test_the_tests_never_write_the_production_wav(mixed):
    assert mixed.parent != PRODUCTION_WAV.parent
    assert (PRODUCTION_WAV.stat().st_mtime_ns if PRODUCTION_WAV.exists() else None) == PRODUCTION_MTIME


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
