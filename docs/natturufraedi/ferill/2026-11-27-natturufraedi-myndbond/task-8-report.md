# Task 8 report: Chapter 1 sound (music, SFX, mix)

**Status: DONE_WITH_CONCERNS**

**Commits** (on `claude/amazing-gauss-pxcxzh`, pushed):
- `3f039c6` Kafli 1: hljóð — tónlist, hljóðbrellur og hljóðblöndun
- `a4a80f0` Kafli 1: hljóð — öldurnar og STORKNAR-hnykkurinn byrja á sínum ramma
  - This is a placement fix found in self-review after the first push.
  - It does not amend or force-push the first commit.

## What I built

- **`natturufraedi/public/audio/music/kafli01.mp3`**
  - ElevenLabs Music, `music_v2_5`, 89.232 s, 48 kHz, 192 kbps, instrumental. This is take 2 of 2.
- **`natturufraedi/hljod/kafli01/music-take-1.mp3`**
  - The other paid take, kept as an alternative, in the same way as the voice takes.
- **`natturufraedi/hljod/kafli01/music.json`**
  - Both full requests (composition plans), song ids, sha256, credits before and after, and why take 2 was chosen.
- **8 new CC0 SFX** in `public/audio/sfx/`, recorded in `audio-manifest.json` and `FREESOUND-CREDITS.md`.
- **`natturufraedi/audio/kafli01_mix.py`** (371 lines), a standalone script modelled on `audio/mix.py`.
  - **Input file.** It reads `out/kafli01/shots.json`.
    - **Ruling 27 choice: regenerate.** When the file is missing, or older than `src/kaflar/kafli01/*.ts`, `words.json` or `tools/export_shots.ts`, the script runs `npx tsx tools/export_shots.ts <path>`.
    - If that fails, it exits with: "Run `npx tsx tools/export_shots.ts` from natturufraedi/, then mix again."
    - Both paths are tested.
  - **No literal frame numbers.** Each of the 62 effects is pinned to one of:
    - `cue:<id>`, `shot:<id>`, or `…/b` for an end;
    - `word:<text>#<nth>`, using `word_at` from `tools/voice.py`.
  - **Placement.** An effect's measured energy peak, or a named second of the file, lands on the frame.
    - Excerpts use `skip` and `until`/`dur`, with fades.
  - **Two kinds of effect.**
    - Beds are ambiences; they duck under the voice by 6 dB.
    - Hits (pops, slams, impacts) do not duck.
  - **Output.** 16-bit dual-mono stereo, written with Python's `wave` module, so there is no encoder metadata and the bytes depend only on the samples.
- **`natturufraedi/tests/test_mix_kafli01.py`**: 11 tests.
- **`natturufraedi/.gitignore`**: added `public/audio/*-mix.wav` (Ruling 2). The wav is not committed (`git check-ignore` confirms).
- **Untouched:** `geysir-short/`, the Geysir `audio/mix.py`, and `geysir-music.mp3`.
  - I did not pull shared helpers out of `audio/mix.py`.
  - The Geysir mix reads `voice/voice.wav`, which does not exist here. So I could not prove that its output stays byte-identical after a refactor.
  - `movavg` and the ducking recipe are therefore copied, and the copies say so. Extracting them is a Chapter 2 candidate.

## Music generation log (Ruling 27)

- I read the current docs first: the compose reference, the capabilities page and the composition-plans guide.
  - `music_v1` is deprecated (removal 31 Jan 2027).
  - `music_v2_5` takes `composition_plan.chunks` (`text`, `duration_ms` 3–120 s, `positive_styles`, `negative_styles`, `context_adherence`).
  - Durations are always enforced.
- **Request:**
  - `POST https://api.elevenlabs.io/v1/music?output_format=mp3_48000_192`
  - Header `xi-api-key: proxy-injected`.
  - Body: `model_id: music_v2_5`, `seed: 1973`.
  - No lyrics. Every chunk has "instrumental" among its styles, and vocals, singing, choir, humming, lyrics and spoken word among its negatives.
