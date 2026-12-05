# Task 2.3 review 1: Kafli 02's sound (commit 5cc7d4b)

Reviewed on a clean export of 5cc7d4b (`git archive`) in the reviewer's scratch dir. The only inputs copied from the
live tree were `out/kafli01/shots.json` and `out/kafli02/shots.json`. Both were first checked byte-equal to a fresh
`npx tsx tools/export_shots.ts` from the export. The mix and the tests ran inside the export. No video was rendered,
no render test was run, and no paid call was made. Only free Freesound page reads and `tools/music.py 02 plan` were run.

## Verdict

**Needs fixes: one Important issue, data-only, no regeneration.** Every check in the brief passes on my own
measurement:
- loudness and true peak;
- exact length;
- byte-identical second run;
- exact zeros in the pause;
- anchors;
- `check_music`.

The engine change is general, and Kafli 01's mix is byte-identical. Licensing and hygiene are clean.

The problem is the brief's "none under the narration's words at a level that masks them":
- The two BLIZZARD beds sit 3 to 10 dB above the voice in the 1–4 kHz consonant band. They cover the chapter's teaching
  analogy: "Vindurinn ber snjóinn … snjórinn sest í skafl".
- The chapter's voice-on-top test measures broadband only (where every word passes at ≥ 3.9 dB), so it could not catch
  this.

Lowering the two beds, which is two numbers, fixes it. I simulated that fix and measured the result (below).

## Strengths

- **The engine change is the smallest general one.** `pause_window` (audio/mixkit.py:237–238) now accepts any
  `cue:`/`shot:` anchor and keeps bare ids as `cue:<id>`. There is nothing chapter-specific in it.
  - It is proven three ways: the new test, `test_mixkit`'s sha check, and my own old-engine/new-engine comparison.
  - The new test checks shot = cue for Kafli 01 and that a missing shot fails, naming it.
- **The data follows the pilot's shape exactly.** `kafli02_mix.py` is pure data: 55 hits and 24 beds. Every time comes
  from a cue, a shot or a word. The only literal seconds are offsets into effect files (`ICE_SMASH`, `BRIDGE_TEAR`,
  pins and skips), which the `fx` API is for.
- **The tests are thorough.** There are 22, and they were written first. Beyond the brief, they also check:
  - the 30-frame shift;
  - the Skotlisti's sounds by name;
  - real hits on every burst;
  - the hits' gain never steps;
  - the pause against `pick.json`'s splice;
  - the take is instrumental and under the cap;
  - the gear-change row is parsed from the handrit;
  - the callback stays audible.
- **The music work is careful and honest.**
  - Two takes, the cap, with 1070 credits each, logged before and after.
  - Take 1 was chosen for measured reasons.
  - The callback loop is needed: take 1 is silent by 84 s, while the voice runs to 85.04 s.
  - The report states its own weak points: the flood-hit lag, the seam quality and the 1 dB hotter music.
- **The licensing is complete.** All 9 new files:
  - are in the manifest with author, page, licence, preview URL and analysis;
  - decode to exactly the manifest's duration, and their sha256 matches;
  - are CC0 1.0 on their live Freesound pages (checked today, all 9).

  The 21 existing manifest entries are JSON-identical, and the credits file only grew at its end.
- **The commit is clean.**
  - 18 paths, all the task's own: no wav, nothing under `out/`, none of Kafli 03's files.
  - An Icelandic message, "Kafli 02: hljóð", with the series' standard attribution trailer, identical to every other
    commit in the series.
  - No model names in any committed file.
  - Pushed: origin has 5cc7d4b.

## Issues

### Critical

None.

### Important

**I1. The blizzard masks the analogy's consonants.** `audio/kafli02_mix.py:124` (`shot:23`, BLIZZARD -9) and `:125`
(`shot:24`, BLIZZARD -15).

The effects' level against the voice over the word, in 1–4 kHz, as mixed (duck and gain applied):

| word | start | BLIZZARD − voice |
|---|---|---|
| snjóinn, | 66.40 | **+10.2 dB** |
| við | 67.54 | +8.0 |
| Vindurinn | 65.65 | +7.4 |
| skafrenningi. | 64.61 | +5.2 |
| þekkirðu | 64.07 | +4.6 |
| í | 69.93 | +2.8 |
| snjórinn | 69.18 | +2.5 |

