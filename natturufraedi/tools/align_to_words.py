#!/usr/bin/env python3
"""ElevenLabs character alignment -> word timings (the `Word` type in src/shared/timing.ts).

Usage: align_to_words.py <take-N.align.json> <words.json> [tempo=1.12]

- Words are runs of non-space characters; `[audio tags]` are spoken directions, not words, and are dropped
  (also when they hold a space or touch a word). Runs with no letter or digit (`...`, `–`) are pauses, not words,
  so the count matches handrit_check.word_count.
- A word's start is its first character's start ÷ tempo and its end its last character's end ÷ tempo: the voice is
  generated at speed 1.0 and sped up with `ffmpeg atempo=<tempo>`.
- Ruling 10: a hyphen between two letters is a voice respelling (`fleka-skilum`) and is removed from the displayed
  word, so captions show `flekaskilum`. Other dashes are left as they are.
"""
import json
import re
import sys

TAG = re.compile(r"\[[^\]]*\]")
RESPELL = re.compile(r"(?<=[^\W\d_])-(?=[^\W\d_])")  # ASCII hyphen with a letter on each side


def display(word: str) -> str:
    """The word as captions show it: respelling hyphens removed."""
    return RESPELL.sub("", word)


def words_from_alignment(alignment: dict, tempo: float) -> list[dict]:
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    text = "".join(chars)
    if len(text) != len(chars):
        raise ValueError("alignment characters must be single characters")
    skip = [c.isspace() for c in chars]
    for m in TAG.finditer(text):
        skip[m.start():m.end()] = [True] * (m.end() - m.start())

    words: list[dict] = []
    k = 0
    while k < len(chars):
        if skip[k]:
            k += 1
            continue
        a = k
        while k < len(chars) and not skip[k]:
            k += 1
        tok = text[a:k]
        if re.search(r"\w", tok):
            words.append({"i": len(words), "word": display(tok), "start": starts[a] / tempo, "end": ends[k - 1] / tempo})
    return words


def write_words(align_json: str, dst: str, tempo: float) -> list[dict]:
    """Reads a take's .align.json and writes words.json (times rounded to the millisecond, as Geysir's)."""
    with open(align_json, encoding="utf-8") as f:
        alignment = json.load(f)["alignment"]
    words = [{**w, "start": round(w["start"], 3), "end": round(w["end"], 3)}
             for w in words_from_alignment(alignment, tempo)]
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=0)
        f.write("\n")
    return words


def main(argv: list[str]) -> int:
    if len(argv) not in (2, 3):
        print(__doc__.strip().splitlines()[2])
        return 2
    words = write_words(argv[0], argv[1], float(argv[2]) if len(argv) == 3 else 1.12)
    print(f"{argv[1]}: {len(words)} words" + (f", last ends at {words[-1]['end']:.3f} s" if words else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
