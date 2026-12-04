"""voice.py pick's pause step (Ruling 21): digital silence spliced in after a word, later words shifted."""
import pathlib
import sys

import numpy as np
import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

SR = 8000
SPEECH = [(0.10, 0.40), (0.45, 0.80), (0.90, 1.20), (1.62, 1.90), (1.95, 2.40)]


def scene():
    """Five tone 'words' over a low noise floor; the gap after "kólnar?" (1.20–1.62 s) has a truly silent
    stretch at 1.38–1.46 s. Word ends include trailing punctuation, as ElevenLabs aligns them."""
    rng = np.random.default_rng(1)
    t = np.arange(int(2.6 * SR)) / SR
    x = rng.normal(0, 60, t.size)
    for a, b in SPEECH:
        m = (t >= a) & (t < b)
        x[m] = 9000 * np.sin(2 * np.pi * 220 * t[m])
    x[(t >= 1.38) & (t < 1.46)] = 0
    samples = np.round(x).astype(np.int16)
    words = [{"i": 0, "word": "Hvað", "start": 0.10, "end": 0.40},
             {"i": 1, "word": "gerist", "start": 0.45, "end": 0.80},
             {"i": 2, "word": "kólnar?", "start": 0.90, "end": 1.60, "speech_end": 1.20},
             {"i": 3, "word": "Það", "start": 1.62, "end": 1.90},
             {"i": 4, "word": "storknar!", "start": 1.95, "end": 2.40}]
    return samples, words


def test_pause_splices_exact_silence_at_the_quietest_point_after_the_word():
    from voice import pause_after

    samples, words = scene()
    out, _, splice = pause_after(samples, SR, words, "kólnar#0", 0.62)

    n = round(0.62 * SR)
    assert splice["samples"] == n
    assert out.size == samples.size + n  # exact in samples
    at = splice["at_sample"]
    assert 1.38 * SR <= at <= 1.46 * SR  # in the silent stretch, not in a word
    assert not out[at:at + n].any()  # digital silence
    f = splice["fade"]
    assert 0 < f <= 0.01 * SR
    assert np.array_equal(out[:at - f], samples[:at - f])  # audio before the splice untouched
    assert np.array_equal(out[at + n + f:], samples[at + f:])  # audio after it moved by exactly n samples


def test_quiet_run_measures_the_pause_before_and_after_the_splice():
    from voice import pause_after, quiet_run

    samples, words = scene()
    out, _, splice = pause_after(samples, SR, words, "kólnar#0", 0.62)
    a, b = quiet_run(samples, SR, splice["at_sample"])
    assert (a, b) == (pytest.approx(1.20, abs=0.011), pytest.approx(1.62, abs=0.011))
    a2, b2 = quiet_run(out, SR, splice["at_sample"])
    assert a2 == a and b2 - a2 == pytest.approx(b - a + 0.62, abs=0.011)


def test_pause_shifts_all_later_words_and_none_of_the_earlier_ones():
    from voice import pause_after

    samples, words = scene()
    _, ws, splice = pause_after(samples, SR, words, "kólnar#0", 0.62)
    d = splice["samples"] / SR

    assert d == pytest.approx(0.62, abs=1 / SR)
    for old, new in zip(words[:2], ws[:2]):
        assert new == old
    assert ws[2]["start"] == words[2]["start"] and ws[2]["speech_end"] == words[2]["speech_end"]
    assert ws[2]["end"] == pytest.approx(words[2]["end"] + d)  # its trailing "?" span holds the longer pause
    for old, new in zip(words[3:], ws[3:]):
        assert new["start"] == pytest.approx(old["start"] + d, abs=1e-12)
        assert new["end"] == pytest.approx(old["end"] + d, abs=1e-12)
    assert words[3]["start"] == 1.62  # the input list is not changed


def test_pause_addresses_words_like_wordAt():
    from voice import word_at

    _, words = scene()
    assert word_at(words, "kólnar#0")["i"] == 2
    assert word_at(words, "KÓLNAR")["i"] == 2  # norm: case and punctuation ignored, nth defaults to 0
    assert word_at(words + [{"i": 5, "word": "Kólnar.", "start": 3, "end": 3.2}], "kólnar#1")["i"] == 5


