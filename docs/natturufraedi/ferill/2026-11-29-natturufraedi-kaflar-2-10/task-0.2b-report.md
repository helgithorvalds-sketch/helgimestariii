# Task 0.2b report: narration for 05, 07 and 09 under the ~100 s allowance (Ruling 29), and Ruling 30's render-env guard

**Status: DONE_WITH_CONCERNS.** The main concern is that 07 still lacks „spyr Sóley“ and „segir Kári“; it would not fit under 3000 frames at today's reading pace. The other concerns are listed at the end.

Branch `claude/amazing-gauss-pxcxzh`, all commits pushed:

| Commit | What |
|---|---|
| `9e5ab1a` | Lengdarmörk á hvern kafla: 05, 07 og 09 mega ná 3000 römmum (úrskurður 29) |
| `f01d300` | regress.sh og render_frozen.sh krefjast vafra myndgerðarumhverfisins (úrskurður 30) |
| `aecb82e` | Kafli 05: rödd, taka 1 (allt að 100 s, úrskurður 29) |
| `ffa2957` | Kafli 07: rödd, taka 4 (allt að 100 s, úrskurður 29) |
| `742c6c6` | Kafli 09: rödd, taka 4; hléð mælist 1,0 s og 09 er ekki lengur í bið (úrskurður 29) |

## Per chapter

| Kafli | Take used (takes spent of 5) | STT | Words | TOTAL (cap) | Pause word | Natural silence + insert = measured silence |
|---|---|---|---|---|---|---|
| 05 | 1 (1 of 5; no new take) | 99.08 % (216/218) | 218 | 2958 (3000) | `sjái#0` | 0.56 + 0.44 = **1.00 s** |
| 07 | 4 (4 of 5) | 99.55 % (219/220) | 220 | 2947 (3000) | `sig#0` | 0.59 + 0.41 = **1.00 s** |
| 09 | 4 (4 of 5) | 99.11 % (222/224) | 224 | 2778 (3000) | `spil#1` | 0.51 + 0.49 = **1.00 s** |

All three voice.wav files are clean:

| Kafli | voice.wav | Peak | Clipped samples | End |
|---|---|---|---|---|
| 05 | 97.944 s | −0.9 dBFS | 0 | clean |
| 07 | 97.558 s | −0.6 dBFS | 0 | clean |
| 09 | 91.920 s | −0.9 dBFS | 0 | clean |

In each file the longest internal silence is the spliced pause.

### 05: nothing to restore, so I picked take 1

`git log -p handrit/kafli-05.md` and the 0.2 report show that nothing in 05 was trimmed for length before take 1. The last polish, `ff1ba5a`, was for clarity. Task 0.2 left 05 whole and BLOCKED on length. So take 1 is the script as it stands. I picked it with the pause after „sjái?“ and recorded no new take.

### 07: takes 2–4, and take 4 picked

Task 0.2 (`9fee366`) trimmed three things from 07 for length: „Þannig að“, „spyr Sóley“ and „segir Kári“. „Dýrasvif“ is still glossed (M8): „Dýrasvif, agnarlítil krabbadýr, étur þörungana.“

| Take | Script | Words | TOTAL | Result |
|---|---|---|---|---|
| 2 | all three restored | 224 | 3077 | over the cap |
| 3 | without „segir Kári“ | 222 | 3085 | over the cap |
| 4 | „Þannig að“ only | 220 | 2947 | **picked** |

Today's reading was about 2.7 % slower than take 1, so takes 2 and 3 both ran over. Take 3 shows that „spyr Sóley“ alone already overshoots, so I did not spend take 5 on it. Take 5 is held in reserve.

### 09: take 4 picked

09 was rebuilt from the pre-0.2 script (`6b35ec6`). I applied I1, I4-09, M6 and M3, then recorded take 4 and picked it. The Handrit, Skotlisti, gist and Raddtexti are in step: 224 words, 31 shots, strict estimate 91.9 s.

