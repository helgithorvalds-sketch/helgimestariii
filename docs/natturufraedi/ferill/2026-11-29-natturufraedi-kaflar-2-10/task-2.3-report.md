# Task 2.3 report: Kafli 02 sound (Recipe S)

Status: DONE_WITH_CONCERNS. The mix passes every check in the brief. The concerns are listening ones (see Concerns):
- the music's flood hit lands about 2.9 s after "Það brýst fram!" (row 7). The effects carry that boundary instead;
- the callback is held to the end by a one-bar loop whose seams are blends rather than sample-clean repeats;
- the music sits about 1 dB hotter against the voice than in the pilot.

## Commits (branch `claude/amazing-gauss-pxcxzh`)

- `5cc7d4b` Kafli 02: hljóð (pushed). It was committed with a pathspec of this task's paths only. Kafli 03's
  picture files, the mix wav and `out/` were not included.

## What was made

| Path | What |
|---|---|
| `public/audio/music/kafli02.mp3` | the chosen music (take 1), 85.68 s |
| `hljod/kafli02/music.json` | the plan (seed 1996, the shared styles, 7 sections + end), both takes with credits, `chosen: 1` with the reasons, `callback_loop` |
| `hljod/kafli02/music-take-2.mp3` | the unchosen take, kept as the pilot kept its own |
| `audio/kafli02_mix.py` | data only on `audio/mixkit.py`: 55 hits, 24 beds, music sections from the chosen take, pause pair `("shot:20", "burst-farm")`, the loop |
| `tests/test_mix_kafli02.py` | 22 tests |
| `audio/mixkit.py` | one engine change (below) |
| `tests/test_mixkit.py` | its test |
| `public/audio/sfx/` | 9 new CC0 files, appended to `audio-manifest.json` and `FREESOUND-CREDITS.md` |
| `out/kafli02/mix-preview.mp3` | a 192 kbps preview of the mix (git-ignored, not committed) |

### Engine change (`audio/mixkit.py`)

Each side of the pause pair may now be a full anchor (`"cue:<id>"` or `"shot:<id>"`) as well as a bare cue id.

- **Why it was needed.** Kafli 02's question ("Hvað heldurðu að gerist þegar flóðið hægir á sér?") has no cue of its
  own. The pause therefore holds from the question's shot (row 20) to the MISSIR FARMINN burst.
- **Effect on Kafli 01.** A bare id still means `cue:<id>`, so Kafli 01's pair is unchanged. `test_mixkit.py`'s
  byte-identity test of Kafli 01's mix still passes.
- **New test.** `test_a_pause_pair_may_name_the_questions_shot`:
  - Kafli 01 named by its shot (`shot:21`) gives the same window as its cue.
  - An unknown shot raises `KeyError`.

## Music

### Plan (the mood map, `hljod/kafli02/music.json` "note")

The plan is seed 1996 and instrumental. The shared negatives are vocals, choir, humming, whistling, EDM drop,
dubstep, distorted guitar, metal and horror. Every section is set to `context_adherence: low`.

| Section | Anchor | Frame | Intent |
|---|---|---|---|
| Intro: a flood snatches a bridge | shot:1 | 0 | playful, then a slam over the hook |
| 1996: fire under the ice | shot:3 | 134 | hushed suspense |
| The glacier flood bursts out | shot:7 | 484 | low brass and rumble |
| Today: water is soft? | shot:12 | 856 | a hush for Kári's question in the car |
| Explanation: curious science | shot:13 | 976 | bright and curious: the Skotlisti's "Tónlistin skiptir um gír" row (13) |
| The reveal: it drops its load | cue:burst-farm | 1754 | after the pause, a bright new phrase; wintry sparkle under the snowdrift |
| Today: warm callback on the road | shot:26 | 2253 | warm to the end |
| end | shot:29/b | 2569 | |

### Takes and credits (proxy, `xi-api-key: proxy-injected`; `character_count` logged before and after each call)

| Take | Credits before | Credits after | Cost | File |
|---|---|---|---|---|
| 1 | 24660 | 25730 | 1070 | `public/audio/music/kafli02.mp3` (chosen) |
| 2 | 25730 | 26800 | 1070 | `hljod/kafli02/music-take-2.mp3` |

