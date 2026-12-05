# Soundtrack for Kafli 2, "Skeiðarárhlaupið 1996": Chapter 2's data (its effects, beds, music sections, pause pair and
# music loop) on the shared engine audio/mixkit.py, which pins every effect to a cue, shot or word, ducks the music under
# the voice, takes it and every effect out for the prediction pause and masters to -14 LUFS / -1 dBTP at 48 kHz,
# exactly the picture's length. The music sections (those of the chosen take) and the loop are the music's own record,
# hljod/kafli02/music.json: E minor under the flood, G major from row 13 (the Skotlisti's gear change), warm to the end.
# Usage: python3 audio/kafli02_mix.py [out.wav]   (default public/audio/kafli02-mix.wav)
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mixkit  # noqa: E402
from mixkit import Chapter, fx  # noqa: E402

PEAKS = mixkit.peaks()  # measured energy peaks (seconds into each file) from the Freesound manifest

# the pilot's library (Kafli 1)
POP, SPLASH, BUBBLES, TICK, THUMP = "fs-321163.mp3", "fs-442773.mp3", "fs-539823.mp3", "fs-418896.mp3", "fs-683031.mp3"
WOOSH, RISER, IMPACT, SHIMMER, PLUNGE, SWOOSH = "fs-683096.mp3", "fs-503813.mp3", "fs-754564.mp3", "fs-714565.mp3", "fs-786514.mp3", "fs-632763.mp3"
RUMBLE, QUAKE, STEAM, WIND = "fs-184313.mp3", "fs-222521.mp3", "fs-365071.mp3", "fs-525292.mp3"
# Kafli 2's (CC0 Freesound HQ previews: the flood, the ice, the bridge, the car, the frost, the rock, the blizzard)
FLOOD, ICE, CRACKS, BRIDGE = "fs-675579.mp3", "fs-380493.mp3", "fs-342546.mp3", "fs-675486.mp3"
CAR, FROST, ROCK, STONES, BLIZZARD = "fs-237374.mp3", "fs-452645.mp3", "fs-524312.mp3", "fs-567249.mp3", "fs-679941.mp3"
ICE_SMASH = (3.52, 6.93)  # the ice file's smashes 2-3 (seconds; each lands where it is pinned)
BRIDGE_TEAR = (6.05, 41.0)  # two wrenches in the girders file, each out of a quieter stretch

