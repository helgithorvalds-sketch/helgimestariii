# Task 2.3 review 2: Kafli 02's sound, fix round 1 (commit 9444e89)

This is a scoped re-review of fix round 1. I worked on a clean export of 9444e89 (`git archive`) in the reviewer's
scratch dir, with `node_modules` linked.

- **Inputs copied from the live tree:** only `out/kafli01/shots.json` and `out/kafli02/shots.json`. Both are byte-equal to a
  fresh `npx tsx tools/export_shots.ts` run in the export.
- **What ran:** the mix and the four test files, all inside the export.
- **The guard proof:** to prove the new guard, I edited the export's `audio/kafli02_mix.py` for a while, then restored it.
  It is `cmp`-equal to 9444e89's file.
- **What did not run:** no video was rendered, and no paid call was made. Nothing in the live tree was touched apart from
  this file.

## Verdict

**Approved.** I1, M1, M2, M5 and M6 are resolved, and I confirmed each by my own measurement.

The master passes every check:
- −14.1 LUFS and −1.4 dBTP;
- exactly 4110400 samples;
- byte-identical across two runs;
- exact zeros in the pause.

The AAC of the wav now peaks at −1.4 dBFS true peak. Kafli 01 is still byte-identical. 61 tests pass, and the commit is
clean.

**The ROCK change on KRAKK (−6 → −9) is sound.**
- It is the smallest step that brings the AAC under −1.0 with real margin. At −8 the margin would be only 0.13 dB.
- KRAKK is still the chapter's hardest attack: it has the loudest 50 ms of the four bursts at the master, and it is the
  second most prominent hit of all 54.

There are two new Minor issues, and neither blocks:
- nothing automated guards the AAC overshoot;
- a wind bed on rows 18–19 is inaudible. It was already there before this round.

What a listener should check: the crack on "út" and the stones after KRAKK are now faint. Each is in the bottom eighth of
the chapter's hits. They still poke through in their own bands, but they are texture now, not events.

## Review 1's findings

| # | Status | Evidence (my measurement) |
|---|---|---|
| **I1** blizzard masks the analogy | **Resolved** | See below |
| **M1** three hits mask their words | **Resolved** | See below |
| **M2** file ends mid-shimmer | **Resolved** | See below |
| **M3** gear change arrives quietly | Left alone, as instructed | No change in the diff |
| **M4** loop seams soften the downbeat | Left alone, as instructed | `music.json` is untouched |
| **M5** a `word:` pause anchor fails misleadingly | **Resolved** | See below |
| **M6** TICK runs out early | **Resolved** | See below |
| Flood hit (not an issue) | Left alone, as instructed | No change |

**I1.** BLIZZARD went from −9/−15 to −19/−23 (`audio/kafli02_mix.py:123–124`).
- **The beds against the voice.** At 1–4 kHz, the beds now sit at most **+3.3 dB** over the voice on any word. That word
  is "með" at 25.32 s, under the FLOOD bed; the guard's limit is +4. In rows 23–24 the worst words are "snjóinn," at
  +0.7 and "við" at +0.3. Every other word there is negative, down to −18.4.
- **Words more than 4 dB over.** There are none, where 5cc7d4b had 5.
- **The cross-check.** A 20 ms STFT band measure, used as a second method, agrees within 0.6 dB.
- **The new test is a real guard.** `tests/test_mix_kafli02.py:285`
  `test_the_beds_leave_the_consonants_clear`:
  - **Old levels (−9/−15) put back in the export:** the test fails on exactly þekkirðu +4.6, skafrenningi. +5.4,
    Vindurinn +7.5, snjóinn, +10.2 and við +8.0. The broadband test still passes on those levels, which was the gap.
  - **A partial revert (shot:23 at −14 only):** it still fails, on snjóinn, at +5.3.
  - **Restored:** it passes.

**M1.**
- **The changes.** The ICE on `word:flaumnum#0` is dropped, and `ICE_SMASH` lost its third entry, which nothing else
  used. CRACKS on "út" is −21 (`:73`), and STONES on KRAKK is −25 (`:76`).
- **The words at 1–4 kHz, all effects against the voice:**
  - "út" went from +12.8 to **+1.8**;
  - "í" (52.79 s) from +14.6 to **+2.8**;
  - "með" from +12.8 to **+4.0**. That is now the FLOOD bed (+3.3), with the berg ICE's tail at −4.4.
- **Words with effects more than 3 dB over the voice:** 13 → **3**. They are "og" 2.14 (riser) +3.3, "með" +4.0 and
  "Gígjukvísl" (girders) +3.7. The pilot has 5.