There were 2 generations (the cap). The total was 2140 credits, and no single call came near 10,000.

### Why take 1

- **Gear change.** Take 1's gear change is the one the Skotlisti asks for: E minor under the flood, then G major
  from row 13 (Krumhansl 0.87 over the explanation, landing at 32.5 s against 32.53 planned).
- **Reveal.** Its reveal is the brightest section (G major 0.93, centroid 433 Hz), with its sting at 59.0 s against
  58.47 s planned.
- **Callback.** The callback is a warm D major (0.97). The hush under the ice and around Kári's question is near
  silent.
- **Take 2.** Take 2 was asked to sharpen the flood hit and the explanation, and fixed neither:
  - its flood hit is still 2.7 s late (18.8 s);
  - its explanation stayed E minor (0.81) and bass-heavy (centroid 196 Hz, 74 % of energy under 200 Hz);
  - its reveal is bass-heavy too (176 Hz).

### Callback loop

- **Why a loop.** Take 1 winds down from about 78.8 s, a held G chord fading to silence by 84 s, while the voice
  runs to 85.04 s.
- **The loop.** `callback_loop` loops one bar of the D major callback: 75.761 s, length 2.396 s (100.08 BPM), with a
  one-beat linear crossfade (0.5995 s). The seams fall at about 78.16, 80.55, 82.95 and 85.35 s.
- **Seam quality.** The envelope correlation across a seam is 0.58, but the waveform correlation is only 0.13. Each
  seam is a one-beat blend of two D major moments under the voice, not a sample-clean repeat.

## Sound effects

### New files (all CC0-1.0 Freesound HQ previews; in the manifest and credits)