- **Against the pilot.** Across the chapter, 13 words have effects more than 3 dB over the voice at 1–4 kHz. Kafli 01,
  the approved pilot, has 5.
- **Simplified octave-band SII per word** (ANSI octave weights, ±15 dB clip, no level-distortion term):

  | | words < 0.6 | words < 0.45 |
  |---|---|---|
  | Kafli 02 | 25 | 7 |
  | Kafli 01 | 14 | 2 |

- **On small speakers.** In a 300 Hz–8 kHz band, the voice stays over everything on these words, but only by
  +1.9 to +3.9 dB on "skafl.", "snjóinn,", "úr", "hann" and "þekkirðu".

These are the concept words of the chapter's key analogy, for children who often listen on tablets.

**Fix (simulated on a copy of the Chapter and measured):**
1. Set line 124 to `-19` and line 125 to `-23`. The WIND bed at line 126 keeps the gusts.
   - All seven words above fall to between +0.8 and -3.9 dB (snjóinn +0.8, við +0.4, the rest negative).
   - Beds more than 4 dB over the voice go from 5 words to 0.
   - The beds of rows 23–24 still sit at -35.6 dBFS against a -19.9 dBFS voice.
2. Add a band-limited guard to `tests/test_mix_kafli02.py` (after line 260, in or beside
   `test_the_voice_stays_on_top_of_every_word`). Measure as in that test, over the same voiced 10 ms frames: band-pass
   1–4 kHz, and assert the **beds** stem is at most 4 dB over the voice on every word.
   - The hits stay exempt, as in the pilot: they land on words by design.
   - Today this fails on exactly the five blizzard words that are 4 dB or more over, and passes after the fix.
3. Re-run the mix and the four test files.

### Minor

**M1. Three hits mask the word they land on, in 1–4 kHz.**

| line | effect | word masked | over the voice |
|---|---|---|---|
| `audio/kafli02_mix.py:52` | ICE on `word:flaumnum#0` (df -2) | "með", 25.32 s | +11.7 dB |
| `:74` | CRACKS on `word:út#0` | "út", 51.50 s | +11.5 dB |
| `:77` | STONES on `cue:burst-krakk` (df +12, 2.6 s) | "í" in "í mola", 52.79 s | +14.3 dB |

