"""audio/mixkit.py, the soundtrack engine every chapter's audio/kafliNN_mix.py runs on (a Chapter of data + run):
Chapter 1's mix through it is byte for byte the approved one, a re-voice that moves the music's sections stops the
mix by name, a music file that is not the chosen take stops it too, a chapter without a prediction pause or a music
loop still mixes, and an anchor that names no cue fails loudly instead of placing an effect nowhere."""
import dataclasses
import hashlib
import json
import os
import pathlib
import shutil
import subprocess
import sys
import time
import wave

import numpy as np
import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "audio"))
import mixkit as mk  # noqa: E402

SR = 48000
KAFLI01_MIX_SHA = "86e6763bc2302f3c"  # public/audio/kafli01-mix.wav as delivered in final/kafli-01.mp4


@pytest.fixture(scope="module")
def k1():
    import kafli01_mix
    return kafli01_mix


@pytest.fixture(scope="module")
def meta(k1):
    return mk.ensure_shots(k1.CH)


@pytest.fixture(scope="module")
def words(k1):
    return json.loads(pathlib.Path(k1.CH.words_path).read_text())


def shifted(meta, words, frames):
    """The same chapter with every shot, cue and word `frames` later (a new voice take that starts later)."""
    m = json.loads(json.dumps(meta))
    for s in m["shots"] + m["cues"]:
        s["a"] += frames
        s["b"] += frames
    m["total"] += frames
    w = [dict(x, start=x["start"] + frames / 30, end=x["end"] + frames / 30) for x in words]
    return m, w


def test_chapter_1_through_the_engine_is_the_delivered_mix(k1, tmp_path):
    """the approved Kafli 1 mix (its wav is in final/kafli-01.mp4) comes out of mixkit.run byte for byte; the
    default output path is still the production wav, which this test never writes"""
    assert pathlib.Path(k1.CH.mix_path) == ROOT / "public/audio/kafli01-mix.wav"
    out = tmp_path / "kafli01-mix.wav"
    assert mk.run(k1.CH, str(out)) == str(out)
    assert hashlib.sha256(out.read_bytes()).hexdigest().startswith(KAFLI01_MIX_SHA)


def test_a_re_voice_stops_the_mix_naming_each_moved_music_section(k1, meta, words):
    mk.check_music(k1.CH, meta, words)  # the music fits today's picture
    m2, w2 = shifted(meta, words, 30)  # every word +1.0 s, and the shots and cues built from them
    with pytest.raises(SystemExit) as e:
        mk.check_music(k1.CH, m2, w2)
    msg = str(e.value)
    assert "Night: the sleeping town, January 1973 (shot:3): frame 165 -> 195" in msg
    assert "The eruption and the flight by boat (cue:burst-bumm): frame 347 -> 377" in msg
    assert "tools/music.py 01 generate" in msg and "regenerate" in msg.lower()
    # a word-anchored section: the words alone move +1.0 s and the section is named
    sec = {"name": "Callback", "at": "word:hraunið#3", "frame": mk.anchor_frame("word:hraunið#3", meta, words)}
    ch = dataclasses.replace(k1.CH, music_sections=[sec])
    mk.check_music(ch, meta, words)
    with pytest.raises(SystemExit, match=r"Callback \(word:hraunið#3\): frame \d+ -> \d+"):
        mk.check_music(ch, meta, [dict(x, start=x["start"] + 1.0, end=x["end"] + 1.0) for x in words])


def test_an_anchor_that_names_no_cue_raises_naming_it(k1, meta, words):
    ch = dataclasses.replace(k1.CH, effects=k1.CH.effects + [mk.fx("cue:no-such-cue", k1.POP, -12)])
    with pytest.raises(KeyError, match="cue:no-such-cue"):
        mk.sfx_events(ch, meta, words)
    ch = dataclasses.replace(k1.CH, beds=k1.CH.beds + [mk.fx("shot:1", k1.WIND, -20, until="cue:no-such-end")])
    with pytest.raises(KeyError, match="cue:no-such-end"):
        mk.sfx_events(ch, meta, words)
    ch = dataclasses.replace(k1.CH, pause=("no-such-hover", "cool-snap"))
    with pytest.raises(KeyError, match="no-such-hover"):
        mk.pause_window(ch, meta, np.zeros(mk.n_samples(meta["total"]), np.float32))