`HELD` and its xfail are gone from `tests/test_voice.py`. `test_chapter_pause_silence` is now its own test, run over 02–10 with no exceptions.

## Restored lines (old → new)

**05:** none.

**07** (Handrit Stigmögnun 2, Skotlisti row 10, gist, Raddtexti):
- „Þar bíða kettir og bílar. Sóley og amma setja pysjuna varlega í pappakassa.“ → „Þar bíða kettir og bílar. **Þannig að** Sóley og amma setja pysjuna varlega í pappakassa.“
- Gist: "Sóley and Grandma gently put…" → "**So** Sóley and Grandma gently put…"
- **Not restored, because they don't fit under 3000:**
  - „„Bíddu... af hverju?“ ~~spyr Sóley.~~“
  - „„Hann rotnar bara og hverfur. Oj!“ ~~segir Kári.~~“

**09** (Handrit, Skotlisti, gist and Raddtexti):
- I4-09: „„Ég verð alveg eins og pabbi. Tveir metrar!““ → „**Þannig að hann er kokhraustur.** „Ég verð alveg eins og pabbi. Tveir metrar!““
  - New Skotlisti row 6: `eldhus`, Kári straightens up and puffs out his chest, Kári – montinn (`grin`), caption with KOKHRAUSTUR in yellow.
- „„Bíddu... af hverju byrjaðirðu að stækka núna?“ spyr Sóley.“ → „„Bíddu... af hverju byrjaðirðu að stækka **einmitt** núna?“ spyr Sóley.“
- I1: „Ef þú rekur upp erfðaefnið í einni frumu, er það næstum tveir metrar!“ → „…er það næstum tveir metrar, **eins og pabbi Kára!**“
  - The 0.2 version's row 17 is now two rows, as before 0.2:
    - row 18 ends „…næstum tveir metrar,“ with the slam „NÆSTUM 2 METRAR“;
    - new row 19, `eldhus` „eins og pabbi Kára!“: the end of the strand nearly reaches the PABBI mark on the door frame, and Pabbi laughs (`laugh`). Caption with PABBI in yellow.
- M6: „…og pabbi helminginn af sínum.“ → „…og pabbi **hans** helminginn af sínum.“ (Skotlisti row 21 too)
- „…frá báðum foreldrum, og af mat.“ → „…frá báðum foreldrum, og **líka** af mat.“ (row 26 too)
- M3, the facts line: „Samanburðurinn er pabbi Kára (skálduð persóna, um tveir metrar)“ → „Samanburðurinn „eins og pabbi Kára“ notar kunnuglega hæð: pabbi Kára er skálduð persóna, um tveir metrar á hæð (sjá Persónur), svo upprakið erfðaefnið (um 1,83 m) nær næstum upp í hæð hans“
- The gist follows each change: "So he's cocky", "right now", "like Kári's dad!", "his dad", "food too".

## By-ear list (every word the STT doubts, at its voice.wav time)

| Kafli | Time | Script word | Heard | Note |
|---|---|---|---|---|
| 05 | 15.1 s | „ái!“ | „á“ | |
| 05 | 49.5 s | „stöðurafmagn“ | „stöðuarafmagn“ | |
| 05 | 90.0 s | „Og“ | (low confidence) | |
| 07 | 38.4 s | „svifþörungar“ | „sviðþörungar“ (logprob −0.10) | Take 1 was heard right, at −0.063. |
| 09 | 6.4 s | „hurðar-karminn“ | „hurðarkarmann“ (−0.23) | The same in every 09 take, so most likely Scribe's mishearing. |
| 09 | 17.9 s | „byrjaðirðu“ | „byrja þeir“ (−0.18) | Also in take 3. |

## Credits (`character_count`, read via the proxy before and after each paid call)

