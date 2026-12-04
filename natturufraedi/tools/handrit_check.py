#!/usr/bin/env python3
"""Checks a chapter script (handrit) before its voice is generated.

Usage: handrit_check.py [--strict] <md>...  -> prints each file's errors (or OK, its word count and its estimated
       length); exit 1 on any error. --strict (voice.py runs it before every paid take) also fails a script whose
       estimated length is over its chapter's cap: words / 2.48 + 0.6 s (the picture's tail) + 1.0 s per prediction
       pause (each Skotlisti row with "spáhlé"; the Raddtexti's "..." are spoken trailing-off, not pauses). The cap is
       90 s (pipeline.json maxTotal, 2700 frames), or the chapter's own in maxTotalBy (Ruling 29: 100 s for 05, 07 and
       09); the chapter is the NN of the title "# Kafli NN – …". With one pause, 90 s allows 219 words. The rate, tail
       and caps come from pipeline.json.

File format, headings in this order:
    # Kafli NN – <titill>
    ## Staðreyndir og heimildir   one bullet ("- " or "* ") per fact: "<fact> — <https://…>"; a bullet may run on
                                  over indented lines, the source too
    ## Handrit                    table | Taktur | Lína |
    ## Skotlisti                  table | # | Á skjá | Persóna – tilfinning | Yfirlag |
    ## Raddtexti                  the exact voice copy ([audio tags] allowed)
"""
import json
import os
import pathlib
import re
import sys
import unicodedata

PIPELINE = json.loads((pathlib.Path(__file__).resolve().parent.parent / "pipeline.json").read_text(encoding="utf-8"))

SECTIONS = ["Staðreyndir og heimildir", "Handrit", "Skotlisti", "Raddtexti"]
BEATS = ["Krókur", "Sögusvið", "Stigmögnun", "Spurningin", "Vendipunktur", "Afleiðing", "Bakhlaup"]
ABBREVIATIONS = ["t.d.", "o.s.frv.", "þ.e.", "km", "m.", "°C", "%", "ca.", "u.þ.b.",
                 "kl.", "o.fl.", "skv.", "nr.", "ppm", "℃"]
SKOTLISTI_COLS = ["#", "Á skjá", "Persóna – tilfinning", "Yfirlag"]
MIN_WORDS, MAX_WORDS = 150, 230  # the format's cap; the length itself is checked by --strict
WORDS_PER_S = PIPELINE["rate"]  # measured: Chapter 1's voice, 218 words in 87.9 s after tempo
TAIL_S = PIPELINE["tail"] / PIPELINE["fps"]  # the picture holds 0.6 s after the last word
PAUSE_S = 1.0  # each prediction pause, spliced in by voice.py pick --pause-after
PAUSE_MARK = "spáhlé"  # a Skotlisti row with this word holds the prediction pause

TITLE = re.compile(r"^# Kafli (\d{2}) – \S.*$")
TAG = re.compile(r"\[[^\]]*\]")
URL = re.compile(r"https?://\S+")


def max_total(nn: str | None) -> int:
    """Kafli nn's longest TOTAL in frames: pipeline.json's maxTotalBy[nn] (Ruling 29: 3000, about 100 s, for 05, 07
    and 09), else maxTotal (2700, 90 s)"""
    return PIPELINE.get("maxTotalBy", {}).get(nn, PIPELINE["maxTotal"])


def max_seconds(nn: str | None) -> float:
    """Kafli nn's cap in seconds, which --strict holds the estimate to"""
    return max_total(nn) / PIPELINE["fps"]


def chapter(text: str) -> str | None:
    """the NN of the script's title line "# Kafli NN – …", or None"""
    first = next((l for l in text.splitlines() if l.strip()), "")
    m = TITLE.match(first)
    return m.group(1) if m else None


def _is_digit(c: str) -> bool:
    """Any number character: 0-9 and other decimal digits (Nd), and ², ₂, ½ (No)."""
    return unicodedata.category(c) in ("Nd", "No")


def _abbreviations(text: str) -> list[str]:
    """Listed abbreviations that stand as words of their own: a letter at either edge must not touch
    another letter, so 'm.' does not match the end of 'straum.', but 'km' matches inside 'km²'."""
    found = []
    for a in ABBREVIATIONS:
        for m in re.finditer(re.escape(a), text, re.IGNORECASE):
            before = text[m.start() - 1] if m.start() > 0 else " "
            after = text[m.end()] if m.end() < len(text) else " "
            if not (a[0].isalpha() and before.isalpha()) and not (a[-1].isalpha() and after.isalpha()):
                found.append(a)
                break
    return found


def _sections(text: str) -> tuple[list[str], dict[str, str]]:
    """Level-2 headings in file order, and each one's body (up to the next level-2 heading)."""
    order, body, cur = [], {}, None
    for line in text.splitlines():
        if line.startswith("## "):
            cur = line[3:].strip()
            order.append(cur)
            body[cur] = ""
        elif cur is not None:
            body[cur] += line + "\n"
    return order, body


def _first_table(body: str) -> list[list[str]]:
    """Rows (header first, separator dropped) of the first Markdown table in a section."""
    rows, started = [], False
    for line in body.splitlines():
        s = line.strip()
        if s.startswith("|"):
            started = True
            cells = [c.strip() for c in s.strip("|").split("|")]
            if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                rows.append(cells)
        elif started:
            break
    return rows


