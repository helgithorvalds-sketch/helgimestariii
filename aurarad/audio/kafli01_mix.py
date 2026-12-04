# Soundtrack for Auraráð Kafli 1, "Við borgum skatta": its data (effects, beds, music sections, pause) on the shared
# engine audio/mixkit.py (voice on top, music ducked under it and out for the pause, -14 LUFS / -1 dBTP, 48 kHz,
# exactly the picture's length). Calm and educational: small, soft hits on the boards, nothing loud.
# Usage: python3 audio/kafli01_mix.py [out.wav]   (default public/audio/kafli01-mix.wav)
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixkit  # noqa: E402
from mixkit import Chapter, fx  # noqa: E402

POP, TICK, THUMP, SWOOSH, WOOSH, SHIMMER, WIND = (
    "fs-321163.mp3", "fs-418896.mp3", "fs-683031.mp3", "fs-632763.mp3", "fs-683096.mp3", "fs-714565.mp3", "fs-525292.mp3")
COIN, COINS, KACHING, PAPER, DING, SPOP = "syn-coin.wav", "syn-coins.wav", "syn-kaching.wav", "syn-paper.wav", "syn-ding.wav", "syn-pop.wav"

EFFECTS = [
    # rows 3-7: the game, the till, the VAT split and the price tags
    fx("cue:slam-10000", KACHING, -12),
    fx("cue:skipting-split", PAPER, -14),
    fx("cue:skipting-rikid", COIN, -13),
    fx("cue:slam-1935", POP, -13),
    fx("cue:verdmidi-lok", SPOP, -14),
    fx("cue:thrir-heyrnartol", SPOP, -15),
    fx("cue:thrir-skor", SPOP, -15),
    fx("cue:thrir-hamborgari", SPOP, -15),
    # rows 10-13: the class pizza and the shared pot
    fx("cue:pitsa-inn", SWOOSH, -15),
    fx("cue:slam-dyrt", THUMP, -14),
    fx("cue:pitsa-mynt", COINS, -14),
    fx("cue:pitsa-pottur", COIN, -14),
    fx("cue:pitsa-thjonusta", SHIMMER, -17),
    # row 14: the street's services light up one by one
    fx("cue:gata-skoli", DING, -18), fx("cue:gata-sjukrahus", DING, -18), fx("cue:gata-logregla", DING, -18),
    fx("cue:gata-slokkvilid", DING, -18), fx("cue:gata-vegir", DING, -18), fx("cue:gata-ljos", DING, -18),
    # rows 15-17: the bike, the hospital, the bill
    fx("cue:hjol-dettur", THUMP, -14),
    fx("cue:hjol-reikningur", PAPER, -14),
    fx("cue:hjol-strik", SWOOSH, -16),
    # rows 19-23: income tax, the brackets, the worked example
    fx("cue:slam-tekjuskattur", POP, -13),
    fx("cue:slam-400", PAPER, -14),
    fx("cue:threp-troppur", SWOOSH, -16),
    fx("cue:slam-3149", POP, -13),
    fx("cue:slam-126", POP, -13),
    # rows 26-30: the personal allowance cuts the tax
    fx("cue:afslattur-skjoldur", WOOSH, -16),
    fx("cue:slam-72492", POP, -13),
    fx("cue:afslattur-sker", SWOOSH, -15),
    fx("cue:slam-53", DING, -14),
    # rows 33-38: 0 kr., the meter, sixteen, the bank, the summary
    fx("cue:slam-0", DING, -14),
    fx("cue:maelir-fylla", SWOOSH, -17),
    fx("cue:ara-16", SPOP, -14),
    fx("cue:banki-0", TICK, -16),
    fx("cue:samantekt-vsk", SPOP, -15), fx("cue:samantekt-tekju", SPOP, -15), fx("cue:samantekt-afslattur", SPOP, -15),
    # the last word: a soft shimmer as the lamps glow
    fx("shot:39/b", SHIMMER, -16, df=-10),
]

BEDS = [
    fx("shot:39", WIND, -22, skip=20.0, until="shot:39/b", fin=0.6, fout=0.8),  # a quiet evening breeze home
]

CH = Chapter(
    nn="01",
    effects=EFFECTS,
    music_sections=mixkit.chosen_take("01")["sections"],
    beds=BEDS,
    pause=("shot:24", "shot:25"),  # Kári's „…af laununum mínum?“ holds; the reveal is "Ekki alveg"
    loop=None,
)

if __name__ == "__main__":
    mixkit.run(CH, sys.argv[1] if len(sys.argv) > 1 else None)
