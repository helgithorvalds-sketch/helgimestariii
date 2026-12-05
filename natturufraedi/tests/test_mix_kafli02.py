"""Kafli 2's soundtrack (audio/kafli02_mix.py, Chapter 2's data on audio/mixkit.py), Skeiðarárhlaupið 1996: every
effect pinned to a cue, shot or word that exists, the music changing gear on the Skotlisti's marked row and silent,
with every effect, through the prediction pause after "sér?", mastered to the Global Constraints (48 kHz, exact
length, -14 LUFS, <= -1 dBTP) and reproducible byte for byte. The rendered mix is written to a temporary folder,
never to public/audio/."""
import dataclasses
import importlib
import json
import os
import pathlib
import re
import subprocess
import sys
import wave

import numpy as np
import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "audio"))
sys.path.insert(0, str(ROOT / "tools"))
import mixkit as mk  # noqa: E402
from voice import word_at  # noqa: E402

WORDS = ROOT / "src/kaflar/kafli02/words.json"
SR, FPS = 48000, 30
TOTAL = 2569  # frameOf(the end of "á.") + 18: Task 2.2's timeline


@pytest.fixture(scope="module")
def km():
    return importlib.import_module("kafli02_mix")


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


def shot(meta, sid):
    return next(s for s in meta["shots"] if s["id"] == sid)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(np.square(x, dtype=np.float64))) + 1e-12)


def fr(frame):
    return round(frame / FPS * SR)


def padded(x, n):
    """x (mono) cut or zero-padded to n samples"""
    v = np.zeros(n)
    v[: min(n, len(x))] = x[:n]
    return v


def frame_rms10(x):
    """RMS of each 10 ms frame (frame k covers k/100 to (k+1)/100 s)"""
    w10 = SR // 100
    k10 = len(x) // w10
    return np.sqrt((x[: k10 * w10].reshape(k10, w10) ** 2).mean(axis=1))


def band(x, lo, hi):
    """x band-passed to lo..hi Hz (a brick wall in the spectrum of the whole stem)"""
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(spec, len(x))


def voiced_words(words, fv):
    """(word, start, frames) for every word: the 10 ms frames of its span where the voice actually sounds (> -40 dBFS),
    as the voice-on-top tests measure; a word's span in words.json can hold the silence after it, where an effect may
    play, so it ends at the next word's start (words with fewer than 3 such frames are skipped)"""
    for k, w in enumerate(words):
        end = min(w["end"], words[k + 1]["start"]) if k + 1 < len(words) else w["end"]
        f = np.arange(round(w["start"] * 100), round(end * 100))
        f = f[fv[f] > 10 ** (-40 / 20)]
        if len(f) >= 3:
            yield w["word"], w["start"], f


def shifted(meta, words, frames):
    """The same chapter with every shot, cue and word `frames` later (a new voice take that starts later)."""
    m = json.loads(json.dumps(meta))
    for s in m["shots"] + m["cues"]:
        s["a"] += frames
        s["b"] += frames
    m["total"] += frames
    w = [dict(x, start=x["start"] + frames / FPS, end=x["end"] + frames / FPS) for x in words]
    return m, w


def chosen(rec):
    return next(t for t in rec["takes"] if t["take"] == rec["chosen"])


# ---------------- cheap: no audio rendered ----------------

def test_length_is_the_picture_length_in_samples(meta):
    assert meta["total"] == TOTAL
    assert mk.n_samples(TOTAL) == round(TOTAL / 30 * 48000) == 4110400


def test_shots_json_is_the_committed_story(ch, meta, tmp_path):
    """the mix reads out/kafli02/shots.json; exported afresh from the chapter's sources it is the same file"""
    assert meta["composition"] == "Kafli02" and len(meta["shots"]) == 29
    assert [s["id"] for s in meta["shots"]] == [s["row"] for s in meta["shots"]] == list(range(1, 30))
    assert mk.ensure_shots(ch, tmp_path / "shots.json") == meta


