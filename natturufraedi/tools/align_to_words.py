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


def _tokens(alignment: dict):
    """(token, first char index, one past the last char index) for each whitespace-separated run outside tags."""
    chars = alignment["characters"]
    text = "".join(chars)
    if len(text) != len(chars):
        raise ValueError("alignment characters must be single characters")
    skip = [c.isspace() for c in chars]
    for m in TAG.finditer(text):
        skip[m.start():m.end()] = [True] * (m.end() - m.start())
    k = 0
    while k < len(chars):
        if skip[k]:
            k += 1
            continue
        a = k
        while k < len(chars) and not skip[k]:
            k += 1
        if re.search(r"\w", text[a:k]):
            yield text[a:k], a, k


def words_from_alignment(alignment: dict, tempo: float) -> list[dict]:
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    return [{"i": i, "word": display(tok), "start": starts[a] / tempo, "end": ends[k - 1] / tempo}
            for i, (tok, a, k) in enumerate(_tokens(alignment))]


def speech_ends(alignment: dict, tempo: float) -> list[float]:
    """Per word, the end of its last letter or digit ÷ tempo. A word's `end` also covers trailing punctuation,
    which is where ElevenLabs puts the pause after it."""
    ends = alignment["character_end_times_seconds"]
    out = []
    for tok, a, k in _tokens(alignment):
        last = max(j for j, c in enumerate(tok) if re.match(r"\w", c))
        out.append(ends[a + last] / tempo)
    return out


def dump_words(words: list[dict], dst: str) -> list[dict]:
    """Writes words.json as Geysir's: only i, word, start, end, with times rounded to the millisecond."""
    out = [{"i": w["i"], "word": w["word"], "start": round(w["start"], 3), "end": round(w["end"], 3)} for w in words]
    with open(dst, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=0)
        f.write("\n")
    return out


def write_words(align_json: str, dst: str, tempo: float) -> list[dict]:
    """Reads a take's .align.json and writes words.json."""
    with open(align_json, encoding="utf-8") as f:
        alignment = json.load(f)["alignment"]
    return dump_words(words_from_alignment(alignment, tempo), dst)


def main(argv: list[str]) -> int:
    if len(argv) not in (2, 3):
        print(__doc__.strip().splitlines()[2])
        return 2
    words = write_words(argv[0], argv[1], float(argv[2]) if len(argv) == 3 else 1.12)
    print(f"{argv[1]}: {len(words)} words" + (f", last ends at {words[-1]['end']:.3f} s" if words else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