# the hits, pinned to the picture
EFFECTS = [
    # rows 1-2, the hook: the flood slams the bridge, BÚMM with the flash, the girders wrench, BRÚ?!
    fx("cue:burst-bumm", RISER, -10, df=-1),
    fx("cue:burst-bumm", IMPACT, -5, skip=0.59, pin=PEAKS[IMPACT], dur=0.3, fout=0.2),  # between "og" and "hrifsaði": swell and tail trimmed
    fx("cue:burst-bumm", BRIDGE, -13, df=2, skip=BRIDGE_TEAR[0] - 0.02, pin=BRIDGE_TEAR[0], dur=1.6, fin=0.01, fout=0.8),
    fx("cue:burst-bumm", SPLASH, -13, df=6),
    fx("cue:slam-bru", POP, -8),
    # rows 3-6, 1996 under the ice: back in time, the month, five weeks ticking by, the ice cracking under the water
    fx("shot:3", WOOSH, -13, df=-2),
    fx("cue:badge-nov", POP, -12),
    fx("cue:badge-weeks", POP, -12),
    fx("cue:badge-weeks", TICK, -15, df=4, dur=1.95, fout=0.03),  # the whole clip (2.0 s; shot 6 comes 0.8 s later)
    fx("word:heldur#0", CRACKS, -8, skip=1.30, pin=1.32, dur=1.6, fin=0.01, fout=0.4),  # cracks run through the shelf
    fx("word:lengur#0", CRACKS, -9, skip=3.92, pin=3.94, dur=1.2, fin=0.01, fout=0.3),
    # row 7, "Það brýst fram!": BÚMM with the flash, the ice wall smashes
    fx("cue:burst-brystur", IMPACT, -4, skip=0.59, pin=PEAKS[IMPACT], dur=0.5, fout=0.35),
    fx("cue:burst-brystur", ICE, -11, skip=ICE_SMASH[0] - 0.03, pin=ICE_SMASH[0], dur=1.2, fin=0.01, fout=0.6),
    # rows 8-9, the boards: 50,000 tonnes on the stopwatch's one second; twenty pools
    fx("cue:tonn", SWOOSH, -11),
    fx("cue:slam-tonn", POP, -7),
    fx("cue:tonn-tick", TICK, -12, dur=0.5, fout=0.05),
    fx("cue:laugar", SWOOSH, -12),
    fx("cue:slam-20", POP, -7),
    # rows 10-11: bergs knock together in the flood; the bridge wrenches apart and drops into it; HORFIN
    fx("word:berast#0", ICE, -11, df=-2, skip=ICE_SMASH[1] - 0.03, pin=ICE_SMASH[1], dur=0.9, fin=0.01, fout=0.5),  # the kick
    fx("word:gígjukvísl#0", BRIDGE, -10, df=-2, skip=BRIDGE_TEAR[1] - 0.02, pin=BRIDGE_TEAR[1], dur=1.6, fin=0.02, fout=0.6),
    fx("word:hverfur#0", SPLASH, -14, df=-2),
    fx("cue:stamp-horfin", THUMP, -9),
    # rows 13-16, the gear change: the river section (ÍS, GRJÓT, SAND), 2×, 64× on the scale, Kári gapes; ROF
    fx("cue:farvegur", SWOOSH, -11),
    fx("cue:farvegur-is", POP, -12),
    fx("cue:farvegur-grjot", POP, -12),
    fx("cue:farvegur-sand", POP, -12),
    fx("cue:slam-2x", RISER, -12, df=-1),
    fx("cue:slam-2x", POP, -7),
    fx("cue:farvegur-roll", STONES, -16, skip=2.17, pin=2.19, dur=1.0, fin=0.02, fout=0.4),  # the pebble rolls
    fx("cue:slam-64x", POP, -7),
    fx("cue:slam-64x", THUMP, -10, df=1),  # the boulder lands on the scale
    fx("cue:kari-gapir", POP, -13),
    fx("cue:rof", SWOOSH, -11),
    fx("cue:rof-vatn", POP, -13),
    fx("cue:rof-is", POP, -13),
    fx("cue:rof-vindur", POP, -13),
    fx("cue:rof-carry", WOOSH, -14),
    fx("cue:rof-tag", POP, -9),
    # rows 18-19, the rock: the ice swells the crack on "út"; KRAKK, the flake splits off and tumbles down in pieces
    fx("word:út#0", CRACKS, -21, skip=4.52, pin=4.54, dur=0.8, fin=0.01, fout=0.3),
    fx("cue:burst-krakk", ROCK, -9, dur=0.25, fout=0.15),  # at -6 its limited edge overshoots in AAC (+0.2 dBFS muxed)
    fx("cue:burst-krakk", QUAKE, -18, skip=0.7, dur=1.2, fin=0.01, fout=0.7),
    fx("cue:burst-krakk", STONES, -25, df=12, skip=0.6, pin=0.65, dur=2.6, fin=0.02, fout=0.8),
    # row 21, after the silent pause: MISSIR FARMINN! The hit starts at its peak (swell trimmed) so nothing sounds in
    # the pause; the load sinks
    fx("cue:burst-farm", IMPACT, -5, df=1, skip=0.59, pin=PEAKS[IMPACT], dur=0.35, fout=0.25),
    fx("cue:burst-farm", PLUNGE, -13, df=3, skip=0.15, pin=PEAKS[PLUNGE]),
    # row 22, SET: grains fall into a layer
    fx("cue:set", SWOOSH, -11),
    fx("cue:set", STONES, -17, df=8, skip=0.6, pin=0.65, dur=1.5, fin=0.02, fout=0.6),
    fx("cue:set-tag", POP, -9),
    # rows 24-25: Sóley nods; the analogy board
    fx("cue:soley-kinkar", POP, -13),
    fx("cue:likning", SWOOSH, -11),
    fx("cue:likning-vindur", POP, -12, df=2),  # after "er"
    fx("cue:likning-snjor", POP, -12),
    fx("cue:likning-skafl", POP, -10),
    # rows 26-29, today: the camera sinks through the road into the layers; the button after the last word
    fx("shot:27", WOOSH, -14, df=8),
    fx("word:á#4/b", SHIMMER, -13, skip=0.65, pin=PEAKS[SHIMMER], until="shot:29/b", fout=0.5),  # swell trimmed; out by the end
]

