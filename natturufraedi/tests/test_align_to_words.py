import pathlib
import re
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

TEMPO = 1.12
MD = ROOT / "handrit" / "kafli-01.md"
FOLDER = ROOT / "hljod" / "kafli01"


def alignment(text, starts=None, ends=None):
    """An ElevenLabs-style character alignment of `text`; by default char k spans k*0.1 s .. k*0.1 + 0.08 s."""
    chars = list(text)
    starts = starts or [round(k * 0.1, 6) for k in range(len(chars))]
    ends = ends or [round(s + 0.08, 6) for s in starts]
    return {"characters": chars, "character_start_times_seconds": starts, "character_end_times_seconds": ends}


def test_three_words_with_tag_dropped_and_times_divided_by_tempo():
    from align_to_words import words_from_alignment

    text = "[excited] Ég sé hraun."
    # known, uneven times: the tag is read fast, the words slower
    starts = [0.0, 0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09,  # "[excited] "
              0.30, 0.42, 0.55,                                            # "Ég "
              0.61, 0.74, 0.90,                                            # "sé "
              1.00, 1.08, 1.17, 1.25, 1.36, 1.50]                          # "hraun."
    ends = [s + 0.01 for s in starts[:10]] + [0.42, 0.55, 0.61, 0.74, 0.90, 1.00,
                                              1.08, 1.17, 1.25, 1.36, 1.50, 1.71]
    words = words_from_alignment(alignment(text, starts, ends), TEMPO)

    assert [w["word"] for w in words] == ["Ég", "sé", "hraun."]
    assert [w["i"] for w in words] == [0, 1, 2]
    assert all(set(w) == {"i", "word", "start", "end"} for w in words)
    for w, (a, b) in zip(words, [(0.30, 0.55), (0.61, 0.90), (1.00, 1.71)]):
        assert w["start"] == pytest.approx(a / TEMPO, abs=1e-6)
        assert w["end"] == pytest.approx(b / TEMPO, abs=1e-6)


def test_tags_mid_sentence_are_dropped_and_i_stays_sequential():
    from align_to_words import words_from_alignment

    text = "Hvað gerist? ... [excited] Það storknar! Sjáðu [softly laughing] hér.[curious]Nú"
    al = alignment(text)
    words = words_from_alignment(al, TEMPO)

    assert [w["word"] for w in words] == ["Hvað", "gerist?", "Það", "storknar!", "Sjáðu", "hér.", "Nú"]
    assert [w["i"] for w in words] == list(range(7))
    k = text.index("Það")
    assert words[2]["start"] == pytest.approx(al["character_start_times_seconds"][k] / TEMPO, abs=1e-6)
    k = text.index("Nú")
    assert words[6]["start"] == pytest.approx(al["character_start_times_seconds"][k] / TEMPO, abs=1e-6)


def test_respelling_hyphens_between_letters_are_stripped_from_displayed_words():
    """Ruling 10: the voice may read `fleka-skilum`, but captions show `flekaskilum`."""
    from align_to_words import words_from_alignment

    text = "Ísland liggur á fleka-skilum. Norður- og suður–norður gos-hverum!"
    al = alignment(text)
    words = words_from_alignment(al, TEMPO)

    assert [w["word"] for w in words] == ["Ísland", "liggur", "á", "flekaskilum.", "Norður-", "og",
                                         "suður–norður", "goshverum!"]
    # the times still come from the spoken characters, first to last
    a, b = text.index("fleka-skilum."), text.index("fleka-skilum.") + len("fleka-skilum.") - 1
    assert words[3]["start"] == pytest.approx(al["character_start_times_seconds"][a] / TEMPO, abs=1e-6)
    assert words[3]["end"] == pytest.approx(al["character_end_times_seconds"][b] / TEMPO, abs=1e-6)


def test_display_leaves_dashes_not_between_letters_untouched():
    from align_to_words import display

    assert display("fleka-skilum") == "flekaskilum"
    assert display("Norður-") == "Norður-"
    assert display("-") == "-"
    assert display("–") == "–"
    assert display("suður–norður") == "suður–norður"