| Name | id | Title | Author | Used for |
|---|---|---|---|---|
| FLOOD | fs-675579 | S35-20 Flood waters; big.wav | craigsmith | the hook, the jökulhlaup, the flood boards, row 20 |
| ICE | fs-380493 | SFX_Destruction_Ice_x04.wav | Euphrosyyn | "Það brýst fram!" and the bergs |
| CRACKS | fs-342546 | Ice cracking | timbreknight | the ice holding, then giving way; the rock's crack |
| BRIDGE | fs-675486 | S35-22 Steel girders wrench and tear; creaking metal.wav | craigsmith | the bridge in the hook and at Gígjukvísl |
| CAR | fs-237374 | Car Driving Interior | squareal | rows 12, 17, 26 and 28 in the car |
| FROST | fs-452645 | ice grinding cracking freezing designed.wav | kyles | the frost in the crack (vatn#3) |
| ROCK | fs-524312 | Rock destroy | Bertsz | KRAKK (row 19) |
| STONES | fs-567249 | Bricks/Stones/Rocks/Gravel Falling | iwanPlays | the bedload rolling, the rock falling apart, SET |
| BLIZZARD | fs-679941 | blizzard looped.aif | m0ments | the snowdrift (rows 23–24) |

Everything else is the pilot's library: POP, SPLASH, BUBBLES, TICK, THUMP, WOOSH, RISER, IMPACT, SHIMMER, PLUNGE,
SWOOSH, RUMBLE, QUAKE, STEAM and WIND.

### Every effect (start time in the mix, the anchor, the gain)

This is generated from `kafli02_mix.CH` through `mixkit.sfx_events`.

- **Hits** keep their 40 ms attack, then tuck 6 dB under the voice.
- **Beds** duck 6 dB under the voice.
- `df` is a frame offset from the anchor.

| kind | start | name | file | anchor | gain dB | notes |
|---|---|---|---|---|---|---|
| hit | 1.86 s | RISER | fs-503813 | `cue:burst-bumm` | -10 | df -1 |
| hit | 2.22 s | IMPACT | fs-754564 | `cue:burst-bumm` | -5 | dur 0.3 |
| hit | 2.28 s | BRIDGE | fs-675486 | `cue:burst-bumm` | -13 | df +2, dur 1.6 |
| hit | 2.32 s | SPLASH | fs-442773 | `cue:burst-bumm` | -13 | df +6 |
| hit | 2.57 s | POP | fs-321163 | `cue:slam-bru` | -8 |  |
| hit | 3.44 s | WOOSH | fs-683096 | `shot:3` | -13 | df -2 |
| hit | 5.24 s | POP | fs-321163 | `cue:badge-nov` | -12 |  |
| hit | 10.94 s | POP | fs-321163 | `cue:badge-weeks` | -12 |  |
| hit | 11.35 s | TICK | fs-418896 | `cue:badge-weeks` | -15 | df +4, until shot:6 |
| hit | 14.95 s | CRACKS | fs-342546 | `word:heldur#0` | -8 | dur 1.6 |
| hit | 15.55 s | CRACKS | fs-342546 | `word:lengur#0` | -9 | dur 1.2 |
| hit | 16.29 s | IMPACT | fs-754564 | `cue:burst-brystur` | -4 | dur 0.5 |
| hit | 16.27 s | ICE | fs-380493 | `cue:burst-brystur` | -11 | dur 1.2 |
| hit | 17.32 s | SWOOSH | fs-632763 | `cue:tonn` | -11 |  |
| hit | 19.77 s | POP | fs-321163 | `cue:slam-tonn` | -7 |  |
| hit | 20.59 s | TICK | fs-418896 | `cue:tonn-tick` | -12 | dur 0.5 |
| hit | 21.26 s | SWOOSH | fs-632763 | `cue:laugar` | -12 |  |
| hit | 22.07 s | POP | fs-321163 | `cue:slam-20` | -7 |  |
| hit | 24.94 s | ICE | fs-380493 | `word:berast#0` | -11 | df -2, dur 0.9 |
| hit | 25.37 s | ICE | fs-380493 | `word:flaumnum#0` | -16 | df -2, dur 0.9 |
| hit | 26.85 s | BRIDGE | fs-675486 | `word:gígjukvísl#0` | -10 | df -2, dur 1.6 |
| hit | 27.39 s | SPLASH | fs-442773 | `word:hverfur#0` | -14 | df -2 |
| hit | 27.32 s | THUMP | fs-683031 | `cue:stamp-horfin` | -9 |  |
| hit | 32.46 s | SWOOSH | fs-632763 | `cue:farvegur` | -11 |  |
| hit | 34.70 s | POP | fs-321163 | `cue:farvegur-is` | -12 |  |
| hit | 35.20 s | POP | fs-321163 | `cue:farvegur-grjot` | -12 |  |
| hit | 35.70 s | POP | fs-321163 | `cue:farvegur-sand` | -12 |  |
| hit | 37.00 s | RISER | fs-503813 | `cue:slam-2x` | -12 | df -1 |
| hit | 37.07 s | POP | fs-321163 | `cue:slam-2x` | -7 |  |
| hit | 38.78 s | STONES | fs-567249 | `cue:farvegur-roll` | -16 | dur 1.0 |
| hit | 38.84 s | POP | fs-321163 | `cue:slam-64x` | -7 |  |
| hit | 38.98 s | THUMP | fs-683031 | `cue:slam-64x` | -10 | df +1 |
| hit | 40.27 s | POP | fs-321163 | `cue:kari-gapir` | -13 |  |
| hit | 41.89 s | SWOOSH | fs-632763 | `cue:rof` | -11 |  |
| hit | 41.94 s | POP | fs-321163 | `cue:rof-vatn` | -13 |  |
| hit | 42.60 s | POP | fs-321163 | `cue:rof-is` | -13 |  |
| hit | 43.01 s | POP | fs-321163 | `cue:rof-vindur` | -13 |  |
| hit | 42.84 s | WOOSH | fs-683096 | `cue:rof-carry` | -14 |  |
| hit | 45.01 s | POP | fs-321163 | `cue:rof-tag` | -9 |  |
| hit | 51.48 s | CRACKS | fs-342546 | `word:út#0` | -10 | dur 0.8 |
| hit | 51.86 s | ROCK | fs-524312 | `cue:burst-krakk` | -6 | dur 0.25 |
| hit | 51.93 s | QUAKE | fs-222521 | `cue:burst-krakk` | -18 | dur 1.2 |
| hit | 52.28 s | STONES | fs-567249 | `cue:burst-krakk` | -13 | df +12, dur 2.6 |
| hit | 58.48 s | IMPACT | fs-754564 | `cue:burst-farm` | -5 | df +1, dur 0.35 |
| hit | 58.53 s | PLUNGE | fs-786514 | `cue:burst-farm` | -13 | df +3 |
| hit | 59.76 s | SWOOSH | fs-632763 | `cue:set` | -11 |  |
| hit | 60.05 s | STONES | fs-567249 | `cue:set` | -17 | df +8, dur 1.5 |
| hit | 62.80 s | POP | fs-321163 | `cue:set-tag` | -9 |  |
| hit | 66.87 s | POP | fs-321163 | `cue:soley-kinkar` | -13 |  |
| hit | 70.72 s | SWOOSH | fs-632763 | `cue:likning` | -11 |  |
| hit | 71.24 s | POP | fs-321163 | `cue:likning-vindur` | -12 | df +2 |
| hit | 72.47 s | POP | fs-321163 | `cue:likning-snjor` | -12 |  |
| hit | 74.00 s | POP | fs-321163 | `cue:likning-skafl` | -10 |  |
| hit | 76.31 s | WOOSH | fs-683096 | `shot:27` | -14 | df +8 |
| hit | 84.95 s | SHIMMER | fs-714565 | `word:á#4/b` | -13 |  |
| bed | 0.00 s | FLOOD | fs-675579 | `shot:1` | -14 | until shot:3 |
| bed | 0.00 s | RUMBLE | fs-184313 | `shot:1` | -22 | until shot:3 |
| bed | 4.47 s | WIND | fs-525292 | `shot:3` | -16 | until shot:4 |
| bed | 8.10 s | RUMBLE | fs-184313 | `shot:4` | -17 | until shot:6 |
| bed | 8.10 s | STEAM | fs-365071 | `shot:4` | -9 | until shot:5 |
| bed | 11.03 s | BUBBLES | fs-539823 | `shot:5` | -10 | until shot:6 |
| bed | 14.13 s | RUMBLE | fs-184313 | `shot:6` | -12 | until shot:7 |
| bed | 16.13 s | FLOOD | fs-675579 | `shot:7` | -4 | until shot:8 |
| bed | 21.73 s | BUBBLES | fs-539823 | `cue:laugar-20` | -12 | until shot:10 |
| bed | 24.33 s | FLOOD | fs-675579 | `shot:10` | -10 | until shot:12 |
| bed | 28.37 s | CAR | fs-237374 | `shot:12` | +1 | df -5, until shot:13 |
| bed | 46.17 s | CAR | fs-237374 | `shot:17` | +1 | until shot:18 |
| bed | 48.33 s | WIND | fs-525292 | `shot:18` | -17 | until shot:20 |
| bed | 49.53 s | FROST | fs-452645 | `word:vatn#3` | -12 | until shot:19 |
| bed | 55.03 s | FLOOD | fs-675579 | `shot:20` | -9 | until word:sér#1 |
| bed | 58.67 s | BUBBLES | fs-539823 | `cue:burst-farm` | -10 | df +6, until shot:22 |
| bed | 63.73 s | BLIZZARD | fs-679941 | `shot:23` | -9 | until shot:24 |
| bed | 66.90 s | BLIZZARD | fs-679941 | `shot:24` | -15 | until shot:25 |
| bed | 63.73 s | WIND | fs-525292 | `shot:23` | -14 | until shot:25 |
| bed | 75.10 s | CAR | fs-237374 | `shot:26` | -2 | until shot:27 |
| bed | 75.10 s | WIND | fs-525292 | `shot:26` | -17 | until shot:27 |
| bed | 77.00 s | RUMBLE | fs-184313 | `shot:27` | -18 | until shot:28 |
| bed | 79.67 s | CAR | fs-237374 | `shot:28` | +1 | until shot:29 |
| bed | 81.67 s | WIND | fs-525292 | `shot:29` | -18 | until shot:29/b |

## Loudness and the brief's checks

The final mix is `python3 audio/kafli02_mix.py`, written to the git-ignored `public/audio/kafli02-mix.wav`:

```
4110400 samples (85.6333 s, TOTAL 2569), 79 effects, pre-master -15.9 LUFS -> -14.1 LUFS, -1.4 dBTP;
music out 57.333-58.467 s
```

| Check | Result |
|---|---|
| Integrated loudness (ffmpeg ebur128) | **−14.1 LUFS** (target −14 ± 1); LRA 4.0 LU |
| True peak | **−1.4 dBTP** (limit −1.0) |
| Length | 4110400 frames = `round(2569/30*48000)`, 48 kHz |
| Second run | byte-identical (sha256 `88dcf036…ef89d3` both times) |
| Pause window | 57.333–58.467 s. The splice (2761211 + 29280 samples) lies inside it. Music and every effect are exactly 0 there. The reveal's hits start at or after 58.467 s. |
| `check_music` against `shots.json` | passes; a shifted boundary fails with "regenerate" (tested) |
| Kafli 01 | `tests/test_mix_kafli01.py` 16/16, and `test_mixkit.py`'s byte-identity of the pilot mix still holds |

### Stem balance against the pilot (LUFS-style RMS over the whole chapter, pre-master)

| | voice | music | beds | hits |
|---|---|---|---|---|
| Kafli 02 | −19.4 | −33.3 | −36.0 | −30.5 |
| Kafli 01 | −18.8 | −33.1 | −37.5 | −31.9 |

- **Voice margin.** The voice stays on top of every word: the effects are at least 3.9 dB under it on each word,
  which is tested at 3 dB.
- **Music level.** The music file is −17.4 LUFS against the pilot's −17.7, and the voice −19.1 against −18.3. So the
  music sits about 1 dB higher relative to the voice than in the pilot. I judged that acceptable and left it alone.

## Tests (TDD)

- **`tests/test_mix_kafli02.py`, 22 tests.** Written first; the first run gave 22 errors, `ModuleNotFoundError: No
  module named 'kafli02_mix'` (no mix yet). They cover:
  - length;
  - `shots.json` is the committed story;
  - every anchor exists;
  - every file is CC0 in the manifest and the credits;
  - the 30-frame shift;
  - the Skotlisti's sounds by name;
  - the bursts' hits, at least −6 dBFS within 3 frames of each burst;
  - no gain steps;
  - the pause (pair, splice, reveal, 0.9–1.3 s, exact zeros, no early effects);
  - the chosen take (not pending, ≤ 2 takes, instrumental, `check_music_file`);
  - the sections against the picture, and that a shift fails;
  - the gear change at row 13;
  - the callback loop is audible to the last word and under the voice;
  - the voice on top of every word;
  - the rendered mix (no write to the production wav, 48 kHz, exact length, loudness, true peak, silence in the
    splice, determinism).
- **The engine test.** It was written before the change and failed with `KeyError: 'no cue:shot:21'`.
- **The first full run with the data: 3 failures.**
  - The reveal's hit peaked at −6.5 dB. IMPACT was raised to −5.
  - The reveal IMPACT's swell started 55 ms inside the pause. Fixed with `df=1` and `skip=0.59`.
  - The voice was not on top on og, hrifsaði, af, brýst, berast, flaumnum, hverfur, brýtur, bergið, set. and er.
    Fixes:
    - the BLIZZARD bed's energy peak had been pinned to the cut, so it started early; it now plays from its start
      (`skip=0.0`);
    - the IMPACT and ROCK bodies were trimmed;
    - the hits on collision words were moved 2 frames earlier onto the visual kick;
    - the hook beds were lowered, CAR went from +4 to +1, and the likning-vindur POP moved 2 frames.
- **Final run.** `pytest tests/test_mixkit.py tests/test_mix_kafli01.py tests/test_music.py tests/test_mix_kafli02.py`:
  59 passed (9 + 16 + 12 + 22). No render tests were run, and no video was rendered.

## What a listener should check (times in the mix / the preview `out/kafli02/mix-preview.mp3`)

1. **0.0–4.5 s, the hook.**
   - The flood bed under "Einu sinni kom flóð undan jökli og hrifsaði…".
   - The riser into the BRÚ?! burst: impact at 2.22 s, girders tearing at 2.28 s, splash, then the slam pop at
     2.57 s. Does the bridge read as torn, and not as noise?
2. **8–16 s, under the ice.** The steam and bubbles over the volcano. Then the ice cracks on "heldur" (14.95 s) and
   "lengur" (15.55 s): do they tell the story of the ice holding, then not?
3. **16.1–19.5 s, "Það brýst fram!" (concern).**
   - The effects hit at 16.29 s: impact and ice smash, with the FLOOD bed at −4.
   - Take 1's own low brass hit comes at about 19.1 s, after a riser.
   - Does the late music read as the flood still swelling, or as a mistake? Both takes had this lag.
4. **24.9–27.5 s, the bergs and the bridge.**
   - Ice on "berast" and "flaumnum", and the girders on "Gígjukvísl" (26.85 s).
   - The splash on "hverfur", then the HORFIN stamp's thump (27.32 s).
5. **28.4–32.5 s, the car (row 12).** The car interior should sit under Kári's "Bíddu... vatn er mjúkt!" and the music
   should hush. Is the car too present? It plays at +1 dB before the duck.
6. **32.5 s, the gear change.** E minor should turn to G major on the explanation (row 13). Then come the boards'
   pops (34.7–35.7 s), the 2× / 64× slams (37.0–39.0 s) and ROF (41.9–45.0 s).
7. **51.5–52.3 s, the rock.** A crack on "út", ROCK on KRAKK, then stones falling.
8. **57.33–58.47 s, the prediction pause.** It should be true silence: no music, no effects, no voice. Does it read
   as deliberate? Then the MISSIR FARMINN reveal at 58.48 s: impact, plunge and bubbles, with the music's sting at
   about 59.0 s.
9. **63.7–67 s, the blizzard** under the snowdrift.
10. **75.1–85.6 s, the warm callback on the road (concern).** The car and the loop seams at about 78.16, 80.55,
    82.95 and 85.35 s. Listen for a hiccup or a repeated phrase. Then the shimmer on the last "á" (84.95 s).
11. **The overall level.** The music is about 1 dB hotter against the voice than in Kafli 01. Is it still clearly
    under the narration?

## Concerns

- **The flood hit.** The music's flood hit lags the "Það brýst fram!" boundary by about 2.9 s in the chosen take (2.7
  s in take 2). It is not fixable without a third generation, which the cap rules out. The effects carry the
  boundary.