# the ambiences under the words (in this order: the engine sums them as listed)
BEDS = [
    # rows 1-2: the flood pours out from under the snout and slams the bridge
    fx("shot:1", FLOOD, -14, skip=2.0, until="shot:3", fin=0.15, fout=0.5),
    fx("shot:1", RUMBLE, -22, skip=0.5, until="shot:3", fin=0.3, fout=0.5),
    # rows 3-6: high wind over the aerial; under the ice the eruption rumbles, the cauldron steams, the water gathers
    # and the pressure builds
    fx("shot:3", WIND, -16, skip=15.0, until="shot:4", fin=0.5, fout=0.4),
    fx("shot:4", RUMBLE, -17, skip=6.0, until="shot:6", fin=0.5, fout=0.2),
    fx("shot:4", STEAM, -9, skip=0.6, until="shot:5", fin=0.4, fout=0.5),
    fx("shot:5", BUBBLES, -10, skip=0.25, until="shot:6", fin=0.4, fout=0.4),
    fx("shot:6", RUMBLE, -12, skip=12.0, until="shot:7", fin=0.2, fout=0.1),
    # row 7: the flood roars out; rows 9-11: the pools drain, the flood carries the bergs and takes the bridge
    fx("shot:7", FLOOD, -4, skip=30.5, until="shot:8", fin=0.03, fout=0.4),
    fx("cue:laugar-20", BUBBLES, -12, skip=1.5, until="shot:10", fin=0.3, fout=0.3),
    fx("shot:10", FLOOD, -10, skip=12.0, until="shot:12", fin=0.15, fout=0.6),
    # rows 12, 17: today, in the car (row 12 in through the 10-frame crossfade from the flood)
    fx("shot:12", CAR, 1, df=-5, skip=10.0, until="shot:13", fin=0.35, fout=0.4),
    fx("shot:17", CAR, 1, skip=30.0, until="shot:18", fin=0.2, fout=0.3),
    # rows 18-19: wind on the cliff; frost creeps over the crack as the water freezes
    fx("shot:18", WIND, -17, skip=5.0, until="shot:20", fin=0.4, fout=0.5),
    fx("word:vatn#3", FROST, -12, skip=0.5, until="shot:19", fin=0.3, fout=0.3),
    # row 20: the flood spreads out and slows, gone with the question (the pause is silent)
    fx("shot:20", FLOOD, -9, skip=60.0, until="word:sér#1", fin=0.3, fout=0.8),
    # row 21: underwater, the load settles
    fx("cue:burst-farm", BUBBLES, -10, df=6, skip=1.5, until="shot:22", fin=0.2, fout=0.3),
    # rows 23-24: the blizzard across the yard, easing in the lee of the house
    fx("shot:23", BLIZZARD, -19, skip=0.0, until="shot:24", fin=0.4, fout=0.3),
    fx("shot:24", BLIZZARD, -23, skip=3.2, until="shot:25", fin=0.3, fout=0.6),  # on through the loop file
    fx("shot:23", WIND, -14, skip=20.0, until="shot:25", fin=0.5, fout=0.6),
    # rows 26-29, today: on the road over the sandur, the layers under it, in the car, the aerial
    fx("shot:26", CAR, -2, skip=45.0, until="shot:27", fin=0.3, fout=0.3),
    fx("shot:26", WIND, -17, skip=25.0, until="shot:27", fin=0.3, fout=0.3),
    fx("shot:27", RUMBLE, -18, skip=12.0, until="shot:28", fin=0.4, fout=0.4),
    fx("shot:28", CAR, 1, skip=60.0, until="shot:29", fin=0.2, fout=0.4),
    fx("shot:29", WIND, -18, skip=30.0, until="shot:29/b", fin=0.6, fout=0.8),
]

MUSIC = mixkit.music_record("02")
CH = Chapter(
    nn="02",
    effects=EFFECTS,
    music_sections=mixkit.chosen_take("02")["sections"],  # take 1's: shot:1, 3, 7, 12, 13, cue:burst-farm, shot:26, end
    beds=BEDS,
    pause=("shot:20", "burst-farm"),  # silent from the end of "…hægir á sér?" (row 20 has no cue) to MISSIR FARMINN
    loop=MUSIC["callback_loop"],  # take 1's warm section, one bar looped under the callback
)

if __name__ == "__main__":
    mixkit.run(CH, sys.argv[1] if len(sys.argv) > 1 else None)