- **A side effect.** "brýtur" fell from +3.9 to +0.9 with ROCK at −9.

**M2.** SHIMMER now has `until="shot:29/b", fout=0.5` (`:93`). It plays 84.948–85.633 s, which is exactly to the
file's end.
- The last sample is **[0, 0]**; the last three samples are all 0.
- The last 1 ms is at −100 dBFS RMS, and the last 10 ms at −72.7 dBFS. It fades; it does not chop.
- Covered by the new `test_the_mix_ends_in_silence` (`:348`).

**M5.** `mixkit.pause_window` raises `ValueError("a pause anchor is a cue or a shot")` before it resolves anything
(`audio/mixkit.py:238–239`).
- I checked both sides. `("word:sér#1/b", "burst-farm")` and `("shot:20", "word:missir#0")` each raise the new error.
- A bare `"sér#1"` still gives `KeyError 'no cue:sér#1'`.
- Covered by one line in `tests/test_mixkit.py:101`.

**M6.** TICK now has `dur=1.95` (`:38`). It plays 11.352–13.302 s.
- The file is 2.002 s long, with its pin at 0.015 s, so the data now says what is played.
- Shot 6 starts 0.83 s later (14.133 s), which matches the new comment.

## New issues

### Critical

None.

### Important

None.

### Minor

**N1. Nothing automated guards the AAC overshoot this round fixed.** `tests/test_mix_kafli02.py:334`.

- **Where the guard is today.** The ROCK −9 fix is data-only, with a code comment as its only guard
  (`audio/kafli02_mix.py:74`). The tests check the wav's true peak, which was −1.4 even when the AAC reached +0.2.
- **The margin is thin.** The decoded AAC's worst spot is now 24.977 s: the ICE on "berast", where the limiter already
  takes 4.0 dB. It sits at −1.38 dBFS (4× oversampled), only 0.38 dB inside the limit.
- **Who would catch a regression.** Any later data change could bring the overshoot back. Only `scripts/short_qa.py`
  would show it, after the render and the mux, and that script prints the peak; it does not fail on it.
- **Fix.** Beside the master test, add a test that encodes the `mixed` fixture as `tools/mux_final.sh` does:
  `ffmpeg -c:a aac -b:a 192k` into `tmp_path/…m4a`. Then assert that `ebur128(m4a)[1] <= -1.0`. It costs about 2 s.
- **Optional.** Add the same check to Recipe S's test list in the skill, so later chapters get it from the start.

**N2. The wind on rows 18–19 plays from a near-silent stretch of its file.** `audio/kafli02_mix.py:116`. This was
already in 5cc7d4b and is not caused by this round, but I found it while checking the beds around KRAKK.

- **The cause.** `fx("shot:18", WIND, -17, skip=5.0, …)` reads `fs-525292` at 5.0–11.7 s, which is at −40.8 dBFS raw. The
  other WIND rows read 15–34 s, at about −17 dBFS.
- **The result.** As mixed, it sits at **−63.5 dBFS** over 48.33–55.03 s: inaudible. The cliff has no wind under "frýs,
  þenst út".
- **Fix:**
  - set `skip=20.0`, the stretch rows 23–24 use, and about −20 dB;
  - then re-run the two voice tests.
- **Simulated at −17 with `skip=20.0`:**
  - the beds over rows 18–19 rise to −39.9 dBFS;
  - the worst word reaches +3.3 dB at 1–4 kHz, under the +4 guard;
  - broadband, the effects stay at least 7.4 dB under the voice.
- **The −20 level** buys about 3 dB more margin, by scaling; I did not simulate it.
- **Or accept it,** if near-silence on the cliff is intended.

**Not an issue: the review diff covers two commits.** `review-5cc7d4b..9444e89.diff` also carries `STADA.md`, from the
separate status commit 3bd13c9. 9444e89 itself touches only the 4 paths.

## Measurements

All of these are mine, on the export.

### The master