def test_a_pause_pair_may_name_the_questions_shot(k1, meta):
    """a chapter whose question has no cue of its own (Kafli 2's is a held caption) names the question's shot
    ("shot:<id>"; "cue:<id>" spells a cue the same way as its bare id): Kafli 1's window is the same from its question's
    shot (shot 21, row 20) as from its cool-hover cue, and a shot that is not there fails naming it"""
    voice = mk.load(k1.CH.voice_path)
    want = mk.pause_window(k1.CH, meta, voice)
    assert mk.pause_window(dataclasses.replace(k1.CH, pause=("shot:21", "cue:cool-snap")), meta, voice) == want
    with pytest.raises(KeyError, match="shot:99"):
        mk.pause_window(dataclasses.replace(k1.CH, pause=("shot:99", "cool-snap")), meta, voice)
    with pytest.raises(ValueError, match="a pause anchor is a cue or a shot"):  # a word: side is refused (review M5)
        mk.pause_window(dataclasses.replace(k1.CH, pause=("word:einu#0", "cool-snap")), meta, voice)


def test_the_music_sections_are_the_chosen_takes(tmp_path):
    """a chapter's music_sections are those of the take music.json says is chosen, never a pending one (a call that
    may not have finished): each take keeps the sections and frames it was generated on"""
    assert mk.chosen_take("01")["take"] == 2  # Kafli 1: take 2 is public/audio/music/kafli01.mp3
    folder = tmp_path / "hljod/kafli99"
    folder.mkdir(parents=True)
    secs = [{"name": "all", "at": "shot:1", "frame": 0}, {"name": "end", "at": "shot:2/b", "frame": 90}]
    rec = {"sections": [{"name": "all", "at": "shot:1"}, {"name": "end", "at": "shot:2/b"}],
           "takes": [{"take": 1, "pending": True, "request": {}, "credits_before": 1, "sections": secs}]}

    def chosen(**change):
        (folder / "music.json").write_text(json.dumps({**rec, **change}))
        return mk.chosen_take("99", str(tmp_path))

    with pytest.raises(SystemExit, match="chosen"):
        chosen()  # nothing chosen yet
    with pytest.raises(SystemExit, match="pending"):
        chosen(chosen=1)
    take2 = {"take": 2, "file": "public/audio/music/kafli99.mp3", "sections": secs}
    assert chosen(chosen=2, takes=rec["takes"] + [take2]) == take2


def test_kafli_1s_chosen_take_records_the_music_file_it_mixes():
    """the mix's music file is the chosen take: Kafli 1's take 2 records public/audio/music/kafli01.mp3 and its sha256"""
    take = mk.chosen_take("01")
    assert take["file"] == "public/audio/music/kafli01.mp3"
    assert take["sha256"] == hashlib.sha256((ROOT / take["file"]).read_bytes()).hexdigest()


def test_a_music_file_that_is_not_the_chosen_take_stops_the_mix_naming_both(tmp_path):
    """another mp3 at public/audio/music/kafliNN.mp3 (a regenerated take not yet chosen, a stray copy) is never mixed:
    the mix stops naming the file and its sha256, and the chosen take and the sha256 it records; a chosen take that
    records no sha256 stops it too (its file may be the music file itself, which would always match)"""
    ch = synthetic_chapter(tmp_path)
    music = pathlib.Path(ch.music_path)
    good = hashlib.sha256(music.read_bytes()).hexdigest()
    _tone(tmp_path / "other.wav", 3.2, [(0.0, 3.2)], 440, 0.2)
    _mp3(tmp_path / "other.wav", tmp_path / "other.mp3")
    shutil.copy(tmp_path / "other.mp3", music)
    bad = hashlib.sha256(music.read_bytes()).hexdigest()
    with pytest.raises(SystemExit) as e:
        mk.run(ch, str(tmp_path / "mix.wav"))
    msg = str(e.value)
    assert "public/audio/music/kafli99.mp3" in msg and bad[:16] in msg
    assert "take 1" in msg and good[:16] in msg
    assert not (tmp_path / "mix.wav").exists()
    _mp3(tmp_path / "music.wav", music)  # the chosen take back in place
    mk.check_music_file(ch)
    rec = json.loads(pathlib.Path(ch.music_json).read_text())
    del rec["takes"][0]["sha256"]  # its file is public/audio/music/kafli99.mp3, the music file itself
    pathlib.Path(ch.music_json).write_text(json.dumps(rec))
    with pytest.raises(SystemExit, match=r"chosen music take 1 .*records no sha256"):
        mk.check_music_file(ch)


# ---------------- a chapter with no prediction pause and no music loop ----------------

def _tone(path, seconds, spans, freq, level=0.25):
    """16-bit mono 48 kHz wav: a tone over each (start, end) span, silence elsewhere"""
    t = np.arange(int(seconds * SR)) / SR
    x = np.zeros_like(t)
    for a, b in spans:
        m = (t >= a) & (t < b)
        x[m] = level * np.sin(2 * np.pi * freq * t[m])
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(np.round(x * 32767).astype("<i2").tobytes())