def _facts(body: str) -> list[str]:
    """The fact bullets ("- " or "* "), each joined with its continuation lines (indented, up to a blank line or the
    next bullet), without the bullet mark."""
    facts, open_ = [], False
    for line in body.splitlines():
        s = line.strip()
        if s.startswith(("- ", "* ")):
            facts.append(s[2:])
            open_ = True
        elif s and open_ and line[:1].isspace():
            facts[-1] += " " + s
        else:
            open_ = False
    return facts


def word_count(voice: str) -> int:
    """Spoken words: [tags] removed, tokens without a letter or digit (–, ...) not counted."""
    return sum(1 for tok in TAG.sub(" ", voice).split() if re.search(r"\w", tok))


def raddtexti(path: str) -> str:
    """The Raddtexti section's text, stripped: exactly what the voice engine reads."""
    with open(path, encoding="utf-8") as f:
        _, body = _sections(f.read())
    return body.get("Raddtexti", "").strip()


def estimate(path: str) -> tuple[float, int, int]:
    """(estimated length in seconds, spoken words, prediction pauses) of the script's voice once picked"""
    with open(path, encoding="utf-8") as f:
        _, body = _sections(f.read())
    n = word_count(body.get("Raddtexti", "").strip())
    rows = _first_table(body.get("Skotlisti", ""))[1:]
    pauses = sum(1 for r in rows if PAUSE_MARK in " ".join(r).lower())
    return n / WORDS_PER_S + TAIL_S + PAUSE_S * pauses, n, pauses


def check(path: str, strict: bool = False) -> list[str]:
    """Icelandic error messages for the script at path; empty when it is OK. strict: also its estimated length."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    errs: list[str] = []

    first = next((l for l in text.splitlines() if l.strip()), "")
    if not TITLE.match(first):
        errs.append("Fyrsta lína á að vera „# Kafli NN – titill“.")
    # --strict takes the cap from the title, voice.py pick from the folder: they must name the same chapter
    named = re.fullmatch(r"kafli-(\d{2})\.md", os.path.basename(path))
    if named and chapter(text) not in (None, named.group(1)):
        errs.append(f"Titillinn nefnir Kafla {chapter(text)} en skráin er {os.path.basename(path)}; "
                    "lagaðu titilinn eða skráarnafnið.")

    order, body = _sections(text)
    for s in SECTIONS:
        if s not in body:
            errs.append(f"Hluta vantar: „## {s}“.")
    found = [s for s in order if s in SECTIONS]
    if found != [s for s in SECTIONS if s in found]:
        errs.append("Hlutarnir eru í rangri röð; röðin á að vera: " + ", ".join(SECTIONS) + ".")

    if "Staðreyndir og heimildir" in body:
        facts = _facts(body["Staðreyndir og heimildir"])
        if not facts:
            errs.append("Engar staðreyndir: hver staðreynd er punktur með heimild (slóð).")
        for fact in facts:
            if not URL.search(fact):
                errs.append(f"Staðreynd án heimildar (vantar slóð): {fact}")

    if "Handrit" in body:
        rows = _first_table(body["Handrit"])
        if not rows or rows[0][:2] != ["Taktur", "Lína"]:
            errs.append("Handrit vantar töfluna | Taktur | Lína |.")
        else:
            beats = [r[0].strip("* ") for r in rows[1:]]
            for b in BEATS:
                if not any(x.startswith(b) for x in beats):
                    errs.append(f"Taktur vantar í Handrit: {b}.")

    if "Skotlisti" in body:
        rows = _first_table(body["Skotlisti"])
        if len(rows) < 2 or rows[0][:4] != SKOTLISTI_COLS:
            errs.append("Skotlisti vantar töfluna | " + " | ".join(SKOTLISTI_COLS) + " | með minnst einni línu.")

    if "Raddtexti" in body:
        voice = TAG.sub(" ", raddtexti(path))
        digits = [tok for tok in voice.split() if any(_is_digit(c) for c in tok)]
        if digits:
            errs.append("Raddtexti má ekki innihalda tölustafi (skrifaðu tölur með orðum): " + ", ".join(digits))
        abbrs = _abbreviations(voice)
        if abbrs:
            errs.append("Raddtexti má ekki innihalda skammstöfun (skrifaðu fullum stöfum): " + ", ".join(abbrs))
        n = word_count(voice)
        if not MIN_WORDS <= n <= MAX_WORDS:
            errs.append(f"Raddtexti: orðafjöldi {n} er utan marka {MIN_WORDS}–{MAX_WORDS}.")
        if strict:
            s, n, pauses = estimate(path)
            cap = max_seconds(chapter(text))
            if s > cap:
                errs.append(f"Raddtexti: áætluð lengd {s:.1f} s ({n} orð, {pauses} spáhlé) er yfir {cap:.0f} s; "
                            "styttu hann um heilar setningar.")
    return errs


def main(argv: list[str]) -> int:
    strict = "--strict" in argv
    paths = [a for a in argv if a != "--strict"]
    if not paths:
        print(__doc__)
        return 2
    bad = False
    for p in paths:
        errs = check(p, strict)
        if errs:
            bad = True
            for e in errs:
                print(f"{p}: {e}")
        else:
            s, n, pauses = estimate(p)
            with open(p, encoding="utf-8") as f:
                cap = max_seconds(chapter(f.read()))
            over = f" – yfir {cap:.0f} s, svo --strict hafnar honum" if s > cap else ""
            print(f"{p}: OK – {n} orð og {pauses} spáhlé, um {s:.1f} s{over}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
