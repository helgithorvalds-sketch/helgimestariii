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
    from handrit_check import raddtexti, word_count

    words = json.loads(WORDS.read_text(encoding="utf-8"))
    voice = raddtexti(str(MD))
    script = [display(t) for t in TAG.sub(" ", voice).split() if re.search(r"\w", t)]
    assert len(words) == word_count(voice)
    assert [w["word"] for w in words] == script
    assert [w["i"] for w in words] == list(range(len(words)))
    assert all(0 <= w["start"] <= w["end"] for w in words)
    assert all(a["start"] <= b["start"] for a, b in zip(words, words[1:]))
    total = round(words[-1]["end"] * 30) + 18  # Task 7: TOTAL = frameOf(last word end) + 18
    assert 1800 <= total <= 2700


def test_words_json_comes_from_a_take_of_the_current_narration():
    """A re-take after a respelling must also rewrite words.json: it must match a take made from narration.txt."""
    import json

    from align_to_words import words_from_alignment

    words = json.loads(WORDS.read_text(encoding="utf-8"))
    narration = (FOLDER / "narration.txt").read_text(encoding="utf-8").strip()
    sources = []
    for f in sorted(FOLDER.glob("take-*.align.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        ws = [{**w, "start": round(w["start"], 3), "end": round(w["end"], 3)}
              for w in words_from_alignment(d["alignment"], TEMPO)]
        if ws == words:
            sources.append((f.name, d["request"]["text"] == narration))
    assert sources and all(same_text for _, same_text in sources), sources