def test_pause_after_an_unknown_word_raises_word_not_found():
    from voice import pause_after

    samples, words = scene()
    with pytest.raises(ValueError, match="word not found: storknar#1"):
        pause_after(samples, SR, words, "storknar#1", 0.62)
    with pytest.raises(ValueError, match="word not found: hraun#0"):
        pause_after(samples, SR, words, "hraun", 0.62)


# ---------------- take and pick write nothing they have not checked (review I3, Minor 1) ----------------
import base64  # noqa: E402
import json  # noqa: E402
import shutil  # noqa: E402

K1 = ROOT / "hljod" / "kafli01"
K1_WORDS = ROOT / "src" / "kaflar" / "kafli01" / "words.json"


def _no_paid_call(*a, **k):
    raise AssertionError("a paid API call was made")


LONG = ("05", "07", "09")  # Ruling 29: these three may run to TOTAL 3000 (about 100 s); every other chapter 2700


def test_the_constants_come_from_pipeline_json():
    import voice
    pipe = json.loads((ROOT / "pipeline.json").read_text())
    assert (voice.FPS, voice.TAIL, voice.TEMPO, voice.MAX_TOTAL) == (pipe["fps"], pipe["tail"], pipe["tempo"], pipe["maxTotal"])
    assert (voice.TAIL, voice.MAX_TOTAL) == (18, 2700)
    assert pipe["maxTotalBy"] == {nn: 3000 for nn in LONG}
    every = [f"{n:02d}" for n in range(1, 11)]
    assert {nn: voice.max_total(nn) for nn in every} == {nn: 3000 if nn in LONG else 2700 for nn in every}
    assert voice.max_total(None) == 2700  # a folder that names no chapter


def synthetic_take(folder, total, n=1):
    """<folder>/take-<n>.mp3 (half a second of silence) and take-<n>.align.json: one word, "Hæ.", ending where TOTAL
    (frameOf(last word end) + tail, after tempo) is exactly `total`"""
    import subprocess

    import voice
    folder.mkdir(parents=True)
    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.5",
                    "-b:a", "128k", str(folder / f"take-{n}.mp3")], check=True)
    end = (total - voice.TAIL) / voice.FPS * voice.TEMPO  # seconds at speed 1.0, before atempo
    al = {"characters": list("Hæ."), "character_start_times_seconds": [0.0, 0.1, end - 0.05],
          "character_end_times_seconds": [0.1, end - 0.05, end]}
    (folder / f"take-{n}.align.json").write_text(json.dumps({"alignment": al, "normalized_alignment": al}))


@pytest.mark.parametrize("nn, total, ok", [
    ("02", 2700, True), ("02", 2701, False), ("10", 2701, False),
    ("05", 3000, True), ("05", 3001, False),
    ("07", 3000, True), ("07", 3001, False),
    ("09", 3000, True), ("09", 3001, False),
])
def test_pick_holds_each_chapter_to_its_own_total_cap(tmp_path, nn, total, ok):
    """Ruling 29: pick refuses TOTAL over the chapter's cap (pipeline.json maxTotalBy, else maxTotal), and then writes
    nothing; a chapter outside the override still stops at 2700"""
    import voice
    folder = tmp_path / "hljod" / f"kafli{nn}"
    synthetic_take(folder, total)
    words = tmp_path / "words.json"
    if ok:
        voice.pick(folder, 1, words)
        assert voice.total_frames(json.loads(words.read_text())) == total
        assert (folder / "voice.wav").exists() and (folder / "pick.json").exists()
    else:
        with pytest.raises(SystemExit, match=f"TOTAL {total} is outside 1800–{3000 if nn in LONG else 2700} frames"):
            voice.pick(folder, 1, words)
        assert not words.exists() and not (folder / "voice.wav").exists() and not (folder / "pick.json").exists()