- **Simulated:**
  - drop line 52 (the `berast` ICE at line 51, at -15, still carries the bergs);
  - CRACKS at -21;
  - STONES at -25.

  Words with effects more than 3 dB over the voice then go from 14 to 5 (the pilot's count). The five left are bursts
  or intended hits: "og" 2.14 (riser), "Gígjukvísl" (girders), "brýtur" and "og" 51.86 (KRAKK), and "með" (+4.0, the
  FLOOD bed).
- **What did not help:** moving CRACKS to `word:út#0/b`. It still lands inside "út"'s span.
- **Check by ear** that the crack and the falling stones still read.

**M2. The file ends mid-shimmer.** `audio/kafli02_mix.py:94`: SHIMMER on `word:á#4/b` has no `dur` or `until`.

- It has 2.05 s to play, but the file ends 0.68 s after it starts. The wav's last sample is 0.0187 (-34.5 dBFS), and its
  last 1 ms is at -37.3 dBFS RMS: an audible chop at the video's final frame.
- Kafli 01 ends the same way (last sample 0.0173), so the pattern is inherited, not new.
- **Fix:** `fx("word:á#4/b", SHIMMER, -13, skip=0.65, pin=PEAKS[SHIMMER], until="shot:29/b", fout=0.5)`. Simulated, it
  makes the last sample exactly 0.

**M3. The gear change arrives quietly.** `audio/kafli02_mix.py:136–142`, the Chapter; there is no data knob today.

- **The take does it well.** The music fades to near-silence from 30.25 s (raw -28, then -66 dBFS by 32.25 s). The new
  section's first onset is at 32.586 s, 53 ms after the row-13 cut (frame 976). An eighth-note pulse follows every 0.3 s
  (100 BPM), and the chroma moves to C, then G major.
- **The mix buries it.** The arrival is ducked under "Málið er nefnilega":

  | voice − music | first 0.5 s | first 2 s |
  |---|---|---|
  | Kafli 02 | 24.2 dB | 19.3 dB |
  | Kafli 01's explanation boundary | 10.6 dB | 13.4 dB |

  The take opens softer here: -21.6 against -14.7 dBFS raw.
- **Fix, if the listener misses it:** add an opt-in per-span music lift to `mixkit.Chapter`, for example
  `music_lift=[("shot:13", "cue:farvegur-is", 4.0)]`, applied in `music_gain` (mixkit.py:276). Default it empty, so
  Kafli 01 stays byte-identical, and prove it with `test_mixkit`'s sha. Otherwise accept it.

**M4. The loop seams are clean but soften the downbeat.** `hljod/kafli02/music.json:214–218`.

- **No glitches.** There are no sample jumps (a 0.6× local step) and no click (>4 kHz energy +1.3 dB over its ±100 ms
  median, where the pilot's seam has +21 dB).
- **The blend.** The two blended moments correlate at 0.13, and their attacks are 10 ms apart. The beat after each seam
  sits 0.8 dB below its surroundings, while the take's own bar lines sit +4.1 to +4.7 dB above theirs. The 20 ms
  minimum through the crossfade is -8.5 dB.

  So each 2.4 s bar starts with a de-accented, slightly smeared downbeat. It is 15–17 dB under the voice at 78.16,
  80.55 and 82.95 s. The fourth seam, at 85.35 s, falls in the end fade (-72 dB) and is inaudible.
- **Fix, only if heard:**
  - search `from_s` and `length_s` (one or two bars) for the highest waveform correlation at the join (the pilot's is
    0.70);
  - or add an opt-in equal-power crossfade (a `"law"` key in the loop dict, linear by default so Kafli 01 is untouched)
    at mixkit.py:356.

**M5. A `word:` pause anchor fails with a misleading message.** `audio/mixkit.py:238` resolves both sides with
`words=[]`.

- `pause=("word:sér#1/b", …)` raises "word not found: sér#1", although the word exists.
- The Chapter comment (lines 42–43) does say cue/shot only.
- **Fix:** either `if ref(hover).startswith("word:") or ref(snap).startswith("word:"): raise ValueError("a pause anchor
  is a cue or a shot")`, or pass the words through. Add a one-line test for it.

**M6. The TICK runs out early.** `audio/kafli02_mix.py:38`: TICK `until="shot:6"` asks for 2.78 s, but the file is 2.00 s.

- The ticking stops 0.78 s before shot 6, on the clip's own 30 ms fade, so there is no click.
- Accept it, or end it with `dur=1.95`, so the data says what is played.

**Not an issue: the flood hit (asked for in the brief).** Neither proposed remedy applies.

- **Shifting a section anchor cannot fix it.** The anchors in `music.json` are the record of what the take was generated
  on, and `check_music` compares them to the picture. The engine plays the take from sample 0 with no per-section
  offset, so editing an anchor moves no audio. It would either fail `check_music` or make it lie.
- **Ducking the music until the hit is unnecessary.** The take's pre-hit swell (16.13–19.0 s) is already at -46.9 dBFS as
  mixed: 24 dB under the effects (-23.2) and 30 dB under the voice. The burst is carried entirely by IMPACT, ICE and the
  FLOOD bed.
- **Where the hit lands.** At 19.0–19.25 s, the take's low hit is -8.3 dBFS raw (-25.3 mixed). The effects are digitally
  silent from 17.75 to 19.75 s. The hit lands 0.1 s after the `tonn-count` cue (frame 570, 19.0 s), on "fimmtíu
  (þúsund tonn)". It reads as the music hitting the 50,000-tonne counter.
- **The only way to move it to 16.13 s** is a music edit: cut about 5 beats (2.998 s) before the hit and insert 5 beats of
  the post-hit ostinato before 28.53 s. That is new engine code, and it would move the hit off the counter.

**Recommendation:** accept it as it is, and have a human listen.

## Measurements

All of these are mine, on the export.

**The brief's checks**

| Check | Result |
|---|---|
| Tests | `pytest tests/test_mix_kafli02.py tests/test_mix_kafli01.py tests/test_mixkit.py tests/test_music.py`: **59 passed** (53.6 s) |
| Mix | `python3 audio/kafli02_mix.py`: 4110400 samples, 79 effects, pre-master -15.9 LUFS, music out 57.333–58.467 s |
| Loudness | `ffmpeg ebur128=peak=true` on the wav: **I -14.1 LUFS**, LRA 4.0 LU, **true peak -1.4 dBFS** |
| Length | 48000 Hz, 2 ch, 16-bit, **4110400 frames = round(2569/30·48000)** |
| Determinism | second run to another path: **byte-identical**, sha256 `88dcf036…a4ef89d3`. Equal to the implementer's and to the live `public/audio/kafli02-mix.wav` |
| Pause, stems | window 57.3333–58.4667 s (1.133 s): music gain, music stem, beds and hits all **exactly 0** (count_nonzero = 0) |
| Pause, voice | digital zero 57.345–58.336 s (the splice); room tone around it; "Það" from 58.30 s |
| Anchors | every one of the 79 resolves (`sfx_events`), and every one is `cue:`/`shot:`/`word:` |
| `check_music` | passes. `music.py 02 plan` (free) gives frames 0, 134, 484, 856, 976, 1754, 2253, 2569, equal to take 1's recorded sections |
| Chosen take | `kafli02.mp3` sha256 = take 1's `d59f6fa3…`; 48 kHz stereo 192 kb/s, 85.68 s, -17.4 LUFS (the pilot's -17.7) |

**Kafli 01 byte-identity, proved three ways**
1. `test_mixkit::test_chapter_1_through_the_engine_is_the_delivered_mix` passes.
2. Kafli 01 mixed through the new engine, and through ff2aad6's `mixkit.py`, both give sha256
   `86e6763bc2302f3c033ab6aaaf727722e5b24261c70083b9ee4f46bf80a84347`. That equals the delivered
   `public/audio/kafli01-mix.wav`.
3. The diff touches no Kafli 01 data file (`git diff ff2aad6 5cc7d4b` over `kafli01_mix.py`, `hljod/kafli01`, its
   music, `src/kaflar/kafli01`, `tools` and `pipeline.json` is empty).

**Voice against everything else, per word** (213 words; 10 ms frames where the voice is over -40 dBFS)

| | Kafli 02 | Kafli 01 (approved) |
|---|---|---|
| Broadband V − (music + effects): min / p5 / median | 1.3 / 4.4 / 14.1 dB | -6.4 / 4.4 / 14.3 dB |
| V − effects, broadband min | 3.9 dB | 3.5 dB |
| V − music, broadband median | 17.6 dB | 17.5 dB |
| V − music, 300 Hz–4 kHz median | 19.4 dB (music about 1.5 dB hotter in the speech band than the pilot) | 20.9 dB |
| Words with effects > +3 dB over the voice, 1–4 kHz | 13 (6 are the blizzard) | 5 |

In broadband, no word is masked. The music's tightest words are "er" 71.40 (1.3 dB), "set." 63.18 and "að" 79.97.

**Car bed, row 12** (28.37–32.53 s, CAR +1, ducked)
- As mixed: -38.7 dBFS against a -22.4 dBFS voice: 16 dB under, broadband.
- 20–150 Hz: -41.3, which is louder than the voice there (harmless).
- 150–500 Hz: 20 dB under the voice. 2–8 kHz: 32 dB under.
- Per word at 1–4 kHz: from -5.0 ("er") to -27.5 dB.
- It masks nothing. If anything it is inaudible on small speakers.
- The music's hush there is -34.9 dBFS and drops to near-silence from 30.25 s.

**Gear change**
- See M3.
- Chroma of the raw take:

  | stretch | best key |
  |---|---|
  | flood (19.1–28.5 s) | E (dark: centroid 130 Hz, 90 % under 200 Hz) |
  | hush | A |
  | explanation, 32.53–41 s | C major 0.86 |
  | explanation, whole | G major 0.80 |
  | reveal | G major 0.96 |
  | callback | D major 0.90 |
  | loop bar | D major 0.87 |

- The take is tuned to A440 (median -0.5 cents).

**Loop seams:** see M4. They are at 78.157, 80.553, 82.949 and 85.345 s, from 75.761 s with L = 2.396 s and xf = 0.5995 s.

**Reveal**
- The take's own reveal onset is at 58.381 s, inside the pause, where the music gain is 0.
- The music ramps back over 0.6 s from 58.467 s. The sting at 58.97–59.0 s arrives at gain 0.126 of 0.141: nearly full,
  as intended.

**Clicks (all 79 effects)**
- Every bed, and every hit with `fin` > 0, starts below -100 dBFS.
- The no-fade starts with a large step are the three IMPACTs (2.22, 16.29, 58.49 s; about -10 dBFS). They deliberately
  start at their peak, as in the pilot, and are transients themselves.
- TICK and PLUNGE starts (about -48 to -51 dBFS) are their own attacks.
- Every end reaches 0 through its fade, except SHIMMER (M2).
- The >4 kHz bursts I flagged at bed boundaries (21.73, 46.17, 57.13, 81.67 s) are voice consonants: the beds' own steps
  there are below -120 dBFS.
- Start of the file: first sample 6.1e-5; first 10 ms at -63.5 dBFS RMS. Clean.
- End of the file: last sample 0.0187; last 1 ms at -37.3 dBFS (M2).

**Licensing**

| file | author | page | licence (on the page) | duration (manifest = decoded) | sha |
|---|---|---|---|---|---|
| fs-675579 | craigsmith | /people/craigsmith/sounds/675579/ | CC0 1.0 | 92.000 s | ok |
| fs-380493 | Euphrosyyn | …/380493/ | CC0 1.0 | 13.670 | ok |
| fs-342546 | timbreknight | …/342546/ | CC0 1.0 | 7.637 | ok |
| fs-675486 | craigsmith | …/675486/ | CC0 1.0 | 53.814 | ok |
| fs-237374 | squareal | …/237374/ | CC0 1.0 | 86.207 | ok |
| fs-452645 | kyles | …/452645/ | CC0 1.0 | 7.007 | ok |
| fs-524312 | Bertsz | …/524312/ | CC0 1.0 | 4.714 | ok |
| fs-567249 | iwanPlays | …/567249/ | CC0 1.0 | 4.202 | ok |
| fs-679941 | m0ments | …/679941/ | CC0 1.0 | 7.614 | ok |

ffprobe's container durations are 25–50 ms longer: encoder padding, the same for the old entries. The manifest records
the decoded length, as the old entries do.

**Hygiene**
- 18 paths, all the task's own.
- No wav and no `out/`.
- No model names in the diff, apart from the music API's own model id field, which the pilot records too.
- An Icelandic message with the standard trailer.
- Pushed.

## What a human listener should check

Use `out/kafli02/mix-preview.mp3`, or the wav after the fixes. Listen on a laptop or tablet speaker as well as on
headphones.

1. **63.7–70.8 s, the snowdrift analogy (I1).** After the fix, are "Vindurinn ber snjóinn" and "snjórinn sest í skafl"
   crisp? Does the blizzard still sell the snowdrift?
2. **16.1–20.1 s, the flood.** Does the burst land on "Það brýst fram!" on the effects alone? Does the music's low hit at
   about 19.1 s read as emphasis on "fimmtíu þúsund tonn", or as a late flood?
3. **30.2–33.5 s, the gear change (M3).** The music falls silent under "Hvernig brýtur það brú?", then the bright pulse
   enters under "Málið er nefnilega". Is the change noticeable, or too far under the voice?
4. **28.4–32.5 s, the car.** Is there any sense of being in the car on small speakers? Nearly all of the car is below
   150 Hz.
5. **78.2, 80.6 and 82.9 s, the loop seams (M4).** Listen for a soft or doubled downbeat under "jökulám", "flóð" and
   "bjuggu".
6. **51.5–53 s and 25.0–25.5 s (M1).** Are "út", "í mola" and "með flaumnum" clear under the crack, the stones and the
   ice?
7. **57.33–58.47 s, the pause.** True silence. Does it read as deliberate before "Það missir farminn!"?
8. **The last second (M2).** Is the shimmer chopped at the final frame?