| Check | Result |
|---|---|
| Mix | `python3 audio/kafli02_mix.py`: 4110400 samples, 78 effects (54 hits, 24 beds), pre-master −16.0 LUFS, music out 57.333–58.467 s |
| Loudness | `ffmpeg ebur128=peak=true` on the wav: **I −14.1 LUFS**, LRA 4.0 LU, **true peak −1.4 dBFS** |
| Length | 48000 Hz, 2 ch, 16-bit, **4110400 frames = round(2569/30·48000)** |
| Determinism | two runs to separate paths are **byte-identical**: sha256 `eab776d559cb…1ce33508`. This equals the implementer's and the live `public/audio/kafli02-mix.wav` |
| Pause | window 2752000–2806400 (57.3333–58.4667 s, 1.133 s). Music gain, music stem, beds, hits and the full effects stem have **count_nonzero = 0**. The final mix is digital zero 57.523–58.137 s, over the splice (2761211 + 29280) |
| End | last samples [0, 0] ×3; last 1 ms at −100 dBFS RMS |
| Master gain | +2.0 dB. The limiter's largest reduction anywhere is 4.0 dB (at 24.98 s, the berg ICE, and at 58.41 s, MISSIR FARMINN) |

### The AAC overshoot

Each mix below was encoded as `tools/mux_final.sh` does (`-c:a aac -b:a 192k`, audio only, into .m4a) and decoded.
ffmpeg is 6.1.1.