def padded_kafli_04(root, words=227):
    """<root>/handrit/kafli-04.md: Kafli 4's script with its Raddtexti (the last section) padded to `words` spoken
    words, the 227 it had before Task 0.2 trimmed it (estimated 93.1 s)"""
    from handrit_check import raddtexti, word_count
    src = ROOT / "handrit" / "kafli-04.md"
    pad = words - word_count(raddtexti(str(src)))
    md = root / "handrit" / "kafli-04.md"
    md.parent.mkdir(parents=True, exist_ok=True)
    md.write_text(src.read_text(encoding="utf-8").rstrip("\n") + " orð" * pad + "\n", encoding="utf-8")
    return md


def test_take_runs_the_strict_check_before_it_pays(tmp_path, monkeypatch):
    """Kafli 4 at its untrimmed 227 words is estimated at 93 s: the take stops before the API is called and writes
    no take file"""
    import voice
    monkeypatch.setattr(voice, "tts", _no_paid_call)
    monkeypatch.setattr(voice, "credits", _no_paid_call)
    monkeypatch.setattr(voice, "ROOT", tmp_path)  # handrit_for: <ROOT>/handrit/kafli-04.md
    padded_kafli_04(tmp_path)
    folder = tmp_path / "kafli04"
    with pytest.raises(SystemExit, match="90 s"):
        voice.take(folder, 1)
    assert not list(folder.glob("take-*")) if folder.exists() else True


FAKE = {"audio_base64": base64.b64encode(b"ID3 a paid take").decode(),
        "alignment": {"characters": list("Hæ"), "character_start_times_seconds": [0.0, 0.1],
                      "character_end_times_seconds": [0.1, 0.2]},
        "normalized_alignment": {"characters": list("Hæ"), "character_start_times_seconds": [0.0, 0.1],
                                 "character_end_times_seconds": [0.1, 0.2]}}


def test_a_kill_between_the_mp3_and_the_alignment_keeps_the_paid_response(tmp_path, monkeypatch, capsys):
    """character_count is logged before and after the paid call; the raw API response is saved, with the exact text
    sent, before anything else; the mp3 and align.json appear together or not at all; a retry finishes from the saved
    response (and its text, whatever narration.txt says by then) without paying again"""
    import time

    import voice
    folder = tmp_path / "kafli01"  # Kafli 1's script passes --strict
    sent = []
    monkeypatch.setattr(voice, "tts", lambda text: sent.append(text) or FAKE)
    counts = iter([24000, 24000, 25500])  # the counter lags the call: read again until it moves
    monkeypatch.setattr(voice, "credits", lambda: next(counts))
    monkeypatch.setattr(time, "sleep", lambda s: None)
    write_bytes = pathlib.Path.write_bytes

    def killed_at_the_alignment(self, data):
        if ".align.json" in self.name:
            raise RuntimeError("killed (test)")
        return write_bytes(self, data)

    monkeypatch.setattr(pathlib.Path, "write_bytes", killed_at_the_alignment)
    with pytest.raises(RuntimeError, match="killed"):
        voice.take(folder, 1)
    out = capsys.readouterr().out
    assert "character_count before: 24000" in out and "character_count after: 25500 (cost 1500)" in out
    assert not (folder / "take-1.mp3").exists() and not (folder / "take-1.align.json").exists()
    saved = json.loads((folder / "take-1.response.json").read_text())
    assert saved["response"] == FAKE and saved["text"] == sent[0] and saved["credits_before"] == 24000

    (folder / "narration.txt").write_text("Textinn breyttist eftir töku.\n")  # edited after the paid call
    monkeypatch.setattr(pathlib.Path, "write_bytes", write_bytes)
    monkeypatch.setattr(voice, "tts", _no_paid_call)
    monkeypatch.setattr(voice, "credits", _no_paid_call)
    voice.take(folder, 1)  # the retry: from the saved response
    assert (folder / "take-1.mp3").read_bytes() == b"ID3 a paid take"
    align = json.loads((folder / "take-1.align.json").read_text())
    assert align["alignment"] == FAKE["alignment"] and align["request"]["text"] == sent[0]
    assert not (folder / "take-1.response.json").exists() and not list(folder.glob("*.part"))
    with pytest.raises(SystemExit, match="already exists"):
        voice.take(folder, 1)  # a finished take is never overwritten


