# Soundtrack for Kafli 1, "Heimaey 1973": Chapter 1's data (its effects, beds, music sections, pause pair and music
# loop) on the shared engine audio/mixkit.py, which pins every effect to a cue, shot or word, ducks the music under
# the voice, takes it out for the prediction pause and masters to -14 LUFS / -1 dBTP at 48 kHz, exactly the picture's
# length. The music sections (those of the chosen take) and the loop are the music's own record,
# hljod/kafli01/music.json.
# Usage: python3 audio/kafli01_mix.py [out.wav]   (default public/audio/kafli01-mix.wav)
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixkit  # noqa: E402
from mixkit import FPS, Chapter, fx  # noqa: E402

PEAKS = mixkit.peaks()  # measured energy peaks (seconds into each file) from the Freesound manifest

POP, SPLASH, BUBBLES, TICK, THUMP = "fs-321163.mp3", "fs-442773.mp3", "fs-539823.mp3", "fs-418896.mp3", "fs-683031.mp3"
WOOSH, RISER, IMPACT, SHIMMER, PLUNGE, SWOOSH = "fs-683096.mp3", "fs-503813.mp3", "fs-754564.mp3", "fs-714565.mp3", "fs-786514.mp3", "fs-632763.mp3"
RUMBLE, QUAKE, STEAM, HOSE, HORN, WAVES, WIND, CHEER = (
    "fs-184313.mp3", "fs-222521.mp3", "fs-365071.mp3", "fs-675571.mp3", "fs-441223.mp3", "fs-384359.mp3", "fs-525292.mp3", "fs-333404.mp3")

# the hits, pinned to the picture
EFFECTS = [
    # rows 1-2, the hook: the lava wall hisses under the hoses; "BRUNASLÖNGUR?!" slams with the flash
    fx("shot:1", STEAM, -4, df=6),
    fx("shot:2", STEAM, -4, df=4),
    fx("cue:slam-hose", WOOSH, -11, df=-3),
    fx("cue:slam-hose", IMPACT, -9),
    fx("cue:slam-hose", SPLASH, -12),
    # rows 3-8, the 1973 night: the date, the clock ticking into the tear
    fx("cue:badge-jan", POP, -12),
    fx("cue:badge-clock", TICK, -13, until="cue:burst-bumm", fout=0.03),
    # BÚMM: the ground tears open (white flash + burst)
    fx("cue:burst-bumm", RISER, -8, df=-1),
    fx("cue:burst-bumm", IMPACT, -5, skip=0.55, pin=PEAKS[IMPACT]),  # swells trimmed: "nótt" stays clear
    fx("cue:burst-bumm", QUAKE, -10, skip=0.7, dur=1.4, fin=0.01, fout=0.9),  # the crack starts on the flash
    fx("shot:7", HORN, -19, df=6, skip=1.9, dur=4.6, fout=1.2),  # the boats leave the harbour
    # row 9, the stakes board: harbour, fish, town crossed out
    fx("cue:stakes", SWOOSH, -11),
    fx("cue:x-hofn", THUMP, -11),
    fx("cue:x-fiskur", THUMP, -11),
    fx("cue:x-baer", THUMP, -12),
    # rows 10-21, the explanation in the stofa and on the boards
    fx("word:af#0", POP, -12, df=-2),  # "AF HVERJU?" on its field
    fx("cue:map", SWOOSH, -11),
    fx("cue:map-rift", PLUNGE, -16),
    fx("cue:plates", SWOOSH, -11),
    fx("cue:slam-2cm", POP, -7),
    fx("cue:toe", POP, -12),
    fx("cue:lamp", SWOOSH, -11),
    fx("cue:lamp-rise", BUBBLES, -8, skip=0.25, dur=3.0, fin=0.2, fout=0.6),
    fx("cue:lamp-in", BUBBLES, -10, skip=1.5, dur=2.5, fin=0.2, fout=0.6),
    fx("cue:tag-lettari", POP, -12),
    fx("cue:tag-berg", POP, -12),
    fx("cue:tag-vax", POP, -12),
    fx("word:slökktuð#0", HOSE, -6, df=-2, skip=1.0, dur=1.0, fin=0.05, fout=0.4),  # Kári's imaginary "PSSSS!"
    fx("cue:slam-1000", POP, -6),
    fx("cue:cool", SWOOSH, -11),
    # STORKNAR: after the silent pause the drop lands (cool-snap + 5 frames), the kvika snaps to rock, the
    # thermometer plunges. The impact starts at its peak (its swell trimmed) so nothing sounds inside the pause.
    fx("cue:cool-snap", IMPACT, -7, df=5, skip=0.55, pin=PEAKS[IMPACT]),
    fx("cue:cool-snap", STEAM, -2, df=5, skip=0.6, fin=0.01),  # the hiss rises from the landing into its burst
    fx("cue:cool-snap", QUAKE, -15, df=5, skip=0.7, dur=1.4, fin=0.01, fout=0.8),  # the kvika cracks into rock
    fx("cue:cool-snap", PLUNGE, -13, df=6),
    fx("cue:cool-rock", THUMP, -12),
    # rows 22-26, the fight and the win: the pump ship's hoses, six million tonnes, the wall, the boat home
    fx("shot:23", STEAM, -5, df=10),
    fx("cue:badge-months", POP, -12),
    fx("cue:slam-6m", POP, -7),
    fx("cue:slam-6m", SPLASH, -13),
    fx("shot:24", STEAM, -4, df=8),
    fx("word:storknar#1", STEAM, -4),  # the front cools into a wall
    fx("cue:slam-100m", POP, -6),
    fx("shot:27", HORN, -19, skip=9.6, until="shot:28", fout=0.8),
    fx("cue:stamp-saved", THUMP, -7),
    fx("cue:stamp-saved", CHEER, -18, df=12),
    # rows 27-31, today: the new land, the storm breakers, the last word
    fx("cue:slam-area", POP, -7, df=1, skip=0.27, pin=PEAKS[POP]),  # swells trimmed and one frame on: they start
    fx("cue:slam-area", SHIMMER, -12, df=1, skip=0.7, pin=PEAKS[SHIMMER]),  # after the soft "um" before "þrjú"
    fx("shot:30", WAVES, -10, df=20, skip=7.707 - 20 / FPS, pin=7.707, until="shot:31", fin=0.1, fout=0.5),  # from the cut
    fx("word:lið#0/b", SHIMMER, -13, skip=0.65, pin=PEAKS[SHIMMER]),  # the button, after the last word (swell trimmed)
]

