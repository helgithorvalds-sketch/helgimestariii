import pathlib
import re
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
CLI = str(ROOT / "tools" / "handrit_check.py")
FIX = ROOT / "tests" / "fixtures" / "handrit_good.md"
GOOD = FIX.read_text(encoding="utf-8")


def write(tmp_path, text):
    p = tmp_path / "kafli.md"
    p.write_text(text, encoding="utf-8")
    return str(p)


def append_voice(line):
    """Raddtexti is the last section, so appending puts the line in the voice copy."""
    return lambda t: t.rstrip("\n") + "\n" + line + "\n"


def drop_line(prefix):
    return lambda t: "".join(l for l in t.splitlines(keepends=True) if not l.startswith(prefix))


def voice_words(n):
    return lambda t: t.split("## Raddtexti")[0] + "## Raddtexti\n\n" + "orð " * n + "\n"


def fact_without_url(t):
    head = "## Staðreyndir og heimildir\n\n"
    return t.replace(head, head + "- Geysir er í Haukadal.\n")


def run(path):
    return subprocess.run([sys.executable, CLI, path], capture_output=True, text=True)


def test_good_fixture_is_clean():
    from handrit_check import check
    assert check(str(FIX)) == []


@pytest.mark.parametrize(
    "mutate, word",
    [
        (drop_line("## Skotlisti"), "Skotlisti"),
        (append_voice("Árið 1973 gaus hann."), "tölustaf"),
        (append_voice("Sápa, t.d. uppþvottalögur, virkar."), "skammstöfun"),
        (voice_words(120), "orðafjöldi"),
        (voice_words(240), "orðafjöldi"),
        (fact_without_url, "heimild"),
        (drop_line("| Bakhlaup"), "Bakhlaup"),
    ],
    ids=["no-skotlisti", "digit", "abbrev", "120-words", "240-words", "fact-no-url", "no-bakhlaup"],
)
def test_one_error_per_fault(tmp_path, mutate, word):
    from handrit_check import check
    bad = mutate(GOOD)
    assert bad != GOOD
    errs = check(write(tmp_path, bad))
    assert len(errs) == 1, errs
    assert word in errs[0]


@pytest.mark.parametrize(
    "abbr", ["t.d.", "o.s.frv.", "þ.e.", "km", "m.", "°C", "%", "ca.", "u.þ.b.", "kl.", "o.fl.", "skv.", "nr.", "ppm", "℃"]
)
def test_every_listed_abbreviation_is_caught(tmp_path, abbr):
    from handrit_check import check
    errs = check(write(tmp_path, append_voice(f"Hraunið fór hundrað {abbr} á dag.")(GOOD)))
    assert len(errs) == 1, errs
    assert "skammstöfun" in errs[0]


def test_subscript_digit_is_a_digit(tmp_path):
    from handrit_check import check
    errs = check(write(tmp_path, append_voice("Plöntur nota CO₂ og vatn.")(GOOD)))
    assert len(errs) == 1, errs
    assert "tölustaf" in errs[0]


def test_km_squared_is_digit_and_abbreviation(tmp_path):
    from handrit_check import check
    errs = check(write(tmp_path, append_voice("Eyjan stækkaði um tveir komma tveir km².")(GOOD)))
    assert len(errs) == 2, errs
    assert any("tölustaf" in e for e in errs)
    assert any("skammstöfun" in e and "km" in e for e in errs)


def test_ppm_is_an_abbreviation(tmp_path):
    from handrit_check import check
    errs = check(write(tmp_path, append_voice("Á skiltinu stendur fjögur hundruð og fimmtán ppm.")(GOOD)))
    assert len(errs) == 1, errs
    assert "skammstöfun" in errs[0] and "ppm" in errs[0]


def test_word_endings_are_not_abbreviations(tmp_path):
    """'m.' only as a word of its own: 'straum.' or 'BÚMM.' must pass."""
    from handrit_check import check
    assert check(write(tmp_path, append_voice("Hraunið rann í straum. BÚMM. Svo kom kakóið.")(GOOD))) == []


def test_tags_do_not_count_as_words():
    from handrit_check import word_count
    assert word_count("[excited] Ég sé [shouting] hraun... – BÚMM!") == 4


def test_raddtexti_is_the_voice_copy_stripped():
    from handrit_check import raddtexti
    text = raddtexti(str(FIX))
    first = re.search(r"## Raddtexti\n\n(.+)\n", GOOD).group(1)
    assert text.startswith(first)
    assert text == text.strip()
    assert "##" not in text and "|" not in text


def test_cli_exit_codes(tmp_path):
    assert run(str(FIX)).returncode == 0
    bad = write(tmp_path, drop_line("| Bakhlaup")(GOOD))
    r = run(bad)
    assert r.returncode == 1
    assert "Bakhlaup" in r.stdout


