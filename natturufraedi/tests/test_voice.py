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