# the ambiences under the words (in this order: the engine sums them as listed)
BEDS = [
    # rows 1-2: hoses spray the lava wall, which rumbles
    fx("shot:1", HOSE, -3, skip=0.4, until="shot:3", fin=0.25, fout=0.5),
    fx("shot:1", RUMBLE, -17, skip=0.5, until="shot:3", fin=0.4, fout=0.5),
    # rows 3-8: winter wind over the sleeping town; after BÚMM the eruption rumbles on under the flight
    fx("shot:3", WIND, -12, skip=15.0, until="shot:4", fin=0.5, fout=0.6),
    fx("cue:burst-bumm", RUMBLE, -15, skip=6.0, until="shot:10", fin=0.8, fout=1.0),
    fx("shot:9", BUBBLES, -6, skip=0.25, until="shot:10", fin=0.3, fout=0.4),  # the lava creeps on
    # rows 10-21: the plates pull apart; the front bubbles
    fx("cue:plates-apart", RUMBLE, -18, skip=2.0, dur=2.4, fin=0.3, fout=0.8),
    fx("shot:20", BUBBLES, -8, skip=0.25, until="cue:slam-1000", fin=0.3, fout=0.3),
    fx("shot:20", RUMBLE, -18, skip=12.0, until="shot:21", fin=0.4, fout=0.5),
    # rows 22-26: the pump ship's hoses, the wall
    fx("shot:23", HOSE, -2, skip=3.0, until="shot:24", fin=0.3, fout=0.2),
    fx("shot:24", HOSE, 0, skip=6.0, until="shot:25", fout=0.4),
    fx("shot:25", RUMBLE, -18, skip=18.0, until="shot:26", fin=0.4, fout=0.6),
    # rows 27-31: wind over the storm breakers, then Eldfell over the town
    fx("shot:30", WIND, -16, skip=17.0, until="shot:31", fin=0.4, fout=0.5),
    fx("shot:32", WIND, -18, skip=24.0, until="shot:32/b", fin=0.6, fout=0.8),
]

MUSIC = mixkit.music_record("01")
CH = Chapter(
    nn="01",
    effects=EFFECTS,
    music_sections=mixkit.chosen_take("01")["sections"],  # take 2's: shot:1, shot:3, cue:burst-bumm, shot:11, 23, 28, end
    beds=BEDS,
    pause=("cool-hover", "cool-snap"),  # silent from the end of "kólnar?" to the STORKNAR sting
    loop=MUSIC["callback_loop"],  # take 2's warm section, two bars looped under the callback
)

if __name__ == "__main__":
    mixkit.run(CH, sys.argv[1] if len(sys.argv) > 1 else None)