def test_every_effect_is_anchored_to_a_cue_shot_or_word_that_exists(ch, meta, words):
    """each effect's anchor (and its `until`) names a cue id or a shot of shots.json, or a word of words.json; its file
    is in the Freesound manifest (CC0) and in FREESOUND-CREDITS.md"""
    sfx = ROOT / "public/audio/sfx"
    manifest = {a["file"]: a for a in json.loads((sfx / "audio-manifest.json").read_text())["assets"]}
    credits = (sfx / "FREESOUND-CREDITS.md").read_text()
    cues, shots = {c["id"] for c in meta["cues"]}, {str(s["id"]) for s in meta["shots"]}
    for e in ch.effects + ch.beds:
        for ref in filter(None, (e["at"], e["until"])):
            kind, key = ref.split(":", 1)
            key = key.split("/")[0]
            assert kind in ("cue", "shot", "word"), ref
            if kind == "cue":
                assert key in cues, ref
            elif kind == "shot":
                assert key in shots, ref
            else:
                word_at(words, key)  # raises when the word is not spoken
            assert 0 <= mk.anchor_frame(ref, meta, words) <= TOTAL, ref
        a = manifest[e["name"]]
        assert a["license"] == "CC0-1.0" and (sfx / e["name"]).exists(), e["name"]
        assert f"{e['name']} — " in credits and a["page_url"] in credits, e["name"]
    mk.sfx_events(ch, meta, words)  # every anchor resolves


def test_every_sound_effect_follows_the_cues_shots_and_words(ch, meta, words):
    ev = mk.sfx_events(ch, meta, words)
    m2, w2 = shifted(meta, words, 30)
    ev2 = mk.sfx_events(ch, m2, w2)
    assert len(ev) == len(ev2) >= 30
    for e, e2 in zip(ev, ev2):
        assert (e2["file"], e2["gain"], e2["dur"]) == (e["file"], e["gain"], e["dur"])
        assert e2["at"] - e["at"] == 30 * SR // FPS  # +30 frames = +48000 samples, for every effect
        assert e2["start"] - e["start"] == 30 * SR // FPS


def test_the_skotlistis_sounds_are_all_there(km):
    """the plan's list for Task 2.3: flood roar, ice crack, bridge snap, car interior, frost crackle, rock crack, wind
    and snow, each a named file of the chapter's table that it uses"""
    used = {e["name"] for e in km.CH.effects + km.CH.beds}
    for name in ("FLOOD", "ICE", "BRIDGE", "CAR", "FROST", "ROCK", "BLIZZARD"):
        assert getattr(km, name) in used, name