| Call | Before | After | Cost |
|---|---|---|---|
| 07 take 2 | 14,892 | 15,467 | 575 |
| 07 take 3 | 15,467 | 16,037 | 570 |
| 07 take 4 | 16,037 | 16,602 | 565 |
| 07 STT, take 4 | 16,602 | 16,632 | 30 |
| 09 take 4 | 16,632 | 17,194 | 562 |
| 09 STT, take 4 | 17,194 | 17,222 | 28 (the counter lagged; I re-read it a minute later) |

- 05 needed no paid call.
- This task spent 2,330 credits in total, going from 14,892 to 17,222.
- The brief says 6,331 were used before this task, but the counter read 14,892 before my first call. That leaves 8,561 credits unaccounted for. No unrecorded take exists in the tree: there are no `take-*.response.json` files. Something outside this task spent them.

## TDD: why each RED failed

Baseline before the task: pytest 129 passed, 2 skipped, 1 xfailed; vitest 384; both tsc runs clean.

1. **Per-chapter cap (Python).**
   - `test_the_constants_come_from_pipeline_json`: KeyError `maxTotalBy`.
   - `test_pick_holds_each_chapter_to_its_own_total_cap[05/07/09-3000-True]`: "SystemExit: TOTAL 3000 is outside 1800–2700 frames (60–90 s)".
   - `[..-3001-False]`: wrong message. The regex wanted "1800–3000"; the message said "1800–2700".
   - `test_chapter_lengths[*]`: AttributeError, module `voice` had no `max_total`.
   - `test_align_to_words`: ImportError `max_total`.
   - `test_strict_allows_93_s_only_in_05_07_09`: exit 1 with "áætluð lengd 93.1 s … er yfir 90 s".
   - `test_strict_stops_05_07_09_at_100_s`: 99.3 s refused "yfir 90 s", and 100.3 s refused with "90", not "100".
   - Each non-override chapter at 2701 was already refused, as it should be.
2. **Per-chapter cap (TS).** `chapter-helpers.test.ts` failed with "TypeError: maxTotal is not a function".
3. **Ruling 30, `tests/test_regress.sh` step 0.** With REMOTION_BROWSER unset, regress.sh rendered two stills, called them CHANGED and exited 1 ("FAIL: exit is not 2 with REMOTION_BROWSER unset").
4. **Ruling 30, `tests/test_render_frozen.sh` step 0.** With a missing browser, render_frozen.sh made the outdir and a worktree, started render_chunks, and exited 1 ("FAIL: exit 1 with REMOTION_BROWSER missing, not 2").
5. **HELD removed (09).** After the 09 re-pick, the committed test file failed `test_chapter_pause_silence[09]` with `[XPASS(strict)] held (Ruling 12)…`, so the xfail had to go.

**A correct run is unchanged.** With the render env set, `tools/regress.sh` reported 11 of 11 stills byte-identical.

## Files changed

- **`9e5ab1a`, the per-chapter cap:**
  - `natturufraedi/pipeline.json`: `maxTotalBy` {05, 07, 09: 3000}.
  - `natturufraedi/tools/handrit_check.py`: `max_total`, `max_seconds`, `chapter`; the title regex now captures the chapter number.
  - `natturufraedi/tools/voice.py`: `chapter_of`; pick refuses over the chapter's cap.
  - `natturufraedi/tests/test_voice.py`, `natturufraedi/tests/test_handrit_check.py` and `natturufraedi/tests/test_align_to_words.py`.
  - `natturufraedi/tests/helpers/chapter.ts` (`maxTotal`), `natturufraedi/tests/chapter-helpers.test.ts`, `natturufraedi/tests/kafli01.story.test.ts` and `natturufraedi/tests/kafli02.story.test.ts`.
  - `natturufraedi/README.md`.
- **`f01d300`, Ruling 30:**
  - `natturufraedi/tools/regress.sh` and `natturufraedi/tools/render_frozen.sh`: exit 2 when REMOTION_BROWSER is unset or not an executable file.
  - `natturufraedi/tests/test_regress.sh` and `natturufraedi/tests/test_render_frozen.sh`: step 0.
  - `natturufraedi/README.md`.
