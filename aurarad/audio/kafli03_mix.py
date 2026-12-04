# Soundtrack for Auraráð Kafli 3, "Uppsafnaður persónuafsláttur": its data (effects, beds, music sections, pause) on the
# shared engine audio/mixkit.py (voice on top, music ducked under it and out for the pause, -14 LUFS / -1 dBTP, 48 kHz,
# exactly the picture's length). Calm and educational: small, soft hits on the boards, nothing loud.
# Usage: python3 audio/kafli03_mix.py [out.wav]   (default public/audio/kafli03-mix.wav)
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixkit  # noqa: E402
from mixkit import Chapter, fx  # noqa: E402

POP, TICK, THUMP, SWOOSH, WOOSH, SHIMMER = (
    "fs-321163.mp3", "fs-418896.mp3", "fs-683031.mp3", "fs-632763.mp3", "fs-683096.mp3", "fs-714565.mp3")
COIN, COINS, PAPER, DING, SPOP, BUZZ = "syn-coin.wav", "syn-coins.wav", "syn-paper.wav", "syn-ding.wav", "syn-pop.wav", "syn-buzz.wav"

EFFECTS = [
    # rows 1-2: the recap, the shield, the months without work
    fx("cue:upp-skjoldur", WOOSH, -16),
    fx("cue:upp-72492", POP, -13),
    fx("cue:ar-hverfur", SWOOSH, -17),
    # rows 3-8: the summer job, the two payslips
    fx("cue:chip-juni", SPOP, -16), fx("cue:chip-juli", SPOP, -16), fx("cue:chip-agust", SPOP, -16),
    fx("cue:slam-404823", PAPER, -14),
    fx("cue:sedlar", PAPER, -15),
    fx("cue:slam-50", POP, -13),
    fx("cue:slam-0kari", DING, -14),
    # rows 9-12: the allowance every month, unused, building up
    fx("cue:sextan-16", SPOP, -15),
    fx("cue:slam-72492", POP, -13),
    fx("cue:onotad-hverfur", SWOOSH, -17),
    fx("cue:onotad-safnast", SHIMMER, -17),
    # rows 13-15: the phone credit; it resets at new year
    fx("cue:simi-inneign", TICK, -16),
    fx("cue:simi-geymist", TICK, -16),
    fx("cue:simi-aramot", SHIMMER, -16),
    # rows 16-20: Kári's months, the meter, 0 kr.
    fx("cue:kari-hverjum", TICK, -17),
    fx("cue:slam-434952", POP, -13),
    fx("cue:slam-0sumar", DING, -14),
    # rows 22-25: the lock; the service site; the statement flies; the lock opens
    fx("cue:las-sjalfkrafa", BUZZ, -18),
    fx("cue:vefur-senda", WOOSH, -16),
    fx("cue:vefur-opnast", DING, -15),
    fx("cue:soley-of", COINS, -16),
    # rows 27-29: the tax return and the refund
    fx("cue:uppgjor-framtal", PAPER, -15),
    fx("cue:uppgjor-endur", COINS, -15),
    # rows 30-33: Bjarki and the children's rules
    fx("cue:chip-15", SPOP, -15),
    fx("cue:slam-300", POP, -13),
    fx("cue:slam-6", POP, -13),
    # rows 34-36: the summary and the reminder
    fx("cue:samantekt-safnast", SPOP, -15), fx("cue:samantekt-bidja", SPOP, -15),
    fx("cue:aminning-vista", DING, -15),
    fx("shot:36/b", SHIMMER, -17, df=-10),
]

CH = Chapter(
    nn="03",
    effects=EFFECTS,
    music_sections=mixkit.chosen_take("03")["sections"],
    beds=[],
    pause=("shot:21", "shot:22"),  # Sóley's „…ekki það sama?“ holds before the answer
    loop=None,
)

if __name__ == "__main__":
    mixkit.run(CH, sys.argv[1] if len(sys.argv) > 1 else None)