- **Six chunks, bounded by shots.json** (the 1973 night is split at the `burst-bumm` cue, so the music's own hit can land on the tear):

  | Chunk | Frames (source) | ms | Mood |
  |---|---|---|---|
  | Intro | 0–165 (row 1) | 5500 | playful Nordic: pizzicato, marimba, glockenspiel, light percussion, 105 BPM, D minor |
  | Night | 165–347 (row 3 → cue burst-bumm) | 6067 | hushed suspense: celesta, low strings, no drums |
  | Eruption and flight | 347–767 | 14000 | dark suspense: big low hit at start, tremolo strings, low taiko |
  | Explanation | 767–1838 (row 10) | 35700 | curious, bright: pizzicato, marimba, glockenspiel, woodwinds, D major |
  | Fight and win | 1838–2223 (row 22) | 12833 | building, heroic: drums, rising strings, horns, brass fanfare |
  | Today | 2223–2674 (row 27) | 15033 | warm: soft piano, warm strings, lullaby-like, no drums or brass |

  The chunks sum to 89133 ms = 2674/30 s.

- **Credits** (`character_count` / 90,000):

  | Call | Before | After | Cost | Response |
  |---|---|---|---|---|
  | Take 1 (`context_adherence` high), 03:58:44Z | 24,104 | 25,218 | **1,114** | 200, 2,141,612 bytes, 89.232 s, song-id `hOmcJVJXAEuezs5EDXfU` |
  | Take 2 (`context_adherence` low/medium + sharper styles), 04:00:33Z | 25,218 | 26,332 | **1,114** | 200, 2,141,612 bytes, 89.232 s, song-id `sEWGLMNM0neT5sVy0LAD` |

  - The usage counter updates about a minute after the call. A read straight after each call showed the "before" value. The "after" values come from the next read, about 1 minute later.
  - **Total: 2,228 credits. Left: 63,668.** That is well under the 10,000-per-generation stop.
  - Each response was written by `curl -o` straight to disk before anything else touched it.
- **Why take 2.** I judged this from spectrograms and per-second features, not by ear.
  - Take 1's mood changes lagged the planned boundaries by 2–6 s: the eruption at ~13.4 s, the explanation at ~32 s, the fight at ~67.5 s.
  - In take 1 the night was not hushed, and the callback was loud and triumphant rather than warm.
  - Take 2 changes on the boundaries: the night drops to -27 dBFS at 5.5 s; a big low hit lands at 11.6 s (= cue burst-bumm); the pizzicato pattern starts around 25.6–26.8 s; the fight brightens at 61.3 s; the callback is soft.
  - Spectrograms: `out/kafli01/music-take-{1,2}-spectrum.png`.

## SFX table

**Licence check.** For every new file I opened its Freesound page with `curl -L https://freesound.org/s/<id>/` and asserted that the licence link is `http://creativecommons.org/publicdomain/zero/1.0/` with the text "Creative Commons 0". Each is the HQ mp3 preview from `cdn.freesound.org/previews/…-hq.mp3`.

**Manifest analysis.** The `analysis` block (10 ms energy windows, power averaged over channels, -40 dB activity) reproduces the existing 13 entries exactly for the 48 kHz files. The 44.1 kHz files differ only in decoder rounding (±0.01 dB, ±12 µs).

| File | Title | Author | Licence | Pinned to | Gain (dB) |
|---|---|---|---|---|---|
| fs-184313 (new) | Cinematic Deep Rumble | swiftoid | CC0 ✓ | beds: shot:1→shot:3 (-17); burst-bumm→shot:10 (-15); cue:plates-apart (-18); shot:20→21 (-18); shot:25→26 (-18) | as listed |
| fs-222521 (new) | Cracking Earthquake (cracking soil, cracking stone) | uagadugu | CC0 ✓ | cue:burst-bumm (crack starts on the flash); cue:cool-snap+5 (kvika cracks to rock) | -10 / -12 |
| fs-365071 (new) | Steam.wav | sniperous | CC0 ✓ | shot:1+6, shot:2+4 (hook hiss); cue:cool-snap+5 (drop lands); shot:23+10, shot:24+8; word:storknar#1 (front cools) | -4, -4 / -2 / -5, -4 / -4 |
| fs-675571 (new) | S21-27 Fire hose.wav | craigsmith | CC0 ✓ | beds: shot:1→3 (-3), shot:23→24 (-2), shot:24→25 (0); hit: word:slökktuð#0-2 (Kári's "PSSSS!") (-6) | as listed |
| fs-441223 (new) | Boat Horn.aif | devy32 | CC0 ✓ | shot:7+6 (boats flee); shot:27 (boat home) | -19 / -19 |
| fs-384359 (new) | Waves Crashing Against Wall/Breakwater.wav | Ali_6868 | CC0 ✓ | shot:30, crash peak at +20 f (storm breakers) | -10 |
| fs-525292 (new) | wind.wav | nithala | CC0 ✓ | beds: shot:3→4 (-12), shot:30→31 (-16), shot:32→end (-18) | as listed |
| fs-333404 (new) | Cheer 2.wav | jayfrosting | CC0 ✓ | cue:stamp-saved+12 (men cheer) | -18 |
| fs-754564 (reused) | Impact SFX PS 016 | AudioPapkin | CC0 (existing) | cue:slam-hose (-9); cue:burst-bumm (-5, swell trimmed); cue:cool-snap+5 (-4, swell trimmed) | as listed |
| fs-503813 (reused) | reverse fx 12 | reathance | CC0 (existing) | cue:burst-bumm-1 (riser) | -8 |
| fs-683096 (reused) | Woosh | florianreichelt | CC0 (existing) | cue:slam-hose-3 | -11 |
| fs-442773 (reused) | Big Water Splash | qubodup | CC0 (existing) | cue:slam-hose; cue:slam-6m | -12 / -13 |
| fs-418896 (reused) | Clock Tick-Tock | Lynx_5969 | CC0 (existing) | cue:badge-clock → cue:burst-bumm | -13 |
| fs-321163 (reused) | TOONY pops | mikala_oidua | CC0 (existing) | badge-jan, word:af#0-2, slam-2cm, toe, tag-lettari/berg/vax, slam-1000, badge-months, slam-6m, slam-100m, slam-area | -6 … -12 |
| fs-632763 (reused) | Transition Swoosh | adh.dreaming | CC0 (existing) | board entries: stakes, map, plates, lamp, cool | -11 |
| fs-683031 (reused) | Thump | mpuffenbarger | CC0 (existing) | x-hofn, x-fiskur (-11), x-baer (-8), cool-rock (-12), stamp-saved (-4) | as listed |
| fs-786514 (reused) | swoosh_v2 (descending) | migoreng1 | CC0 (existing) | cue:map-rift (-16); cue:cool-snap+6 (thermometer plunge, -11) | as listed |
| fs-539823 (reused) | Bubbles 001 | ristooooo1 | CC0 (existing) | beds: shot:9→10 (-6), shot:20→slam-1000 (-8); hits: lamp-rise (-8), lamp-in (-10) | as listed |
| fs-714565 (reused) | Fashion Shimmer stinger | LilMati | CC0 (existing) | cue:slam-area (-12); word:lið#0, the last word (-13) | as listed |

Not added: a crowd murmur. The only CC0 candidate that fit the hold (260122) was recorded at about -47 dBFS, and the narration is continuous there.

## Mix design

- **Voice on top.** Voice ≈ -18 dBFS RMS pre-master in every section.
- **Music.**
  - Level -8 dB, ducked -9 dB while the voice speaks.
  - The sidechain is as in `audio/mix.py`: 50 ms RMS over -38 dBFS, 250 ms hold, 120 ms glide.
  - The level is 3 dB hotter than Geysir's -11 because this music file is 2.2 dB quieter (-17.7 vs -15.5 LUFS). The music-to-voice balance therefore matches the Geysir mix.
  - With the voice speaking, the music sits 13–17 dB under it: hook -32.1, night -35.6, explanation -32.9, fight -31.0, today -35.8 dBFS RMS, against voice -17 to -19.
- **Ambience beds** duck -6 dB under the voice. Hits do not duck.
- **Prediction pause.**
  - The window is the longest run of 10 ms voice frames under -40 dBFS between cue `cool-hover` and cue `cool-snap`. Today that is **57.557–58.800 s**.
  - The music ramps out over 0.35 s during "kólnar" and is 0 through the window. It comes back over 0.6 s from `cool-snap`.
  - The SFX bus is hushed to 0 in the window (20 ms ramp in, 5 ms ramp out), so no effect tail rings into it.
  - Music RMS: **-inf (exactly 0) in the window**, against -32.4 dBFS in the second before it and -39.0 dBFS in the second after it (ramping back in).
  - Final mix RMS in the pause core (57.60–58.55 s): **-72.2 dBFS**, against -19.9 in the second before and -11.9 in the second after.
- **STORKNAR sting** at `cool-snap`+5 frames (58.97 s), where the drop lands:
  - an impact with its swell trimmed;
  - a steam hiss rising into its burst;
  - the earth crack;
  - a descending swoosh for the thermometer.
  - All of these start at or after the window's end (asserted).
- **BÚMM** at `burst-bumm` (11.567 s):
  - riser into the hit;
  - impact (swell trimmed);
  - the earth-crack file starting on the flash;
  - then the eruption rumble bed under the flight.
  - The pre-roll was trimmed after measuring that the untrimmed crack and impact build masked "nótt" by about 10 dB.
  - Momentary loudness reaches about -9 LUFS at the hit, against a median of -15.3 across the mix.
  - The test asserts that the hit peaks ≥ -6 dBFS before the master. The actual peak is about -2.5 dBFS.
- **Master.**
  - Gain to -14 LUFS, measured on the dual-mono stereo as written.
  - Then a look-ahead limiter (sample ceiling -1.5 dBFS, ±10 ms hold and glide, never steps), quantised to 16 bit.
  - Loudness and true peak are re-measured with ffmpeg `ebur128=peak=true`, iterating deterministically until I is within ±0.2 dB and TP ≤ -1.05 dBTP.

## Measurements (final wav, sha256 `7f86496a…ae60`)

- **Loudness:** integrated **-14.2 LUFS**; LRA 4.3 LU.
- **True peak:** **-1.4 dBTP**.
- **Format:** 48000 Hz, 2 channels, **4,278,400 samples** = round(2674/30 × 48000).
- **Determinism:** two runs give a byte-identical wav (sha256 `7f86496a…` both times). The test `test_the_mix_is_deterministic` does the same.
- **Runtime:** about 7 s per mix.
- **Pictures** (I looked at both):
  - `out/kafli01/mix-spectrum.png` shows a clean black column at the pause.
  - `out/kafli01/mix-waveform.png`.
  - A steady-looking band near 1.2 kHz in the spectrogram has no tonal peak in an FFT. It is banding from the log-scale render.
- **Preview for the user:** `out/kafli01/mix-preview.mp3` (192 kbps, 89.16 s; made with `ffmpeg -i public/audio/kafli01-mix.wav -c:a libmp3lame -b:a 192k`).

## TDD evidence

**RED**, before `kafli01_mix.py` existed: `python3 -m pytest tests/test_mix_kafli01.py -q`
```
ERROR tests/test_mix_kafli01.py::test_length_is_the_picture_length_in_samples
ERROR ... (all 10 tests) ... ModuleNotFoundError: No module named 'kafli01_mix'
10 errors in 0.16s
```

**Two test changes during GREEN:**
- **The "real hit" test.** It first asserted `gain >= -3`, which is a bad proxy because gains depend on each file's level. It now measures the placed hits' actual peak (≥ -6 dBFS before the master), parametrised over `burst-bumm` and `cool-snap`.
- **The freshness test.** It now uses a future mtime instead of story.ts + 1 h.

**GREEN:** `python3 -m pytest tests/test_mix_kafli01.py -v`: 11 passed (14.9 s):
- length formula;
- shots.json rebuilt when missing or stale, and kept when fresh;
- clear message when it cannot be built;
- every effect shifts by exactly +48,000 samples when shots, cues and words shift +30 frames;
- real hits at BÚMM and STORKNAR (2 cases);
- music gain exactly 0 through the pause window;
- the window holds the spliced silence and ends on `cool-snap`;
- 48 kHz and exact length;
- -14 ± 1 LUFS and ≤ -1 dBTP;
- final mix < -60 dBFS RMS inside the pause;
- byte-identical rerun.

**Mutation checks.** These were run without editing the files:
- Dropping the pause drop-out makes the music-silent assertion false.
- Pinning one effect to a literal frame makes the +30-frame shift assertion false.

**Full suite**, from `natturufraedi/`, before each commit:
- `npx vitest run`: 34 passed (4 files).
- `npx tsc --noEmit`: clean.
- `python3 -m pytest tests -q`: 61 passed.

## Files changed

- `natturufraedi/.gitignore`
- `natturufraedi/audio/kafli01_mix.py` (new)
- `natturufraedi/tests/test_mix_kafli01.py` (new)
- `natturufraedi/public/audio/music/kafli01.mp3` (new)
- `natturufraedi/hljod/kafli01/music-take-1.mp3` (new)
- `natturufraedi/hljod/kafli01/music.json` (new)
- `natturufraedi/public/audio/sfx/fs-{184313,222521,333404,365071,384359,441223,525292,675571}.mp3` (new, 4.9 MB together)
- `natturufraedi/public/audio/sfx/audio-manifest.json` (8 entries appended; the existing entries are byte-unchanged)
- `natturufraedi/public/audio/sfx/FREESOUND-CREDITS.md` (8 entries appended)

## Concerns

1. **Nothing has been listened to.**
   - Every level was set by measurement: stem RMS per section, momentary loudness at the hits, effect-against-voice RMS.
   - The user should judge by ear. In particular:
     - the hose and steam beds in the hook (about 17 dB under the voice);
     - the BÚMM, which briefly sits about 4 dB over "rifnar jörðin";
     - the cheer.
2. **The music's warm ending fades early.**
   - Take 2's callback fades from about 82.5 s, so it is under -45 dBFS from 84 s.
   - The hug and the last line ("Við unnum stríðið … skipti um lið") play over near-silence. Only a wind bed under the final exterior shot and a shimmer button on "lið" are there.
   - It may read as a deliberate button ending, or as bare. If the user wants music under the last line, the fix would be a third generation or an edit of the music. Both are outside this task's budget.
3. **The music does not follow a new voice take.**
   - The effects, ducking and pause window follow cue, shot and word ids. The music's section changes are baked in at today's shot boundaries.
   - A re-voiced chapter needs a new music generation (about 1,100 credits) from the plan recorded in `hljod/kafli01/music.json`.
4. **Code duplication.** `movavg` and the ducking recipe are duplicated from `audio/mix.py`, because the Geysir mix cannot be re-run here to prove an extraction unchanged. Extracting a shared `audio/` helper is a Chapter 2 candidate.
5. **Extra repo size.**
   - The unused music take 1 (2.1 MB) is committed in `hljod/kafli01/`, following the voice-take precedent.
   - The waves file is a 91 s preview (2.1 MB), of which about 4 s is used. No edits were made to keep the "Edits: None" credit lines true.

## Fix round 1 (Ruling 28)

**Status:** DONE_WITH_CONCERNS.

**Commit:** `d2a44ee` "Kafli 1: hljóð — lagfæringar eftir yfirferð (umferð 1)", pushed to `claude/amazing-gauss-pxcxzh`.
- No ElevenLabs call was made.
- No subagents were used.

**Files:** `audio/kafli01_mix.py` (now 451 lines), `tests/test_mix_kafli01.py` (242 lines), `hljod/kafli01/music.json`.

### What changed, per item

#### I1: warm music under the callback, from take 2's own warm section
**Code:** `audio/kafli01_mix.py:320` `music_track`, used by `music_stem` at `:416`.

**How I chose the slice:**
- **Tempo.** Onset autocorrelation and a beat-grid fit give a steady 105 BPM. Fitted periods were 104.99 BPM in the callback, 105.08 in the fight and 104.99 in the explanation.
- **Beat grid.** In the "Today" section the beats fall at 74.420 + k·0.5715 s.
- **Bars.** Per-beat RMS shows a fixed 4-beat pattern: loud, loud, soft, soft. Bars start on the loud beats at 75.563, 77.849, 80.135 and 82.421 s.
- **Harmony.** Chroma is D–F#–A throughout.
- **Where the take sags.** Beat 13 (81.85 s, -25.9 dBFS) is the first one below the pattern.
- **The slice.** The two bars 75.563–80.137 s. I fine-tuned the length to 4.574 s by envelope correlation at the seam (r = 0.82).
- **The seam.** Waveform correlation over the seam is 0.70, so I used a linear one-beat crossfade (about -0.7 dB at its centre).

**How the loop is built:**
- The slice repeats from the bar line where it ends (80.137 s).
- Each seam fades out the music that would have followed the slice while fading in the slice's own start.
- Every seam is therefore sample-continuous with the original. The step at each seam is the original's own downbeat attack.

**After the join:**
- Per-beat levels keep the loud-loud-soft-soft pattern: -15.7/-16.4/-21.5/-21.7…
- `out/kafli01/music-callback-loop.png` shows the bass blocks repeating every 2.28 s straight across the seams at 80.14 and 84.71 s.

**Where things live, and the fade:**
- The slice is a property of the take, in music-file seconds. It is stored in `music.json` under `callback_loop`.
- The fade-out is anchored to `word:lið#0` through the end.
- The loop is still ducked like all music, through `music_gain`.

**Join timing:** the join is 2.3 s before the take's own wind-down. The two bars immediately before 82.42 s include the sagging beat 13, so joining there would have looped the sag.

**Test:** `test_warm_music_carries_the_callback` (tests:165). Every second of the music stem from `hraunið#3` through `lið#0` must be > -45 dBFS RMS, and the stem must stay more than 10 dB under the voice.

#### I2: the voice on top
**Code:** `hit_gain` at `:288`, with `HIT_DUCK_DB, ATTACK = -6.0, 0.04` at `:262`.
- Hits keep their attack: from 50 ms before their landing point to 40 ms after, then a 30 ms glide.
- After that their bodies duck -6 dB under the voice, through the same sidechain as the beds.
- `sfx_stem` (`:421`) applies it.

**Gains and placement:**
- STORKNAR sting: impact -4 → -7, crack -12 → -15, plunge -11 → -13 (`:140–143`).
- x-bær thump -8 → -12 (`:118`).
- BJARGAÐ stamp -4 → -7 (`:157`).
- The second horn now ends on the cut to shot 28 (`until="shot:28"`, `:156`); before, it rang under "Eyjan stækkar um".
- The slam-area pop and shimmer have their swells trimmed and sit one frame later (`:160–161`), so they start after the soft "um" (-33 dBFS) that ends 10 ms before the slam.
- The final shimmer is now a button after the last word: `word:lið#0/b`, a new word-end anchor at `:172`.

**Test:** `test_the_voice_stays_on_top_of_every_word` (tests:177). Over every word in words.json, the effects as mixed must sit ≥ 3 dB under the voice.
- It measures over the word's 10 ms frames where the voice sounds (> -40 dBFS).
- That matters because words.json spans can include the silence after a word. "heit." runs 55.25–55.786 s but is spoken only around 55.35–55.45 s at about -33 dBFS. The board swoosh at the cut plays in that silence, not on the word.

**The hits still land:** the real-hit peak test still passes. BÚMM peaks at -3.3 dBFS and STORKNAR at -4.4 dBFS before the master (the floor is -6).

#### M1: sources
`SOURCES` (`:33`) now also globs `src/shared/**/*.ts`.

#### M2: clear errors
- A missing source gives `SystemExit` naming it (`:48`).
- A failed export shows the last 8 lines of tsx's stderr plus the "Run `npx tsx tools/export_shots.ts`…" line (`:55–59`).
- The test now checks that a marker printed only on stderr (`tsx-says-boom`, built with `join` so it is not in the command line) reaches the message. It also checks the missing-source case. My first version of this check was weak, because the exception text quotes the command line.

#### M3: no effect starts inside the pause
Added to `test_music_is_silent_through_the_prediction_pause` (tests:130): every event with `at ≥ s0` has `start ≥ s1`.
- This is now actually asserted. The first report's "(asserted)" was wrong.

#### M4: music sections as ids and frames
- `music.json` now has `sections`: `shot:1`/0, `shot:3`/165, `cue:burst-bumm`/347, `shot:11`/767, `shot:23`/1838, `shot:28`/2223, `shot:32/b`/2674.
- `check_music` (`:307`) is called first in `mix` (`:431`). It exits with "…no longer match the picture… Regenerate the music from the plan in hljod/kafli01/music.json (or consciously update its section frames)".
- **Test:** `test_the_music_sections_still_match_the_picture` (tests:151). Today's frames must match, and a +30-frame re-voice must make `check_music` exit.

#### M6
- The manifest file is now closed (`:76`).
- `ebur128` checks ffmpeg's return code and that the output has a "Summary:" (`:355`). If not, it raises a clear `RuntimeError` with stderr's tail.

### RED → GREEN

**Behavioural RED.** I first extracted `music_stem` and `sfx_stem` with no change in behaviour; the mix sha was still `7f86496a…`. Then `python3 -m pytest tests/test_mix_kafli01.py -q -k "clear_message or sections or callback or on_top"`:
```
E  KeyError: 'sections'                                                    (M4)
E  AssertionError: music under -45 dBFS at [(83.5, -46.9), (84.5, -56.6), (85.5, -61.2), (86.5, -65.9), (87.5, -71.7), (88.5, -77.7)]   (I1)
E  AssertionError: effects within 3 dB of the voice on [('rifnar', 11.643, 1.3), ('jörðin', 12.107, -2.8), ('enginn', 24.393, -0.6),
   ('storknar', 58.87, 1.8), ('höfnin', 72.584, -1.2), ('um', 75.013, 8.7), ('lið.“', 88.049, -0.7)]          (I2, voiced frames)
E  assert 'gone.ts' in "…"                                                  (M2)
```

**M3 RED.** I ran the new assertion against the first-commit script (`3f039c6`), then restored the current one:
```
E  AssertionError: ['fs-365071.mp3', 'fs-222521.mp3']   (the STORKNAR steam and crack started inside the pause)
1 failed
```

**GREEN:** `python3 -m pytest tests/test_mix_kafli01.py -v` gives 14 passed (19.7 s). The new tests:
- `test_the_music_sections_still_match_the_picture`
- `test_warm_music_carries_the_callback`
- `test_the_voice_stays_on_top_of_every_word`
- `test_a_clear_message…` (extended)
- `test_music_is_silent_through_the_prediction_pause` (extended)

**Full suite, once, before the commit:**
- `npx vitest run`: 34 passed.
- `npx tsc --noEmit`: clean.
- `python3 -m pytest tests -q`: 64 passed.

### Before (a4a80f0) / after

Over voiced frames, effects relative to the voice:

| Word | Voice (dBFS) | Effects before | Effects after |
|---|---|---|---|
| rifnar | -14.3 | -13.0 (+1.3 dB) | -18.9 (**-4.6 dB**) |
| storknar | -14.3 | -12.5 (+1.8 dB) | -17.8 (**-3.5 dB**) |
| um (75.01 s) | -33.4 | -24.7 (+8.7 dB) | -45.2 (**-11.7 dB**) |
| lið. | -30.5 | -31.2 (-0.7 dB) | -35.6 (**-5.1 dB**) |
| höfnin | -19.3 | -20.5 (-1.2 dB) | -23.6 (**-4.3 dB**) |

Callback span 80.51–88.55 s:
- **Music stem before:** -40.9 dBFS overall; per second -33.6, -39.9, -39.9, -46.9, -56.6, -61.2, -65.9, -71.7, -77.7.
- **Music stem after:** -34.1 dBFS overall; per second -33.9, -37.1, -32.8, -35.5, -32.3, -34.9, -34.1, -34.1, -41.3 (the last second is the fade on "lið").
- **Voice over the span:** -17.8 dBFS. So the music stays about 16 dB under the voice, ducked as everywhere else.

### Final measurements (wav sha256 `fc6e0587…b0f2`)
- **Loudness:** ebur128 integrated **-14.2 LUFS**, LRA 4.2 LU.
- **True peak:** **-1.4 dBTP**.
- **Format:** 48000 Hz, 2 channels, **4,278,400** samples.
- **Determinism:** a rerun to a second path gives the same sha `fc6e0587…`.
- **Regenerated and looked at:**
  - `out/kafli01/mix-preview.mp3`;
  - `out/kafli01/mix-spectrum.png`: the pause column is still clean, and the dark gaps between the last words at 85–88 s are gone;
  - `out/kafli01/mix-waveform.png`.

### Concerns
1. **Still not listened to.** Every change was judged by measurement.
   - The loop seam is musically motivated: bar-aligned, same section, steady 105 BPM, crossfade correlation 0.70.
   - The ear should confirm there is no audible repeat-glitch at 80.14 s or 84.71 s.
   - The listener hears about 1.9 cycles of the same two bars under the last 9 s. Under narration I expect that to read as a bed.
2. **The I2 test is strict: every word.** That is what made me move the slam-area sound one frame later (33 ms after the visual slam).
   - If a future chapter's voice has many very soft words, expect to tune effects in the same way.
3. **The pause-window figures are unchanged.** The music is still exactly 0 from 57.557 to 58.800 s.

## Fix round 2 (Ruling 29)

**Status:** DONE.

**Commit:** `bcf8003` "Kafli 1: hljóð — lagfæringar eftir yfirferð (umferð 2)", pushed to `claude/amazing-gauss-pxcxzh`.
- No ElevenLabs call was made.
- No subagents were used.

### What changed

#### 1. The hits' duck no longer steps
**Code:** `audio/kafli01_mix.py:288` `hit_gain`.

- Each hit now adds one envelope shape (`:293`):
  - a 15 ms glide up (`SR // 66` samples, ending 50 ms before the landing point);
  - held to 40 ms after the landing point;
  - a 30 ms glide down.
- The shapes are combined with `np.maximum`, then taken as the maximum with the voice duck (-6 dB).
- The largest per-sample gain change is now 0.00138. It was 0.499.

**New test:** `test_the_hits_gain_never_steps` (tests:130). The gain stays within [duck, 1] and `max |diff| < 0.005`.

**RED** before the fix:
```
E       AssertionError: gain steps 0.499 at 11.483 s
1 failed, 2 passed
```

#### 2. The last shimmer is a true button
**Code:** `fx("word:lið#0/b", SHIMMER, -13, skip=0.65, pin=PEAKS[SHIMMER])` (`:165`).

- Its swell is trimmed, so it starts 85 ms before the end of "lið." (88.46 s) and peaks at the word's end.
- It no longer starts at 87.80 s under "um lið".

#### 3. The real-hit test measures after the duck
**Test:** `test_the_tear_and_the_reveal_get_real_hits` (tests:120) now measures `sfx_stem`, the effects as mixed (after `hit_gain` and the hush).

- Peaks as mixed: BÚMM -2.7 dBFS, STORKNAR -4.4 dBFS (the floor is -6).
- **Mutation check** (not committed): with `hit_gain` replaced by the plain duck, so the attacks are eaten, the peaks fall to -8.7 and -10.4 dBFS and the test fails.

### Tick measurement

**Measure:** the peak |second difference| within ±2 ms of the instant, divided by the median |second difference| over ±50 ms.

| Spot | Full mix, round 1 | Full mix, now | Effects stem, round-1 `hit_gain` | Effects stem, now |
|---|---|---|---|---|
| 4.183 s, woosh before slam-hose | 17.6× | 6.8× | 17.6× | 6.8× |
| 73.317 s, cheer | 13.9× | 6.3× | 16.7× | 7.4× |
| 81.050 s, waves | 9.0× | 5.3× | 11.9× | 6.1× |
| 44.017 s, pop (tag-lettari) | 15.2× | 15.1× | 69.4× | 5.1× |

- **44.017 s in the full mix** is dominated by the voice: a consonant in "léttari", second difference 5.4e-2, against 1.2e-3 in the effects. So that ratio cannot move. In the effects stem the step's tick there fell from 69× to 5×.
- **Across all 43 attack openings, effects stem:** worst was 594× in round 1 and is 26× now. Median 7.0× → 5.3×.
- **The remaining values are the sounds' own content.** At every opening, the gained hits measure at most 1.5× the ungained hits (median 1.37×). That remaining factor is the level rising from 0.5 to 1 inside the ±50 ms median window, not a discontinuity.
- **The 26× spot (58.917 s)** is the STORKNAR impact's own attack: 25× with no gain at all.

### Checks
- **Full suite, once:**
  - `npx vitest run`: 34 passed.
  - `npx tsc --noEmit`: clean.
  - `python3 -m pytest tests -q`: 65 passed. `test_mix_kafli01.py` is 15 of 15.
- **Mix:**
  - ebur128 integrated **-14.1 LUFS**, LRA 4.2 LU.
  - True peak **-1.4 dBTP**.
  - 48000 Hz, 2 channels, **4,278,400** samples.
- **Determinism:** a rerun is byte-identical (sha256 `86e6763b…4347` both times).
- **Regenerated and looked at:** `out/kafli01/mix-preview.mp3`, `mix-spectrum.png` and `mix-waveform.png`. The pause column is still clean, and the end is filled.

### Concerns
- None new.
- The standing caveat holds: the mix has been judged by measurement, not by ear.