def test_cli_estimates_seconds_at_the_measured_rate():
    """Ruling 22: Chapter 1's voice measured 2.48 words/s (218 words in 87.9 s after tempo); + the 0.6 s tail."""
    assert "OK – 168 orð og 0 spáhlé, um 68.3 s" in run(str(FIX)).stdout


# ---------------- the length estimate and --strict (review I3, ledger Ruling 1) ----------------
PIPELINE = __import__("json").loads((ROOT / "pipeline.json").read_text())


def run_strict(path):
    return subprocess.run([sys.executable, CLI, "--strict", path], capture_output=True, text=True)


def with_pause_row(t):
    """one Skotlisti row with the prediction pause ("spáhlé"), as every chapter has"""
    row = "| 10 | hver: Geysir | Ferðamaður – hlær | myndatexti „NAFNIÐ“ gult |\n"
    return t.replace(row, row + "| 11 | bord – „Hvað heldurðu?“ Ein sekúnda af þögn (spáhlé). | – | myndatexti „HVAÐ HELDURÐU?“ |\n")


def voice_with(n, dots=1):
    """n spoken words with `dots` trailing-off beats ("...") among them"""
    words = ["orð"] * n
    for k in range(dots):
        words[10 + k * 20] += "..."
    return lambda t: t.split("## Raddtexti")[0] + "## Raddtexti\n\n" + " ".join(words) + "\n"


def test_the_constants_come_from_pipeline_json():
    import handrit_check
    assert handrit_check.WORDS_PER_S == PIPELINE["rate"] == 2.48
    # the cap is the chapter's (max_seconds(nn)), never a global a later tool could reach for (0.2b review, M3)
    assert not hasattr(handrit_check, "MAX_SECONDS")
    assert handrit_check.max_seconds(None) == PIPELINE["maxTotal"] / PIPELINE["fps"] == 90


@pytest.mark.parametrize("title, name, ok", [("05", "kafli-05.md", True), ("03", "kafli-05.md", False),
                                             ("05", "kafli.md", True)])
def test_the_title_names_the_files_chapter(tmp_path, title, name, ok):
    """--strict takes the cap from the title, pick from the folder: a title naming another chapter than its file
    kafli-NN.md (a copy-paste) is an error, so a paid take never runs against another chapter's cap (0.2b review, M2)"""
    from handrit_check import check
    p = tmp_path / name
    p.write_text(re.sub(r"^# Kafli \d\d", f"# Kafli {title}", GOOD, count=1), encoding="utf-8")
    errs = check(str(p))
    if ok:
        assert errs == [], errs
    else:
        assert any("kafli-05.md" in e and "03" in e for e in errs), errs


def test_the_estimate_is_words_over_rate_plus_the_tail_plus_one_second_per_prediction_pause(tmp_path):
    """Ruling 1: the pauses are the Skotlisti rows with "spáhlé", not the "..." beats (spoken trailing-off)"""
    from handrit_check import estimate
    s, n, p = estimate(write(tmp_path, with_pause_row(voice_with(219, dots=4)(GOOD))))
    assert (n, p) == (219, 1)
    assert s == pytest.approx(219 / 2.48 + 0.6 + 1.0)
    s, n, p = estimate(str(FIX))  # no pause row
    assert (n, p) == (168, 0) and s == pytest.approx(168 / 2.48 + 0.6)


def test_kafli_04_untrimmed_fails_strict(tmp_path):
    """Kafli 4's script padded back to the 227 words it had before Task 0.2 trimmed it"""
    from handrit_check import raddtexti, word_count
    src = ROOT / "handrit" / "kafli-04.md"
    pad = 227 - word_count(raddtexti(str(src)))
    path = write(tmp_path, src.read_text(encoding="utf-8").rstrip("\n") + " orð" * pad + "\n")
    r = run_strict(path)
    assert r.returncode == 1, r.stdout
    assert "93.1 s" in r.stdout and "yfir 90 s" in r.stdout and "227 orð, 1 spáhlé" in r.stdout


LONG = ("05", "07", "09")  # Ruling 29: these three may run to about 100 s (TOTAL 3000); every other chapter 90 s
EVERY = [f"{n:02d}" for n in range(1, 11)]


def test_each_chapter_has_its_own_length_cap():
    """the cap is pipeline.json's maxTotalBy for the chapter, else maxTotal, in frames and in seconds"""
    import handrit_check
    assert {nn: handrit_check.max_total(nn) for nn in EVERY} == {nn: 3000 if nn in LONG else 2700 for nn in EVERY}
    assert {nn: handrit_check.max_seconds(nn) for nn in EVERY} == {nn: 100 if nn in LONG else 90 for nn in EVERY}
    assert handrit_check.max_total(None) == 2700  # a script whose title names no chapter