- **The loop seams.** The callback loop's seams are crossfaded blends (waveform correlation 0.13). If one is audible,
  shift `callback_loop.from_s` by a beat (0.5995 s) or lengthen the crossfade, then re-run the mix and tests.
- **The engine change.** `mixkit.py` changed (pause anchors). It is small and the pilot is unchanged, but a reviewer
  should know.

## Fix round 1 (review 1: Needs fixes)

Commit: `9444e89` "Kafli 02: hljóð — lagfæringar úr rýni" (pushed). It was committed with a pathspec of 4 paths:
`audio/kafli02_mix.py`, `audio/mixkit.py`, `tests/test_mix_kafli02.py` and `tests/test_mixkit.py`. This was data and
tests only, with no new generation. The effect table above predates these changes; the changed rows are listed below.

| Item | Change |
|---|---|
| I1 | BLIZZARD on shot:23 goes from -9 to **-19**; on shot:24 from -15 to **-23** |
| M1 | The ICE on `word:flaumnum#0` is dropped (`ICE_SMASH` is now its two used smashes). CRACKS on `word:út#0` goes to **-21**; STONES on `cue:burst-krakk` to **-25** |
| M2 | SHIMMER gets `until="shot:29/b", fout=0.5`. The last sample is now [0, 0] (it was [614, 614]) |
| M5 | `mixkit.pause_window` raises `ValueError("a pause anchor is a cue or a shot")` for a `word:` side |
| M6 | TICK gets `dur=1.95` instead of `until="shot:6"` |
| AAC | ROCK on `cue:burst-krakk` goes from -6 to **-9** (see below) |
| M3, M4, flood hit | left as they are, as instructed |