@pytest.mark.parametrize("cid, within", [("burst-bumm", 0), ("burst-brystur", 0), ("burst-krakk", 0), ("burst-farm", 3)])
def test_the_bursts_get_real_hits(ch, meta, words, voice, cid, within):
    """BÚMM as the bridge is snatched, BÚMM as the water bursts out, KRAKK as the rock splits and MISSIR FARMINN as the
    pause breaks: a hit lands on each burst's first frames, peaking within 6 dB of full scale before the master (the
    voice peaks around -1 dBFS) as mixed, after the hits' duck"""
    n = mk.n_samples(meta["total"])
    a = fr(cue(meta, cid)["a"])
    assert any(a <= e["at"] <= a + fr(within) and not e["bed"] for e in mk.sfx_events(ch, meta, words))
    sfx = mk.sfx_stem(ch, n, meta, words, voice)
    assert 20 * np.log10(np.abs(sfx[a - SR // 10: a + fr(within) + SR // 4]).max()) >= -6


def test_the_hits_gain_never_steps(ch, meta, words, voice):
    n = mk.n_samples(meta["total"])
    hits = [e for e in mk.sfx_events(ch, meta, words) if not e["bed"]]
    g = mk.hit_gain(hits, voice, n)
    assert g.min() >= 10 ** (mk.HIT_DUCK_DB / 20) - 1e-9 and g.max() <= 1 + 1e-9
    steps = np.abs(np.diff(g))
    assert steps.max() < 0.005, f"gain steps {steps.max():.3f} at {np.argmax(steps) / SR:.3f} s"


def test_the_pause_window_is_the_silence_after_the_question(ch, meta, words, voice):
    """the pause runs from where the voice falls silent after "…hægir á sér?" (row 20, which has no cue of its own: the
    pair names its shot) to the MISSIR FARMINN burst, and holds the second spliced in after "sér" (take 3, i = 140)"""
    assert ch.pause == ("shot:20", "burst-farm")
    s0, s1 = mk.pause_window(ch, meta, voice)
    pick = json.loads((ROOT / "hljod/kafli02/pick.json").read_text())
    assert pick["pause_after"][0][0] == "sér#1" and word_at(words, "sér#1")["i"] == 140
    sp = pick["splices"][0]
    assert fr(shot(meta, 20)["a"]) < round(word_at(words, "sér#1")["start"] * SR) < s0 <= sp["at_sample"]
    assert sp["at_sample"] + sp["samples"] <= s1 == fr(cue(meta, "burst-farm")["a"])
    assert 0.9 <= (s1 - s0) / SR <= 1.3


def test_music_and_effects_are_exactly_zero_through_the_pause(ch, meta, words, voice):
    n = mk.n_samples(meta["total"])
    s0, s1 = mk.pause_window(ch, meta, voice)
    g = mk.music_gain(ch, n, meta, voice)
    assert g.shape == (n,) and not g[s0:s1].any()
    assert g[s0 - SR // 2] > 0.05 and g[s1 + SR] > 0.05  # music before the pause, and back after the reveal
    assert not mk.music_stem(ch, n, meta, words, voice)[s0:s1].any()
    assert not mk.sfx_stem(ch, n, meta, words, voice)[s0:s1].any()
    # no effect landing after the pause starts sounding inside it (the hush would cut its attack)
    late = [e for e in mk.sfx_events(ch, meta, words) if e["at"] >= s0]
    assert late and all(e["start"] >= s1 for e in late), [e["file"] for e in late if e["start"] < s1]


def test_the_music_is_the_chosen_take(ch):
    rec = json.loads((ROOT / "hljod/kafli02/music.json").read_text())
    take = chosen(rec)
    assert not take.get("pending") and take["file"] == "public/audio/music/kafli02.mp3"
    assert len(rec["takes"]) <= 2 and all("credits_before" in t for t in rec["takes"])
    for c in take["request"]["composition_plan"]["chunks"]:  # instrumental only
        assert "instrumental" in c["positive_styles"] and "vocals" in c["negative_styles"]
    mk.check_music_file(ch)


def test_the_music_sections_still_match_the_picture(ch, meta, words):
    """the music was generated with its sections on these shot and cue boundaries; a re-voice that moves them must
    fail loudly until the music is regenerated (or the boundaries are consciously updated)"""
    take = chosen(json.loads((ROOT / "hljod/kafli02/music.json").read_text()))
    assert ch.music_sections == take["sections"]
    for sec in take["sections"]:
        assert mk.anchor_frame(sec["at"], meta, words) == sec["frame"], sec
    assert take["sections"][0]["frame"] == 0 and take["sections"][-1]["frame"] == meta["total"]
    mk.check_music(ch, meta, words)  # passes today
    m2, w2 = shifted(meta, words, 30)
    with pytest.raises(SystemExit) as e:
        mk.check_music(ch, m2, w2)
    assert "regenerate" in str(e.value).lower()


def test_the_music_changes_gear_on_the_skotlistis_row(ch):
    """the mood map: the jökulhlaup from "Það brýst fram!" (row 7), the gear change on the row the Skotlisti marks
    "Tónlistin skiptir um gír" (row 13, "Málið er nefnilega að…"), warm from the road today (row 26) to the end"""
    rows = [ln for ln in (ROOT / "handrit/kafli-02.md").read_text().splitlines() if "Tónlistin skiptir um gír" in ln]
    assert len(rows) == 1
    gear = int(re.match(r"\|\s*(\d+)\s*\|", rows[0]).group(1))
    assert gear == 13
    starts = [s["at"] for s in ch.music_sections]
    for at in ("shot:1", "shot:7", f"shot:{gear}", "shot:26"):
        assert at in starts, at


def test_warm_music_carries_the_callback(ch, meta, words, voice):
    """from "Og sandurinn sem þú ferð yfir?" through "…sem vegurinn liggur á." the music stays audible (ducked under
    the voice as everywhere): every second of it above -45 dBFS RMS, and still well under the voice"""
    n = mk.n_samples(meta["total"])
    stem = mk.music_stem(ch, n, meta, words, voice)
    a, b = round(word_at(words, "og#8")["start"] * SR), round(word_at(words, "á#4")["end"] * SR)
    quiet = [(round(s / SR, 1), round(rms_db(stem[s: min(b, s + SR)]), 1)) for s in range(a, b, SR)
             if rms_db(stem[s: min(b, s + SR)]) <= -45]
    assert not quiet, f"music under -45 dBFS at {quiet}"
    assert rms_db(stem[a:b]) < rms_db(np.asarray(voice[a:b])) - 10


def test_the_voice_stays_on_top_of_every_word(ch, meta, words, voice):
    """voice on top (spec 7.6): over every spoken word the effects, as mixed, sit at least 3 dB under the voice,
    including the bursts on "hrifsaði", "brýst", "brýtur" and "missir" (their attacks still peak: see the real-hit test)"""
    n = mk.n_samples(meta["total"])
    v = padded(voice, n)
    fv, fs = frame_rms10(v), frame_rms10(mk.sfx_stem(ch, n, meta, words, voice))
    loud = [(w, t, round(rms_db(fs[f]) - rms_db(fv[f]), 1)) for w, t, f in voiced_words(words, fv)
            if rms_db(fs[f]) - rms_db(fv[f]) > -3]
    assert not loud, f"effects within 3 dB of the voice on {loud}"


def test_the_beds_leave_the_consonants_clear(ch, meta, words, voice):
    """the consonant band too (review I1): band-passed to 1-4 kHz, over the same voiced frames as above, the beds as
    mixed (ducked; the engine's own stem with no hits) sit at most 4 dB over the voice on every word, so the blizzard
    under "Vindurinn ber snjóinn ... snjórinn sest í skafl" masks no consonant. The hits are exempt, as in the pilot:
    they land on words by design (the broadband test above keeps their bodies under)"""
    n = mk.n_samples(meta["total"])
    v = padded(voice, n)
    beds = mk.sfx_stem(dataclasses.replace(ch, effects=[]), n, meta, words, voice)
    fv = frame_rms10(v)  # the frames where the voice sounds, chosen broadband as above
    bv, bb = frame_rms10(band(v, 1000, 4000)), frame_rms10(band(beds, 1000, 4000))
    loud = [(w, t, round(rms_db(bb[f]) - rms_db(bv[f]), 1)) for w, t, f in voiced_words(words, fv)
            if rms_db(bb[f]) - rms_db(bv[f]) > 4]
    assert not loud, f"beds more than 4 dB over the voice at 1-4 kHz on {loud}"


# ---------------- the rendered mix ----------------

@pytest.fixture(scope="module")
def mixed(tmp_path_factory):
    """the mix as the CLI writes it, into a temporary folder (never public/audio/kafli02-mix.wav)"""
    wav = tmp_path_factory.mktemp("mix") / "kafli02-mix.wav"
    subprocess.run([sys.executable, str(ROOT / "audio/kafli02_mix.py"), str(wav)], cwd=ROOT, check=True)
    return wav


def ebur128(path):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summary = err[err.rindex("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
    tp = float(re.search(r"True peak:\s+Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
    return i, tp


PRODUCTION_WAV = ROOT / "public/audio/kafli02-mix.wav"  # git-ignored; written by `python3 audio/kafli02_mix.py`
PRODUCTION_MTIME = PRODUCTION_WAV.stat().st_mtime_ns if PRODUCTION_WAV.exists() else None


def test_the_tests_never_write_the_production_wav(mixed):
    assert mixed.parent != PRODUCTION_WAV.parent
    assert (PRODUCTION_WAV.stat().st_mtime_ns if PRODUCTION_WAV.exists() else None) == PRODUCTION_MTIME


def test_the_mix_is_48k_and_exactly_the_picture_long(mixed, meta):
    with wave.open(str(mixed)) as w:
        assert w.getframerate() == 48000
        assert w.getnframes() == round(meta["total"] / 30 * 48000) == 4110400


def test_the_mix_is_mastered_to_minus_14_lufs_and_minus_1_dbtp(mixed):
    i, tp = ebur128(mixed)
    assert -15.0 <= i <= -13.0
    assert tp <= -1.0


def test_the_mix_is_silent_in_the_prediction_pause(mixed):
    pick = json.loads((ROOT / "hljod/kafli02/pick.json").read_text())["splices"][0]
    with wave.open(str(mixed)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, w.getnchannels())[:, 0] / 32768
    a, b = pick["at_sample"] + SR // 20, pick["at_sample"] + pick["samples"] - SR // 20
    assert np.sqrt(np.mean(x[a:b] ** 2)) < 10 ** (-60 / 20)


def test_the_mix_ends_in_silence(mixed):
    """no chop at the final frame (review M2): the button's shimmer fades out by the picture's end, so the last
    sample of every channel is 0"""
    with wave.open(str(mixed)) as w:
        w.setpos(w.getnframes() - 1)
        last = np.frombuffer(w.readframes(1), "<i2")
    assert not last.any(), f"the last sample is {last.tolist()}"


def test_the_mix_is_deterministic(mixed, tmp_path):
    again = tmp_path / "again.wav"
    subprocess.run([sys.executable, str(ROOT / "audio/kafli02_mix.py"), str(again)], cwd=ROOT, check=True)
    assert again.read_bytes() == mixed.read_bytes()
