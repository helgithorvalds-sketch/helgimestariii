# Soundtrack for Auraráð Kafli 4, "Af hverju borgum við í lífeyrissjóð?": its data (effects, beds, music sections, pause)
# on the shared engine audio/mixkit.py (voice on top, music ducked under it and out for the pause, -14 LUFS / -1 dBTP,
# 48 kHz, exactly the picture's length). Calm and educational: small, soft hits on the boards, nothing loud.
# Usage: python3 audio/kafli04_mix.py [out.wav]   (default public/audio/kafli04-mix.wav)
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixkit  # noqa: E402
from mixkit import Chapter, fx  # noqa: E402

POP, TICK, THUMP, SWOOSH, WOOSH, SHIMMER = (
    "fs-321163.mp3", "fs-418896.mp3", "fs-683031.mp3", "fs-632763.mp3", "fs-683096.mp3", "fs-714565.mp3")
COIN, COINS, PAPER, DING, SPOP, BUZZ = "syn-coin.wav", "syn-coins.wav", "syn-paper.wav", "syn-ding.wav", "syn-pop.wav", "syn-buzz.wav"

EFFECTS = [
    # rows 1-2: the pay, the 4 %, the question
    fx("cue:laun-4", SPOP, -15),
    fx("cue:laun-sjodur", COIN, -15),
    fx("cue:spurning-merki", POP, -15),
    # rows 3-8: Amma's pension
    fx("cue:badge-40", SPOP, -15),
    fx("cue:badge-1", SPOP, -15),
    fx("cue:elli-nafn", PAPER, -15),
    fx("cue:elli-sjodur", COINS, -16),
    # rows 9-12: the numbers
    fx("cue:turn-vex", WOOSH, -17),
    fx("cue:slam-8878", POP, -13),
    fx("cue:slam-225", POP, -13),
    fx("cue:sulur-island", SPOP, -15),
    # rows 13-24: the snowball, contributions, growth, the example
    fx("shot:13", WOOSH, -18),
    fx("cue:snjor-mynt", COIN, -15),
    fx("cue:fotur-thu", SPOP, -15), fx("cue:fotur-ellefu", SPOP, -15),
    fx("cue:slam-155", POP, -13),
    fx("shot:18", SHIMMER, -17),
    fx("cue:fjarfest-avaxtar", COINS, -16),
    fx("cue:lag-vaxtavextir", SHIMMER, -16),
    fx("cue:slam-1000", POP, -13),
    fx("cue:verdb-35", SPOP, -15),
    fx("cue:verdb-verdbolga", TICK, -16),
    fx("cue:badge-1400", SPOP, -15),
    fx("cue:badge-2800", SPOP, -15),
    fx("cue:slam-5600", POP, -13),
    # rows 27-31: insurance
    fx("cue:trygging-snu", WOOSH, -16),
    fx("cue:samtr-regnhlif", SWOOSH, -16),
    fx("cue:orka-slys", THUMP, -17),
    fx("cue:orka-umslag", PAPER, -15),
    fx("cue:born-umslag", PAPER, -15),
    # rows 33-35: an ageing nation
    fx("cue:eldast-fimm", SPOP, -15),
    fx("cue:tvaer-hlutfall", SPOP, -15),
    fx("cue:thungt-sag", THUMP, -16),
    # rows 37-38: the summary
    fx("cue:saman-sparn", SPOP, -15), fx("cue:saman-trygg", SPOP, -15),
    fx("cue:thrju-fotur", SPOP, -15),
    fx("cue:thrju-vaxa", SHIMMER, -17),
    fx("cue:thrju-baka", DING, -15),
    fx("shot:39/b", SHIMMER, -17, df=-10),
]

CH = Chapter(
    nn="04",
    effects=EFFECTS,
    music_sections=mixkit.chosen_take("04")["sections"],
    beds=[],
    pause=("shot:25", "shot:26"),  # Kári's „…mestu máli?“ holds before „Einmitt.“
    loop=None,
)

if __name__ == "__main__":
    mixkit.run(CH, sys.argv[1] if len(sys.argv) > 1 else None)