### Tests

**RED first.** I recorded each failure before changing the data:
- **`test_the_beds_leave_the_consonants_clear` (new; I1).** 1–4 kHz brick-wall band over the same voiced 10 ms frames
  as the broadband test; the beds stem is the engine's own `sfx_stem` with no hits. It failed on exactly the five
  blizzard words:

  | word | start | beds − voice |
  |---|---|---|
  | þekkirðu | 64.07 | +4.6 |
  | skafrenningi. | 64.61 | +5.4 |
  | Vindurinn | 65.65 | +7.5 |
  | snjóinn, | 66.40 | +10.2 |
  | við | 67.54 | +8.0 |

- **`test_the_mix_ends_in_silence` (new; M2).** It failed with "the last sample is [614, 614]".
- **The M5 test in `test_a_pause_pair_may_name_the_questions_shot` (one added line).** It failed with "word not found:
  einu#0", although that word is Kafli 01's first.

**GREEN.** The four files give 61 passed: test_mix_kafli02 24, test_mix_kafli01 16, test_mixkit 9, test_music 12. The
broadband voice-on-top test now shares the frame helpers with the new guard.

### After the fix (1–4 kHz, as mixed)

- **The analogy words:**
  - snjóinn, +0.7 and við +0.3 (all effects − voice);
  - every other word in rows 23–24 is negative, down to -15.8.