def _mp3(src, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-c:a", "libmp3lame", "-b:a", "128k", str(dst)], check=True)


def synthetic_chapter(tmp_path) -> mk.Chapter:
    """Kafli 99 under its own root: 3 s (90 frames), two shots, one cue, two words, a voice, a music file and one
    effect, laid out where the engine builds its paths from nn"""
    root = tmp_path / "root"
    for d in ("tools", "src/kaflar/kafli99", "out/kafli99", "hljod/kafli99", "public/audio/music", "public/audio/sfx"):
        (root / d).mkdir(parents=True)
    for stub in ("tools/export_shots.ts", "src/kaflar/registry.ts"):
        (root / stub).write_text("// the exporter is not run: shots.json below is newer than every source\n")
    (root / "pipeline.json").write_text((ROOT / "pipeline.json").read_text())
    words = [{"i": 0, "word": "Halló", "start": 0.4, "end": 0.9}, {"i": 1, "word": "heimur.", "start": 1.2, "end": 2.1}]
    (root / "src/kaflar/kafli99/words.json").write_text(json.dumps(words))
    shots = {"composition": "Kafli99", "fps": 30, "total": 90,
             "shots": [{"id": 1, "a": 0, "b": 45, "row": 1, "scene": "x", "light": "day"},
                       {"id": 2, "a": 45, "b": 90, "row": 2, "scene": "bord", "light": "day"}],
             "cues": [{"kind": "slam", "id": "hit", "word": "heimur#0", "lead": 2, "a": 34, "b": 60}]}
    shots_json = root / "out/kafli99/shots.json"
    shots_json.write_text(json.dumps(shots))
    future = time.time() + 3600
    os.utime(shots_json, (future, future))
    _tone(root / "hljod/kafli99/voice.wav", 3.0, [(w["start"], w["end"]) for w in words], 220)
    _tone(tmp_path / "music.wav", 3.2, [(0.0, 3.2)], 330, 0.2)
    _mp3(tmp_path / "music.wav", root / "public/audio/music/kafli99.mp3")
    secs = [{"name": "all", "at": "shot:1", "frame": 0}, {"name": "end", "at": "shot:2/b", "frame": 90}]
    sha = hashlib.sha256((root / "public/audio/music/kafli99.mp3").read_bytes()).hexdigest()
    (root / "hljod/kafli99/music.json").write_text(json.dumps(
        {"chosen": 1, "takes": [{"take": 1, "file": "public/audio/music/kafli99.mp3", "sha256": sha, "sections": secs}]}))
    _tone(tmp_path / "beep.wav", 0.4, [(0.0, 0.3)], 880, 0.5)
    _mp3(tmp_path / "beep.wav", root / "public/audio/sfx/beep.mp3")
    (root / "public/audio/sfx/audio-manifest.json").write_text(
        json.dumps({"assets": [{"file": "beep.mp3", "analysis": {"energy_peak_seconds": 0.05}}]}))
    return mk.Chapter(nn="99", effects=[mk.fx("cue:hit", "beep.mp3", -6)],
                      music_sections=secs,
                      beds=[mk.fx("shot:1", "beep.mp3", -20, until="shot:2")], pause=None, loop=None, root=str(root))


def test_a_chapter_without_a_pause_or_a_loop_mixes(tmp_path):
    ch = synthetic_chapter(tmp_path)
    out = mk.run(ch)  # default path: <root>/public/audio/kafli99-mix.wav
    assert out == os.path.join(ch.root, "public/audio/kafli99-mix.wav")
    with wave.open(out) as w:
        assert (w.getframerate(), w.getnchannels(), w.getnframes()) == (SR, 2, 3 * SR)
        x = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2)[:, 0] / 32768
    assert np.abs(x).max() > 0.1  # voice, music and the effect are in it
    assert np.abs(x[-SR // 100:]).max() < 0.01  # the music fades out from the last word to the end


def test_the_music_fades_out_from_the_last_word(tmp_path):
    """the music track (before its gain, whose own fade is only the last 30 frames) is untouched until the last word's
    first frame, then falls linearly to 0 at the end: 3 s here, the last word at 1.2 s, so half level at 2.1 s; with
    the last word at 0.6 s instead, the fade is already under way at 1.1 s"""
    ch = synthetic_chapter(tmp_path)
    words = json.loads(pathlib.Path(ch.words_path).read_text())
    n = 3 * SR

    def level(y, t):  # RMS over 50 ms around t seconds
        s = int(t * SR)
        return float(np.sqrt(np.mean(y[s - SR // 40: s + SR // 40] ** 2)))

    y = mk.music_track(ch, n, words)
    full = level(y, 0.9)
    assert full > 0.1
    assert level(y, 1.1) == pytest.approx(full, rel=0.03)
    assert level(y, 2.1) == pytest.approx(full * (1 - 0.9 / 1.8), rel=0.05)  # well before the last 30 frames (2.0 s)
    early = [dict(w, start=w["start"] - 0.6, end=w["end"] - 0.6) for w in words]
    assert level(mk.music_track(ch, n, early), 1.1) == pytest.approx(full * (1 - 0.5 / 2.4), rel=0.03)
