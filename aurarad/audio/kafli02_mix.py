# Soundtrack for Auraráð Kafli 2, "Launaseðillinn": its data (effects, beds, music sections, pause) on the shared engine
# audio/mixkit.py (voice on top, music ducked under it and out for the pause, -14 LUFS / -1 dBTP, 48 kHz, exactly the
# picture's length). Calm and educational: small, soft hits on the boards, nothing loud.
# Usage: python3 audio/kafli02_mix.py [out.wav]   (default public/audio/kafli02-mix.wav)
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixkit  # noqa: E402
from mixkit import Chapter, fx  # noqa: E402

POP, TICK, THUMP, SWOOSH, WOOSH, SHIMMER = (
    "fs-321163.mp3", "fs-418896.mp3", "fs-683031.mp3", "fs-632763.mp3", "fs-683096.mp3", "fs-714565.mp3")
COIN, COINS, PAPER, DING, SPOP, BUZZ = "syn-coin.wav", "syn-coins.wav", "syn-paper.wav", "syn-ding.wav", "syn-pop.wav", "syn-buzz.wav"

EFFECTS = [
    # rows 1-5: the phone, the first job, the contract, payday
    fx("cue:simi-app", TICK, -17),
    fx("cue:simi-springur", BUZZ, -18),
    fx("cue:badge-18", SPOP, -15),
    fx("cue:samningur-stimpill", THUMP, -15),
    fx("cue:slam-481932", POP, -13),
    fx("cue:badge-manadamot", SPOP, -15),
    # rows 6-9: the surprise, the dream
    fx("cue:slam-386083", POP, -13),
    fx("cue:badge-95849", SPOP, -15),
    fx("cue:draumur", WOOSH, -17),
    # rows 10-17: the payslip, line by line
    fx("cue:sedill", PAPER, -14),
    fx("cue:sedill-bendill", TICK, -17),
    fx("cue:sedill-stafli", COINS, -16),
    fx("cue:slam-481932b", POP, -13),
    fx("cue:sedill-baukur", COIN, -15),
    fx("cue:framtid-sneid", SWOOSH, -17),
    fx("cue:framtid-gomul", SHIMMER, -17),
    fx("cue:slam-19277", POP, -13),
    fx("cue:baukur-las", TICK, -16),
    fx("cue:slam-3374", POP, -13),
    fx("cue:felag-laun", SPOP, -16), fx("cue:felag-orlof", SPOP, -16),
    fx("cue:felag-rettindi", SPOP, -16), fx("cue:felag-hjalp", SPOP, -16),
    # rows 19-25: the withholding tax, the example
    fx("cue:stadgr-lina", PAPER, -15),
    fx("cue:hlid-fer", SWOOSH, -17),
    fx("cue:hlid-strika", TICK, -16),
    fx("cue:daemi", PAPER, -15),
    fx("cue:slam-462655", POP, -13),
    fx("cue:slam-145690", POP, -13),
    # rows 26-31: the allowance, take-home pay, what it is used for
    fx("cue:skjoldur-inn", WOOSH, -16),
    fx("cue:slam-73198", POP, -13),
    fx("cue:slam-152", POP, -13),
    fx("cue:helmingur-klofnar", SWOOSH, -17),
    fx("cue:slam-386083b", COINS, -15),
    fx("cue:nota-mat", SPOP, -16), fx("cue:nota-simi", SPOP, -16),
    fx("cue:nota-straeto", SPOP, -16), fx("cue:nota-lagt", SPOP, -16),
    fx("cue:slam-radstofun", POP, -14),
    # rows 32-35: the hidden line, the employer's share
    fx("cue:bakhlid-snyst", WOOSH, -16),
    fx("cue:bakhlid-gloir", SHIMMER, -17),
    fx("cue:motframlag-fylla", COINS, -16),
    fx("cue:slam-55422", POP, -13),
    fx("cue:vog-hallar", THUMP, -16),
    # rows 36-38: the summary, the callback
    fx("cue:samantekt-slip", PAPER, -15),
    fx("cue:samantekt-heild", SPOP, -15), fx("cue:samantekt-lif", SPOP, -15), fx("cue:samantekt-felag", SPOP, -15),
    fx("cue:samantekt-skattur", SPOP, -15), fx("cue:samantekt-utborgad", DING, -15),
    fx("shot:38/b", SHIMMER, -17, df=-10),
]

CH = Chapter(
    nn="02",
    effects=EFFECTS,
    music_sections=mixkit.chosen_take("02")["sections"],
    beds=[],
    pause=("shot:7", "shot:8"),  # the spliced hold after „…krónur“ before Kári's line
    loop=None,
)

if __name__ == "__main__":
    mixkit.run(CH, sys.argv[1] if len(sys.argv) > 1 else None)