- **Beds.** The beds' worst word in the chapter is now "með" (25.32 s, the FLOOD bed) at +3.3, under the guard's +4.
- **All effects more than 3 dB over the voice: 3 words** (the pilot has 5):
  - "og" 2.14 s (the riser), +3.3;
  - "með" 25.32 s, +4.0;
  - "Gígjukvísl" 26.93 s (the girders), +3.7.
- **The M1 words:**
  - "út" +1.8, against +11.5 before;
  - "í" 52.79 s +2.8, against +14.3;
  - "með" +4.0, which is the FLOOD bed's, not the dropped ice's.
- **The crack and the stones**, as mixed before the master:
  - the crack peaks at -25.4 dBFS, against a voice at -20.4 RMS;
  - the stones peak at -25.4 dBFS.

  They are quiet now; a listener should check they still read.

### Loudness

| Check | Result |
|---|---|
| Mix | 4110400 samples, 78 effects, pre-master -16.0 LUFS |
| `ffmpeg ebur128=peak=true` on the wav | **I -14.1 LUFS**, LRA 4.0 LU, **true peak -1.4 dBFS** |
| Two runs | byte-identical, sha256 `eab776d5…ce33508` ×2 |
| Kafli 01 | through the new engine, sha256 `86e6763b…a84347`, equal to the delivered `public/audio/kafli01-mix.wav` |