- **`aecb82e`:** `natturufraedi/hljod/kafli05/{pick.json, voice.wav, voice.mp3}` and `natturufraedi/src/kaflar/kafli05/words.json`.
- **`ffa2957`:**
  - `natturufraedi/handrit/kafli-07.md`;
  - `natturufraedi/hljod/kafli07/{narration.txt, take-2.mp3, take-2.align.json, take-3.mp3, take-3.align.json, take-4.mp3, take-4.align.json, take-4.stt.json, voice.wav, voice.mp3, pick.json}`;
  - `natturufraedi/src/kaflar/kafli07/words.json`.
- **`742c6c6`:**
  - `natturufraedi/handrit/kafli-09.md`;
  - `natturufraedi/hljod/kafli09/{narration.txt, take-4.mp3, take-4.align.json, take-4.stt.json, voice.wav, voice.mp3, pick.json}`;
  - `natturufraedi/src/kaflar/kafli09/words.json`;
  - `natturufraedi/tests/test_voice.py` (HELD and the xfail removed).

## Test counts (after the last commit)

| Check | Result |
|---|---|
| `python3 -m pytest -q` | **167 passed**, 0 skipped, 0 xfail (was 129 / 2 s / 1 xf) |
| `npx vitest run` | **385 passed**, 38 files (was 384; +1 `maxTotal` test) |
| `npx tsc --noEmit` and `npx tsc --noEmit -p tests` | both clean |
| `python3 tools/handrit_check.py --strict handrit/kafli-*.md` | all ten OK (05 89.5 s, 07 90.3 s, 09 91.9 s) |
| Handrit, Skotlisti and Raddtexti in step | all ten OK (05: 30 shots, 07: 34, 09: 31) |
| `bash tests/test_regress.sh` (render env) | PASS |
| `bash tests/test_render_frozen.sh` (render env) | PASS |
| `tools/regress.sh` (real references) | 11/11 byte-identical |

## Concerns

1. **07 lacks „spyr Sóley“ and „segir Kári“.**
   - With either of them, today's reading runs over 3000: 3077 with both, and 3085 with „spyr Sóley“ alone.
   - Only „Þannig að“ is back. The lines still read naturally without the two attributions, as in Task 0.2.
   - 07 has one take left (5 of 5) if the controller wants another attempt.
2. **Credits don't add up.** The counter read 14,892 before my first call; the brief says 6,331. That leaves 8,561 credits unaccounted for. This task spent 2,330.
3. **Listen to these by ear:**
   - 07 „svifþörungar“ at 38.4 s;
   - 09 „hurðar-karminn“ at 6.4 s, which every take gets "wrong";
   - 09 „byrjaðirðu“ at 17.9 s;
   - the three 05 words.
4. **09 is back to 31 shots,** as it had before Task 0.2 (`6b35ec6`). The trimmed 0.2 version had 29. Rows 6 (KOKHRAUSTUR) and 19 („eins og pabbi Kára!“) are back. The 09 world and timeline tasks need to plan for 31, not 29.
5. **`test_render_frozen.sh` failed once, mid-task, at step 4.**
   - The failure was "browser processes left behind". The chrome processes it counted were the reviewer's (cwd `scratchpad/rv22c/natturufraedi`), rendering at the same moment. The check just before it, `pgrep -- $out`, passed.
   - Re-run with no other renders going, it passes. The step-4 check counts any chrome on the machine, so it can fail while a reviewer renders.
6. **Two controller-owned files still say ≤ 2700:**
   - `.claude/skills/natturufraedi-kafli/rodd.md:30`;
   - `.claude/skills/natturufraedi-kafli/timalina.md:17`.

   I left them alone (`.claude/` is off-limits). `natturufraedi/STADA.md` and the plan in `docs/` were not touched either.
