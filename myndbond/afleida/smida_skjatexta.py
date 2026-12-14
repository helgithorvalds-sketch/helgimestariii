# -*- coding: utf-8 -*-
"""Býr til íslenskan skjátexta (texti.srt) út frá tímastimplum ElevenLabs
og upphafstíma hvers bútar í myndbandinu (butatimar.json, skrifað af Manim)."""
import json
import re
from pathlib import Path

from handrit import BUTAR

MAPPA = Path(__file__).parent
HAMARK = 80  # hámarksfjöldi stafa í einum skjátexta


def snid(sek: float) -> str:
    ms = int(round(sek * 1000))
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def skipta(texti: str, upphaf: int):
    """Skiptir texta í búta (setningar, og langar setningar við kommu/bil)."""
    hlutar = []
    for m in re.finditer(r"[^.?!:]+[.?!:]?", texti):
        hlutar.extend(_stytta(m.group(), upphaf + m.start()))
    return [(t.strip(), i + (len(t) - len(t.lstrip())), len(t.strip())) for t, i in hlutar if t.strip()]


def _stytta(t: str, i: int):
    if len(t.strip()) <= HAMARK:
        return [(t, i)]
    midja = len(t) // 2
    kommur = [m.end() for m in re.finditer(r",\s", t) if 25 <= m.end() <= len(t) - 25]
    stadir = kommur or [m.start() for m in re.finditer(r"\s", t)]
    k = min(stadir, key=lambda x: abs(x - midja))
    return _stytta(t[:k], i) + _stytta(t[k:], i + k)


def birting(t: str) -> str:
    t = re.sub(r"\bhá\b", "h", t)
    t = re.sub(r"\bté\b", "t", t)
    return t


def main():
    butatimar = json.loads((MAPPA / "butatimar.json").read_text())
    faerslur = []
    for lykill, _ in BUTAR:
        gogn = json.loads((MAPPA / "hljod" / f"{lykill}.json").read_text())
        r, texti = gogn["rodun"], gogn["texti"]
        for hluti, i, lengd in skipta(texti, 0):
            byrjun = butatimar[lykill] + r["character_start_times_seconds"][i]
            endir = butatimar[lykill] + r["character_end_times_seconds"][i + lengd - 1] + 0.35
            faerslur.append([byrjun, endir, birting(hluti)])
    for a, b in zip(faerslur, faerslur[1:]):
        a[1] = min(a[1], b[0] - 0.02)
    srt = "\n".join(f"{n}\n{snid(b)} --> {snid(e)}\n{t}\n" for n, (b, e, t) in enumerate(faerslur, 1))
    (MAPPA / "texti.srt").write_text(srt, encoding="utf-8")
    print(f"{len(faerslur)} skjátextar skrifaðir í texti.srt")


if __name__ == "__main__":
    main()
