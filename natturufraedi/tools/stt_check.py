#!/usr/bin/env python3
"""Transcribe a take with ElevenLabs Scribe (Icelandic) and report word accuracy against the script.

Usage: stt_check.py <audio> [--out transcript.json]    calls Scribe once (costs quota) and saves its answer
       stt_check.py <audio> --from transcript.json     re-scores a saved answer, no API call

The script is `narration.txt` in the audio's folder. Words are compared lowercased, with [tags] and punctuation
removed and respelling hyphens joined (`gos-hver` is heard as `goshver`), so a respelling is not a miss.
"""
import difflib
import json
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from align_to_words import TAG, display  # noqa: E402


def norm(text: str) -> list[str]:
    text = " ".join(display(t) for t in TAG.sub(" ", text).split())
    return re.sub(r"[^\w ]", " ", text.lower()).split()


def score(ref_text: str, hyp_text: str) -> tuple[int, int, list[tuple[str, str, str]]]:
    """(script words heard, script words, [(op, script words, heard words)] for every difference)."""
    ref, hyp = norm(ref_text), norm(hyp_text)
    sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
    match = sum(b.size for b in sm.get_matching_blocks())
    ops = [(tag, " ".join(ref[i1:i2]), " ".join(hyp[j1:j2]))
           for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != "equal"]
    return match, len(ref), ops


def formatting_only(ref: str, heard: str) -> bool:
    """A difference that is how Scribe writes, not what it heard: word spacing (`jafn hratt`, `sisvona`) or a
    spoken number written in digits (`1973`; check the value by ear)."""
    if ref.replace(" ", "") == heard.replace(" ", ""):
        return True
    return bool(heard) and all(t.isdigit() for t in heard.split()) and not any(c.isdigit() for c in ref)


def transcribe(audio: str) -> dict:
    out = subprocess.run(["curl", "-s", "-X", "POST", "https://api.elevenlabs.io/v1/speech-to-text",
                          "-H", "xi-api-key: proxy-injected",
                          "--form-string", "model_id=scribe_v1", "--form-string", "language_code=isl",
                          "--form-string", "tag_audio_events=false", "-F", f"file=@{audio}"],
                         capture_output=True, text=True).stdout
    try:
        d = json.loads(out)
    except json.JSONDecodeError:
        d = {}
    if "text" not in d:
        print(out[:400])
        sys.exit(1)
    return d


def main(argv: list[str]) -> int:
    if not argv or len(argv) not in (1, 3) or (len(argv) == 3 and argv[1] not in ("--out", "--from")):
        print("\n".join(__doc__.strip().splitlines()[2:4]))
        return 2
    audio = pathlib.Path(argv[0])
    if len(argv) == 3 and argv[1] == "--from":
        d = json.loads(pathlib.Path(argv[2]).read_text(encoding="utf-8"))
    else:
        d = transcribe(str(audio))
        out = pathlib.Path(argv[2]) if len(argv) == 3 else audio.with_suffix(".stt.json")
        out.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    ref = (audio.parent / "narration.txt").read_text(encoding="utf-8")
    match, total, ops = score(ref, d["text"])
    fmt = sum(len(r.split()) for _, r, h in ops if formatting_only(r, h))
    print(f"{audio}: {match}/{total} script words heard correctly ({100 * match / total:.2f}%, "
          f"{'meets' if match >= 0.95 * total else 'below'} 95 %)")
    print(f"   counting {fmt} spacing/digit words as heard: {match + fmt}/{total} ({100 * (match + fmt) / total:.2f}%)")
    for tag, r, h in ops:
        note = "  [formatting]" if formatting_only(r, h) else ""
        print(f"   {tag:8s} script: {r!r:45s} heard: {h!r}{note}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