@pytest.fixture
def k1_copy(tmp_path):
    """Kafli 1's picked voice folder and words.json, copied: pick works on the copies"""
    folder = tmp_path / "kafli01"
    folder.mkdir()
    for name in ("take-2.mp3", "take-2.align.json", "voice.wav", "voice.mp3", "pick.json"):
        shutil.copy2(K1 / name, folder / name)
    words = tmp_path / "words.json"
    shutil.copy2(K1_WORDS, words)
    return folder, words


@pytest.mark.parametrize("pauses, error", [
    ([("kólnar#0", 0.62), ("nope#0", 1.0)], "word not found: nope#0"),  # a typo in the second pause word
    ([("kólnar#0", 30.0)], "outside"),  # TOTAL over maxTotal
], ids=["unknown-word", "too-long"])
def test_pick_checks_everything_before_it_writes_anything(k1_copy, pauses, error):
    import voice
    folder, words = k1_copy
    files = [folder / "voice.wav", folder / "voice.mp3", folder / "pick.json", words]
    before = [f.read_bytes() for f in files]
    with pytest.raises((ValueError, SystemExit), match=error):
        voice.pick(folder, 2, words, pauses)
    assert [f.read_bytes() for f in files] == before
    assert not list(folder.glob("*.part")) and not list(words.parent.glob("*.part"))


def test_total_rounds_half_up_as_frameOf():
    """TOTAL = Math.round(last end x fps) + tail, as story.ts: 88.55 s is frame 2656.5 -> 2657 (Python's round: 2656)"""
    import voice
    assert voice.total_frames([{"end": 88.55}]) == 2657 + 18
    assert voice.total_frames([{"end": 1.0}, {"end": 88.549}]) == 2656 + 18


def test_take_responses_are_not_committed():
    """a take's raw response (about 2 MB, kept only until its mp3 and align.json are written) is git-ignored"""
    import subprocess
    r = subprocess.run(["git", "check-ignore", "-q", "hljod/kafli02/take-1.response.json"], cwd=ROOT)
    assert r.returncode == 0


def test_pick_still_makes_the_committed_kafli_1_voice(k1_copy):
    """the same pick as the pilot's (take 2, 0.62 s after "kólnar?"): voice.wav and words.json byte for byte"""
    import voice
    folder, words = k1_copy
    (folder / "voice.wav").unlink()
    voice.pick(folder, 2, words, [("kólnar#0", 0.62)])
    assert (folder / "voice.wav").read_bytes() == (K1 / "voice.wav").read_bytes()
    assert words.read_bytes() == K1_WORDS.read_bytes()
    rec, was = json.loads((folder / "pick.json").read_text()), json.loads((K1 / "pick.json").read_text())
    assert {k: v for k, v in rec.items() if k != "words"} == {k: v for k, v in was.items() if k != "words"}


# ---------- chapters 2–10: the narration fits its cap (90 s; 100 s for 05, 07, 09) with its prediction pause ----------
import math  # noqa: E402

CHAPTERS = [f"{n:02d}" for n in range(2, 11)]
PIPE = json.loads((ROOT / "pipeline.json").read_text())
# the word each chapter's "Hvað heldurðu …?" question ends on (the plan's "Pause" line per chapter)
PAUSE_WORD = {"02": "sér", "03": "sæng", "04": "bremsurnar", "05": "sjái", "06": "hana", "07": "sig",
              "08": "mikið", "09": "spil", "10": "ekki"}
# picked voices the controller holds unchanged until the user answers on length (ledger Ruling 12): Kafli 09's pause
# is still the old 1.0 s insert (1.52 s of silence). strict: the xfail (on the silence test only) must go when 09 is
# re-picked.
HELD = {"09": "held (Ruling 12): pause not yet re-picked to 1.0 s of silence"}
PAUSE_SILENCE, PAUSE_TOL = 1.0, 0.05  # seconds of silence at the pause in voice.wav (the pilot's measures 1.02)