### AAC overshoot

The wav was still at -1.4 dBTP, the same as Kafli 01, so the overshoot comes from the AAC encoder at one moment.

- **Where it comes from.** I encoded each wav as `tools/mux_final.sh` does (`-c:a aac -b:a 192k`). Kafli 01's AAC stays
  at -1.4; Kafli 02's (fix-round data, ROCK at -6) reached **+0.2 dBFS** true peak. Every AAC sample over -1 dBFS sits
  at 51.9 s: the ROCK hit on KRAKK, a hard transient pressed into the limiter, where the decoded AAC clips at
  0.00 dBFS.
- **Variants measured (mix → AAC 192k):**

  | Variant | AAC true peak |
  |---|---|
  | ROCK -6 (base) | +0.2 |
  | ROCK -9 | **-1.4** |
  | ROCK -12 | -1.4 |
  | ROCK with a 3 ms fade-in | +0.2 |
  | ROCK with a 5 ms fade-in | -0.1 |
  | master ceiling -2.0 dBTP | -1.3 |
  | master ceiling -2.5 dBTP | -1.7 |

- **What I changed.** **ROCK -9**: Kafli 02 data only, so the engine default and Kafli 01 are untouched. The AAC of the
  final wav measures **-1.4 dBFS**, the same as Kafli 01. A lower master ceiling is not needed: -2.0 dBTP alone would
  only reach -1.3, and it limits the whole chapter harder.
- **What KRAKK keeps.** It still peaks at the ceiling (-1.5 dBFS sample) in the mix, with a 100 ms attack 2.2 dB lower in
  RMS. Its effects peak before the master is -5.15 dBFS, so the real-hit test's -6 floor still holds, by 0.85 dB.
- **Preview.** `out/kafli02/mix-preview.mp3` was rewritten from the final wav.

### Listener checks this round

- **63.7–70.8 s:** are "Vindurinn ber snjóinn … snjórinn sest í skafl" crisp, and does the blizzard (now
  WIND-led) still sell the drift?
- **25.0–25.5 s and 51.5–53 s:** do the bergs, the crack on "út", KRAKK and the stones still read at their new levels?
- **The last second:** the shimmer should fade out rather than chop.