| ROCK on KRAKK | wav I / TP | AAC I / TP (ebur128) | AAC peak, 4× oversampled, and where |
|---|---|---|---|
| −6 (5cc7d4b's) | −14.2 / −1.4 | −14.2 / **+0.2** | +0.23 at 51.892 s (KRAKK); sample peak +0.18 |
| −7 | −14.2 / −1.4 | −14.2 / 0.0 | |
| −8 | −14.1 / −1.4 | −14.1 / −1.1 | −1.13 at 51.891 s (KRAKK) |
| **−9 (9444e89)** | −14.1 / −1.4 | −14.1 / **−1.4** | **−1.38 at 24.977 s** (the berg ICE). KRAKK is now −1.48 |

- **The diagnosis holds.** I reproduced the implementer's claim: the only AAC peak over −1 dBFS sat on KRAKK.
- **−9 is the right step.** It is the first gain with real margin, and it is a Kafli 02 data change only, so the engine
  and Kafli 01 are untouched.
- **The −9 variant** mixed through my driver is byte-equal to the committed mix.

### The hits the fix touched, against the voice and the rest of the chapter

"As mixed" means pre-master, with the hits' duck applied. Final values add the +2.0 dB master gain and the limiter's
local reduction. "Lead" is a 1/3-octave, 20 ms STFT measure:
- the time where some band of the hit sits at least 3 dB over everything else, and above −65 dBFS;
- the share of the hit's energy in the bins where it leads;
- the level of that leading part.

The chapter's 54 hits have a median lead level of −22.6 dBFS (p25 −25.7).

| Hit | Gain | Peak as mixed (final) | Peak − voice RMS (±250 ms) | Lead: ms / share / level | Rank of 54 by lead level | 5cc7d4b |
|---|---|---|---|---|---|---|
| ROCK on KRAKK, 51.93 s | −9 | −5.9 (−5.5) | **+13.6 dB**; attack +13.0 dB over everything else | 250 ms / 0.96 / **−10.1** | **2nd** (after the "brýst" ICE, −8.7) | −6: peak −2.9, lead 250 ms / 0.97 |
| CRACKS on "út", 51.50 s | −21 | −25.4 (−24.0) | −2.1 dB | 120 ms / 0.93 / −29.7 | 48th | −10: peak −14.4, lead 200 ms / 0.96 |
| STONES after KRAKK, 52.33 s | −25 | −25.4 (−24.6) | −4.5 dB | 980 ms / 0.42 / −29.1 | 47th | −13: peak −13.4, lead 1890 ms / 0.73 |
| ICE on "berast" (the bergs), 24.97 s | −11, unchanged | −8.2 (−10.2, after 4 dB of limiting) | +8.6 dB | 610 ms / 0.87 / −11.5 | 3rd | the same. The dropped `flaumnum` ICE had peak −12.6, lead 470 ms |

**The four bursts at the master** (the final wav, measured from the cue's frame):

| Burst | 50 ms RMS | 100 ms RMS | Momentary max | Rise over the 1.4 s before | With ROCK −6 |
|---|---|---|---|---|---|
| BÚMM (bridge), 2.23 s | −10.2 | −11.0 | −11.0 LUFS | +1.4 LU | the same |
| "Það brýst fram!", 16.30 s | −9.9 | −9.1 | −8.9 LUFS | +4.7 LU | the same |
| **KRAKK, 51.93 s** | **−6.6** | −8.7 | −10.4 LUFS | **+6.4 LU** | −5.3 / −7.6 / −9.2 LUFS |
| MISSIR FARMINN, 58.47 s | −7.9 | −8.5 | −7.5 LUFS | +26.8 LU (out of the silent pause) | the same |

The test floor: KRAKK's hit group peaks at −5.1 dBFS before the master, against the −6 floor of
`test_the_bursts_get_real_hits` (0.9 dB margin). The limiter takes 1.6 dB at KRAKK.

**Reading of these numbers:**
- **KRAKK** lost 1.1–1.3 dB at the master for its 3 dB fader cut, because the limiter now does less work there. It
  still has the hardest 50 ms attack of the four bursts, and the biggest rise out of the narration. It still reads as
  the big hit.
- **The bergs** still read on the one "berast" smash.
- **The crack and the stones** are now the two quietest hits by peak, about 3 dB under the next ones (RISER on 2×, the
  ROF WOOSH: −21.4 final). Their peaks sit under the voice's level.
  - They lead only in their own bands, about as much as the soft transition wooshes.
  - Raising either one re-masks its word about 1 dB per dB: "í" goes back over +3 at about −24. The narration has no gap
    there to move them into.

  So the levels are the right trade-off. A listener should confirm the crackle and the tumble are still felt.

### Words against everything else

These figures are the music and all the effects together, against the voice, at 1–4 kHz, per word.

| | Kafli 02 (9444e89) | Kafli 01 (approved) |
|---|---|---|
| Words over 0 dB / over +3 dB | 15 / 5 | 16 / 5 |
| Max | +4.5 ("set." 63.18, mostly music) | +12.9 ("nú" 82.94) |
| p95 / median | +0.7 / −13.9 | +0.9 / −17.6 |

- **Rows 23–24, with the music included:** "snjóinn," is +3.4 (beds +0.7, music +0.4), "við" +0.8, and every other
  word is under 0.
- **Broadband, the effects against the voice:** the effects stay at least 3.9 dB under the voice on every word.

**The blizzard still sells the drift, but quietly.**

| Rows 23–24 (63.73–70.86 s), as mixed | Broadband | 2–8 kHz | In the gaps between words |
|---|---|---|---|
| Voice | −19.9 | −28.8 | |
| Music | −29.9 | −49.9 | −26.8 |
| All beds | −35.7 | | |
| BLIZZARD | −40.4 | −46.6 | −40.1 |
| WIND | −37.4 | −51.2 | −36.9 |

- The BLIZZARD still carries the hiss band: in 2–8 kHz it sits 4.6 dB over the WIND.
- In level it sits with the chapter's other quiet beds: the car beds are at −37.0 to −40.7.

### Kafli 01 and the tests

| Check | Result |
|---|---|
| Kafli 01 through the new `mixkit.py` | `python3 audio/kafli01_mix.py` gives sha256 `86e6763bc2302f3c033ab6aaaf727722e5b24261c70083b9ee4f46bf80a84347`. This equals `test_mixkit`'s `KAFLI01_MIX_SHA` and the live `public/audio/kafli01-mix.wav` |
| Tests | `pytest tests/test_mix_kafli02.py tests/test_mix_kafli01.py tests/test_mixkit.py tests/test_music.py`: **61 passed** (55.3 s) |

### Hygiene

- **The commit.** 9444e89 has one parent (3bd13c9) and exactly **4 paths**:
  - `audio/kafli02_mix.py`;
  - `audio/mixkit.py`;
  - `tests/test_mix_kafli02.py`;
  - `tests/test_mixkit.py`.
- **No media.** There is no wav, mp3 or m4a in the commit, and nothing under `out/`.
- **The message.** It is Icelandic: "Kafli 02: hljóð — lagfæringar úr rýni". Its body describes each change. It ends with
  the series' standard attribution trailer and session line, identical to 5cc7d4b's and 3bd13c9's.
- **No model names** in any changed file.
- **Pushed.** origin's branch is at 9444e89.
- **The code.**
  - The broadband voice-on-top test was refactored onto the shared `padded`, `frame_rms10` and `voiced_words` helpers.
    It measures the same thing as before.
  - The new guard uses the engine's own `sfx_stem` with `effects=[]`, so it measures the beds exactly as mixed.

## What a listener should check

Listen to the wav, or `out/kafli02/mix-preview.mp3`, on a tablet speaker and on headphones.

1. **51.5–54 s.** Is the ice's crackle on "út" still felt? Is the tumble of stones under "bergið í mola" still there?
   KRAKK itself should hit hard.
2. **63.7–70.9 s.** Are "Vindurinn ber snjóinn … snjórinn sest í skafl" crisp? Does the blizzard's hiss still sell the
   drift?
3. **24.9–25.5 s.** Do the bergs read on the single "berast" smash?
4. **The last second.** The shimmer should fade out, not chop.