def _pause_silence(folder):
    """seconds of silence (voice.quiet_run: 10 ms frames under -40 dBFS) around the pause spliced into voice.wav:
    the take's natural silence after the word plus the inserted digital silence"""
    import voice
    x, sr = voice.read_wav(folder / "voice.wav")
    splice, = json.loads((folder / "pick.json").read_text(encoding="utf-8"))["splices"]
    a, b = voice.quiet_run(x, sr, splice["at_sample"] + splice["samples"] // 2)
    return b - a


def _md(nn):
    return str(ROOT / "handrit" / f"kafli-{nn}.md")


@pytest.mark.parametrize("nn", CHAPTERS)
def test_chapter_script_passes_strict(nn):
    """each Raddtexti fits its chapter's cap with its pause (estimate) before its first take: 90 s, or about 100 s for
    05, 07 and 09 (Ruling 29)"""
    from handrit_check import check
    assert check(_md(nn), strict=True) == []


def test_the_pilot_pause_measures_about_one_second():
    """the measure the chapter test uses: Kafli 1 inserted 0.62 s into 0.40 s of natural silence"""
    assert _pause_silence(K1) == pytest.approx(1.02, abs=0.011)


def _picked(nn):
    """(voice folder, pick.json, words.json) of the chapter's picked voice; skipped while it has none"""
    words_path = ROOT / "src" / "kaflar" / f"kafli{nn}" / "words.json"
    if not words_path.exists():
        pytest.skip(f"Kafli {nn} has no picked voice yet")
    folder = ROOT / "hljod" / f"kafli{nn}"
    pick = json.loads((folder / "pick.json").read_text(encoding="utf-8"))
    return folder, pick, json.loads(words_path.read_text(encoding="utf-8"))


@pytest.mark.parametrize("nn", CHAPTERS)
def test_chapter_lengths(nn):
    """the picked voice is the script as it stands, ends by TOTAL <= the chapter's cap (2700; 3000 for 05, 07 and 09,
    Ruling 29) with the pause in, and has exactly one pause, after the chapter's "Hvað heldurðu …?" question"""
    import voice
    from handrit_check import raddtexti, word_count
    folder, pick, words = _picked(nn)
    text = raddtexti(_md(nn))
    assert (folder / "narration.txt").read_text(encoding="utf-8") == text + "\n"

    align = json.loads((folder / f"take-{pick['take']}.align.json").read_text(encoding="utf-8"))
    assert align["request"]["text"] == text  # the picked take was voiced from this exact script

    assert len(words) == word_count(text)
    total = math.floor(words[-1]["end"] * PIPE["fps"] + 0.5) + PIPE["tail"]
    assert 1800 <= total <= voice.max_total(nn), total

    assert len(pick["pause_after"]) == 1 and len(pick["splices"]) == 1
    (ref, _), = pick["pause_after"]
    assert ref.partition("#")[0] == PAUSE_WORD[nn]
    w = voice.word_at(words, ref)
    assert w["word"].endswith("?"), w
    before = [voice.norm(x["word"]) for x in words[max(0, w["i"] - 12):w["i"]]]
    assert "heldurðu" in before, (ref, before)  # the nth occurrence is the one in the prediction question


@pytest.mark.parametrize("nn", [pytest.param(nn, marks=pytest.mark.xfail(reason=HELD[nn], strict=True))
                                if nn in HELD else nn for nn in CHAPTERS])
def test_chapter_pause_silence(nn):
    """voice.wav is silent for 1.0 ± 0.05 s at the pause: the take's own silence plus the inserted seconds, which are
    therefore under 1.0"""
    folder, pick, _ = _picked(nn)
    (ref, seconds), = pick["pause_after"]
    assert 0 < seconds < PAUSE_SILENCE
    silence = _pause_silence(folder)
    assert silence == pytest.approx(PAUSE_SILENCE, abs=PAUSE_TOL), (ref, seconds, silence)