def chapter_padded(nn, words, pauses=1):
    """Kafli nn's script with its Raddtexti (the last section) padded to `words` spoken words, and `pauses` prediction-
    pause rows ("spáhlé") in its Skotlisti in all (each chapter has one)"""
    from handrit_check import raddtexti, word_count
    src = ROOT / "handrit" / f"kafli-{nn}.md"
    head, skot = src.read_text(encoding="utf-8").split("## Skotlisti", 1)
    sep = re.search(r"^\|(?:\s*:?-+:?\s*\|)+\n", skot, re.M)
    row = "| 0 | `bord` – Ein sekúnda af þögn (spáhlé). | – | – |\n"
    skot = skot[:sep.end()] + row * (pauses - 1) + skot[sep.end():]
    pad = words - word_count(raddtexti(str(src)))
    return (head + "## Skotlisti" + skot).rstrip("\n") + " orð" * pad + "\n"


@pytest.mark.parametrize("nn", EVERY)
def test_strict_allows_93_s_only_in_05_07_09(tmp_path, nn):
    """227 words and the pause (93.1 s, untrimmed Kafli 4's estimate): over 90 s, so refused, except in the three
    chapters allowed about 100 s"""
    r = run_strict(write(tmp_path, chapter_padded(nn, 227)))
    assert "93.1 s" in r.stdout and "227 orð" in r.stdout, r.stdout
    if nn in LONG:
        assert r.returncode == 0 and "OK" in r.stdout, r.stdout
    else:
        assert r.returncode == 1 and "yfir 90 s" in r.stdout, r.stdout


@pytest.mark.parametrize("nn", LONG)
@pytest.mark.parametrize("pauses, ok", [(6, True), (7, False)])
def test_strict_stops_05_07_09_at_100_s(tmp_path, nn, pauses, ok):
    """230 words (the format's cap) / 2.48 + 0.6 s + 1.0 s per pause: 99.3 s with six pauses passes, 100.3 s with
    seven is refused"""
    r = run_strict(write(tmp_path, chapter_padded(nn, 230, pauses)))
    if ok:
        assert r.returncode == 0 and "um 99.3 s" in r.stdout, r.stdout
    else:
        assert r.returncode == 1 and "100.3 s" in r.stdout and "yfir 100 s" in r.stdout, r.stdout


def test_kafli_01_as_voiced_passes_strict():
    """218 words and the pause: 89.5 s estimated; the take measured 2674 frames (89.1 s)"""
    r = run_strict(str(ROOT / "handrit" / "kafli-01.md"))
    assert r.returncode == 0, r.stdout


@pytest.mark.parametrize("n, ok", [(210, True), (219, True), (220, False)])
def test_strict_passes_up_to_219_words_with_one_pause(tmp_path, n, ok):
    path = write(tmp_path, with_pause_row(voice_with(n, dots=1)(GOOD)))
    assert run(path).returncode == 0  # without --strict only the format and the 150-230 word cap are checked
    r = run_strict(path)
    assert (r.returncode == 0) == ok, r.stdout


def test_the_word_cap_message_no_longer_claims_60_to_90_s(tmp_path):
    from handrit_check import check
    errs = check(write(tmp_path, voice_words(240)(GOOD)))
    assert len(errs) == 1 and "orðafjöldi" in errs[0] and "60–90" not in errs[0]


BULLETS = """## Staðreyndir og heimildir

* Geysir gat gosið sextíu til sjötíu metra; sápa var sett í hann
  við sérstök tækifæri —
  <https://en.wikipedia.org/wiki/Geysir>
* Vatnið í pípunni er um 120 °C á um 23 m dýpi — <https://www.wondermondo.com/geysir/>
- Strokkur gýs á nokkurra mínútna fresti,
  sjá https://en.wikipedia.org/wiki/Strokkur

## Handrit"""


def test_star_bullets_and_urls_on_continuation_lines_pass(tmp_path):
    from handrit_check import check
    head, rest = GOOD.split("## Staðreyndir og heimildir")
    text = head + BULLETS + rest.split("## Handrit", 1)[1]
    assert check(write(tmp_path, text)) == []


def test_a_star_bullet_without_a_url_is_caught(tmp_path):
    """"* " bullets are facts too, not skipped: one without a source fails"""
    from handrit_check import check
    head = "## Staðreyndir og heimildir\n\n"
    errs = check(write(tmp_path, GOOD.replace(head, head + "* Geysir er í Haukadal,\n  segja allir.\n")))
    assert len(errs) == 1 and "heimild" in errs[0] and "Haukadal" in errs[0]