def test_tokens_without_a_letter_are_not_words():
    """`...` or a lone dash is a pause, not a word: words.json counts what handrit_check.word_count counts."""
    from align_to_words import words_from_alignment
    from handrit_check import word_count

    text = "Hvað gerist? ... – Það - storknar!"
    words = words_from_alignment(alignment(text), TEMPO)
    assert [w["word"] for w in words] == ["Hvað", "gerist?", "Það", "storknar!"]
    assert len(words) == word_count(text)


def test_stt_score_treats_a_respelling_as_the_word_heard():
    from stt_check import score

    match, total, ops = score("[excited] Ég sé gos-hver.", "Ég sé goshver")
    assert (match, total) == (3, 3)
    assert ops == []


def test_stt_spacing_and_digits_are_formatting_not_mishearing():
    from stt_check import formatting_only, score

    _, _, ops = score("Það er jafnhratt, já si svona, árið nítján hundruð sjötíu og þrjú.",
                      "Það er jafn hratt já sisvona árið 1973")
    assert len(ops) == 3 and all(formatting_only(r, h) for _, r, h in ops)
    _, _, ops = score("Eyjamenn dæla sjó", "Eyjamenn bæla sjó")
    assert [formatting_only(r, h) for _, r, h in ops] == [False]


def test_narration_txt_is_exactly_the_approved_raddtexti():
    from handrit_check import raddtexti

    assert (FOLDER / "narration.txt").read_text(encoding="utf-8") == raddtexti(str(MD)) + "\n"


WORDS = ROOT / "src" / "kaflar" / "kafli01" / "words.json"


def test_words_json_is_the_script_word_for_word():
    """Task 7 finds words by text (wordAt), so words.json must hold every script word, as captions show it."""
    import json

    from align_to_words import TAG, display
    from handrit_check import max_total, raddtexti, word_count

    words = json.loads(WORDS.read_text(encoding="utf-8"))
    voice = raddtexti(str(MD))
    script = [display(t) for t in TAG.sub(" ", voice).split() if re.search(r"\w", t)]
    assert len(words) == word_count(voice)
    assert [w["word"] for w in words] == script
    assert [w["i"] for w in words] == list(range(len(words)))
    assert all(0 <= w["start"] <= w["end"] for w in words)
    assert all(a["start"] <= b["start"] for a, b in zip(words, words[1:]))
    pipe = json.loads((ROOT / "pipeline.json").read_text())
    total = round(words[-1]["end"] * pipe["fps"]) + pipe["tail"]  # TOTAL = frameOf(last word end) + tail
    assert 1800 <= total <= max_total("01")


PICK = FOLDER / "pick.json"


def test_words_json_is_the_picked_take_with_its_pauses():
    """words.json = the picked take's words with pick.json's pauses applied (Ruling 21). The take must be made from
    the current narration.txt, so a re-take after a respelling must also re-pick."""
    import json

    from align_to_words import words_from_alignment
    from voice import shift_words

    pick = json.loads(PICK.read_text(encoding="utf-8"))
    take = json.loads((FOLDER / f"take-{pick['take']}.align.json").read_text(encoding="utf-8"))
    assert take["request"]["text"] == (FOLDER / "narration.txt").read_text(encoding="utf-8").strip()
    assert ROOT / pick["words"] == WORDS
    ws = words_from_alignment(take["alignment"], TEMPO)
    for s in pick["splices"]:
        ws = shift_words(ws, s["at_sample"] / s["sample_rate"], s["samples"] / s["sample_rate"])
    ws = [{**w, "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in ws]
    assert json.loads(WORDS.read_text(encoding="utf-8")) == ws


def test_voice_wav_holds_the_prediction_pause():
    """Ruling 21: about a second of silence after "kólnar?", spliced in as digital silence."""
    import json
    import wave

    import numpy as np

    from voice import quiet_run

    pick = json.loads(PICK.read_text(encoding="utf-8"))
    assert pick["pause_after"] == [["kólnar#0", 0.62]]
    with wave.open(str(FOLDER / "voice.wav")) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")
    assert [s["after"] for s in pick["splices"]] == ["kólnar#0"]
    s = pick["splices"][0]
    assert s["sample_rate"] == sr and s["samples"] == round(0.62 * sr)
    assert not x[s["at_sample"]:s["at_sample"] + s["samples"]].any()
    a, b = quiet_run(x, sr, s["at_sample"])
    assert 0.9 <= b - a <= 1.2
