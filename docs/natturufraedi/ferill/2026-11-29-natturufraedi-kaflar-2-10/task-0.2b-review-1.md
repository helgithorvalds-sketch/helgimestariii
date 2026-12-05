# Task 0.2b review 1: narration for 05, 07 and 09 under ~100 s, and the Ruling 30 render-env guard

Reviewer: fresh and read-only. I worked on an export of `742c6c6` (`scratchpad/rv02b`), read git-ignored audio from the
live tree without changing it, and made no paid call. I did not run `tools/regress.sh` against the real references,
and I did no render. Commits reviewed: `9e5ab1a`, `f01d300`, `aecb82e`, `ffa2957` and `742c6c6`; `09dec15` (docs) was
ignored.

## Verdict

**Approved.** There are no Critical or Important issues, only the Minor ones below.

- **The per-chapter cap is not a global loosening.** `maxTotal` stays 2700. Every consumer reads the chapter's cap,
  and a chapter outside the override still fails at 2701.
- **All three picks reproduce byte for byte** from the committed takes. TOTAL matches `words.json`, STT is 99 % or
  better, each has exactly one pause at the right word, the silence there is 1.00 s by the pipeline's gauge, and
  nothing clips.
- **The guard refuses before anything is made, and lets a correct run through.** I checked it with `node` and `git`
  replaced by stubs, so nothing could render. Against the `55cb6e2` scripts the same check fails, so the test was RED
  before the fix.
- **The restored Icelandic is natural and correct, and the three sections match word for word.**

## What I verified, and how

| Check | Result |
|---|---|
| `pipeline.json` | `"maxTotal": 2700, "maxTotalBy": {"05": 3000, "07": 3000, "09": 3000}`. Only these three are in it, and `test_the_constants_come_from_pipeline_json` pins that set. |
| Consumers (grep `2700\|3000\|maxTotal\|MAX_TOTAL\|MAX_SECONDS` over `tools/ src/ scripts/ audio/ tests/`) | `voice.pick` uses `max_total(chapter_of(folder))` (voice.py:269). `voice.take` goes through `write_narration(strict)` to `check()`, which uses `max_seconds(chapter(title))` (handrit_check.py:202, :225). The TS helper is `maxTotal(nn)` (tests/helpers/chapter.ts:13), used by the kafli01 and kafli02 story tests. `test_align_to_words` uses `max_total("01")`, and `test_chapter_lengths` uses `voice.max_total(nn)`. Nothing in `src/`, `audio/`, `scripts/`, `music.py`, `export_shots.ts` or `render_chunks.sh` holds a cap. No hard-coded 2700 is left. |
| Another chapter at 2701 | `test_pick_holds_each_chapter_to_its_own_total_cap`: 02 and 10 at 2701 are refused, 02 at 2700 passes, and 05, 07 and 09 pass at 3000 and are refused at 3001, with nothing written. In `--strict`, 93.1 s is refused for every chapter except the three, and those three stop at 100.3 s. |
| RED first (cap) | I ran the new pytest files against `55cb6e2`'s `voice.py`, `handrit_check.py` and `pipeline.json`: 30 failed (all the 05/07/09 cases, the constants, strict and lengths). The non-override 2701 cases passed, as the report says. |
| Suites (export) | pytest 166 passed, plus 1 that fails only because the export is not a git repo (`test_take_responses_are_not_committed`; I confirmed with `git check-ignore` in the live tree that the pattern matches). vitest 385 passed in 38 files. `tsc --noEmit` and `tsc --noEmit -p tests` are both clean. `handrit_check.py --strict` passes all ten: 05 89.5 s, 07 90.3 s, 09 91.9 s. |
| Re-pick into a temp dir | 05 (take 1, `sjái#0` 0.44), 07 (take 4, `sig#0` 0.41) and 09 (take 4, `spil#1` 0.49): `voice.wav`, `voice.mp3` and `words.json` are byte-identical, and `pick.json` is equal apart from its `words` path. |
| TOTAL | Recomputed from `words.json` as floor(end·30 + 0.5) + 18: **2958 / 2947 / 2778**. Each `words.json` equals its script word for word, is monotone, and has 218 / 220 / 224 words. |
| Pause silence (my own measure on voice.wav, 10 ms RMS frames) | At −40 dBFS (the pipeline's gauge): 05, 07 and 09 are all **1.00 s**. At −45 dBFS: 05 0.95, **07 0.88**, 09 0.99. With ffmpeg `silencedetect` at −40 dB peak: 05 0.95, **07 0.86**, 09 0.95. In each file the pause is the longest internal silence; the next longest are 0.77, 0.63 and 0.69 s. For comparison, the approved 08 measures 0.87 / 0.86 by the strict gauges, and the pilot measures 1.01 / 1.00. |
| Exactly one pause | Each `pick.json` has one `pause_after` and one splice, after the "Hvað heldurðu …?" question. |
| STT (`stt_check.py --from`, no API call) | 05 216/218 (99.08 %), 07 219/220 (99.55 %), 09 222/224 (99.11 %). |
| Clipping | voice.wav peaks are −0.94 / −0.59 / −0.93 dBFS, with 0 samples at full scale. Decoded voice.mp3 peaks are −1.20 / −0.89 / −1.21 dB, with flat factor 0. Each file ends in silence (the last 100 ms is under −75 dBFS). |
| Sections in step | I parsed it myself, allowing for nested quotes. Handrit equals Raddtexti equals the Skotlisti quotes, word for word: 05 with 30 rows, 07 with 34 and 09 with 31. |
| 05 needed no restore | `git log -p handrit/kafli-05.md`: `9fee366` did not touch 05, and `ff1ba5a` was clarity, not length. Take 1's request text equals today's Raddtexti, which `test_chapter_lengths` asserts. |
| Guard (`regress.sh`, step 0 of `test_regress.sh`) | `node` was a stub that exits 1. The new script exits 2 and names `REMOTION_BROWSER` when the variable is unset, empty, missing, not executable or a directory, `--bless` included; it makes no `REGRESS_OUT` or `REGRESS_REFS` and never calls `node`. With the real browser path it passes through to the (stubbed) render. The `55cb6e2` script made the out dir and went on to render in all 7 cases. |
| Guard (`render_frozen.sh`) | `node` and `git` were stubs. The new script exits 2 when the browser is unset, missing, not executable or a directory, before making `<outdir>` or calling git. With a valid browser it goes on to git, so it behaves as before. The `55cb6e2` script made `<outdir>` and went on in every case. |
| Hygiene | Only `natturufraedi/` paths in the brief's scope were touched: README, pipeline.json, tools, tests, `handrit/kafli-07.md` and `kafli-09.md`, `hljod/kafli05`, `07` and `09`, and `src/kaflar/kafli05`, `07` and `09/words.json`. Nothing under `.claude/`, `docs/` or `STADA.md`. No `out/` and no `*.response.json`. `voice.wav` is tracked for every chapter by convention, at about 9 MB. All five commit messages are in Icelandic. No model names appear in files or commit bodies; the only such text is the session's standard attribution trailer, which every commit on the branch carries. |

## Strengths

- **A narrow, well-pinned change.**
  - One function per language, `max_total` / `maxTotal`, reads `maxTotalBy` with a fallback to `maxTotal`.
  - A test pins the override set, so widening it silently would fail.
  - `voice.py` keeps refusing before it writes anything, and its message now names the folder and the cap in
    seconds.
- **Thorough tests.** They cover both boundaries (3000/3001, and 2700/2701 outside the override), every chapter in
  `--strict`, and a title that names no chapter (`max_total(None)`). The silence assertion now has its own test, and
  `HELD` and the xfail are gone.
- **Honest audio work.**
  - The inserts are 1.0 − natural silence.
  - Every pick is deterministic from a committed take.
  - The 07 attempts (takes 2–4) are all committed, with their align files, so the record is complete.
- **09 is restored to the pre-0.2 text.** A diff against `6b35ec6` shows only M3, row 7's Persóna and the
  `hurðar-karminn` respelling, so no new wording crept in.
- **The guard runs before any side effect.** That covers `mkdir`, worktree, lock and render, and the `--bless` path.
  The error message tells the user what to set.

## Issues

### Critical
None.

### Important
None.

### Minor

**M1. The report's reason for leaving "spyr Sóley" out does not hold.** `task-0.2b-report.md:47` says „spyr Sóley“
alone already overshoots, and Ruling 32's "each pushes > 3000 at today's pace" leans on it. The takes' pace
(seconds of speech per 100 characters of text) says otherwise:

| Take | Text | Seconds per 100 characters |
|---|---|---|
| 1 | trimmed | 7.95 |
| 2 | both tags and „Þannig að“ | 8.09 |
| 3 | „spyr Sóley“ and „Þannig að“ | 8.17 |
| 4 | „Þannig að“ only (picked) | 7.87 |

- Take 3 overshot mainly because it was read 3.8 % slower than take 4, not because of its two extra words: take 4
  has two more words than take 1 and still ends 7 frames earlier.
- At the paces seen in takes 1 and 4, take 3's text would come to about 2972–3000 frames; at take 2's pace, about
  3050. So a 5th take with „spyr Sóley“ only has roughly even odds of fitting.
- „segir Kári“ is redundant in the audio, because „Nei, Kári“ follows within 0.4 s. „spyr Sóley“ is the only tag
  that matters by ear.
- **Fix:** correct the report line and the ledger note. Ruling 32 still stands on its own grounds, the visual
  attribution. If audio-alone attribution is ever wanted, spend 07's 5th take on „spyr Sóley“ only.

**M2. `--strict` takes the chapter from the title line, while `pick` takes it from the folder name.**
- Where: `tools/handrit_check.py:202` and `:225` (`chapter(text)`), against `tools/voice.py:269` (`chapter_of(folder)`).
- A script whose title names another chapter, for example after a copy-paste, gets that chapter's cap in `--strict`,
  so a paid take could go ahead against the wrong cap. `pick` still enforces the folder's cap, so nothing over the
  cap can reach `words.json`.
- **Fix:** have `check()` report an error when the title's NN differs from the file's `kafli-NN.md`. That is one
  line and one test.

**M3. Leftover globals used only by tests.** `tools/voice.py:55` (`MAX_TOTAL`) and `tools/handrit_check.py:37`
(`MAX_SECONDS`) are now used only in `tests/test_voice.py:119-120` and `tests/test_handrit_check.py:160`. A later
tool could reach for the global instead of the chapter's cap. **Fix:** drop them along with those asserts, or rename
them `DEFAULT_MAX_TOTAL` / `DEFAULT_MAX_SECONDS`.

**M4. The README's pick example still inserts 1.0.** `natturufraedi/README.md:58` shows
`--pause-after "<word>#<nth>" 1.0`, but since Ruling 12 the insert is 1.0 − the natural silence, as `rodd.md` says.
This line predates the task, but the task edited the README. **Fix:**
`--pause-after "<word>#<nth>" <1.0 − natural silence>`, with a pointer to the `silence X s -> Y s` line that pick
prints.

**M5. The guard does not check which browser it is.**
- Where: `tools/regress.sh:31-36` and `tools/render_frozen.sh:36-41`.
- The guard proves the browser exists and is executable, as Ruling 30 asks. It does not prove it is the pinned
  Chromium 1243, so any other executable path passes.
- `test_render_frozen.sh:56-58` covers missing, not executable and unset, but not empty or a directory. Those take
  the same code path, and `test_regress.sh` covers them.
- **Fix (optional):** also refuse when the browser's `--version` lacks the build that the README's Toolchain names.

**M6. Row 13 of the 07 Skotlisti does not say how Sóley's line is shown as hers.**
- Where: `handrit/kafli-07.md:108` (row 13).
- With the speaker tags gone, Ruling 32 puts the attribution on 7.2. Row 13 has Sóley alone in frame, but she
  "hvíslar" (whispers) while the narrator reads the line at full voice.
- **Fix:** carry this in 7.2's brief, as Ruling 32 says, or add „(Sóley segir línuna; munnurinn hreyfist)“ to
  row 13. Row 22 is clear already: Kári holds his nose, and „Nei, Kári“ follows.

**Note for the controller, not the implementer.** `tpl/recipeT.md:17` and the plan's Recipe T at line 164 still
write `1800 ≤ TOTAL ≤ 2700`. When the 5.2, 7.2 and 9.2 briefs are written from the template, they need
`maxTotal("NN")`, which is 3000 for those three.

### The 07 pause by a stricter gauge
This is for information; no fix is needed.
- By the pipeline's gauge (−40 dBFS RMS), which Rulings 12 and 29 define and the test asserts, 07's pause is 1.00 s.
- About the first 0.12 s of it is the tail of „sig?“ fading between −45 and −40 dBFS. The fully silent part is
  0.86–0.88 s, the same as the approved 08. In 05 and 09 it is 0.94–0.99 s.
- It is on the by-ear list.

## Icelandic notes

Every line the task changed is natural spoken Icelandic, uses "þú" where it addresses the viewer, writes numbers as
words, has no abbreviations, and has gender and case right. `--strict` passes, so it has no digits and no listed
abbreviations.

**07: „Þar bíða kettir og bílar. Þannig að Sóley og amma setja pysjuna varlega í pappakassa.“**
- Sentence-initial „Þannig að“ is the spec's spoken connector, and the causal link is right: the danger is why they
  box the chick.
- The plural `setja` agrees with the compound subject, `pysjuna` is accusative definite, and `í pappakassa` is
  accusative of motion.
- The voice reads it as a new sentence, with 0.51 s of silence after „bílar.“; the STT writes it as „bílar, þannig
  að“.
- The gist, "So Sóley and Grandma…", matches. „Dýrasvif, agnarlítil krabbadýr, étur þörungana“ still glosses
  dýrasvif (M8).

**09: „Þannig að hann er kokhraustur.“**
- Natural, and `kokhraustur` (masculine nominative) is exactly the right word for the boast that follows. The quote
  after it, „Ég verð alveg eins og pabbi. Tveir metrar!“, now has its speaker named by the sentence before it.
- The word may be a little literary for 12-year-olds. Row 6's picture (Kári „réttir úr sér og þenur út brjóstið“,
  both idiomatic) and the quote gloss it.

**09: „Bíddu... af hverju byrjaðirðu að stækka einmitt núna?“ spyr Sóley.**
- `byrjaðirðu` (byrjaðir + þú) is correct, and „einmitt núna“ is a natural emphasis.

**09: „Ef þú rekur upp erfðaefnið í einni frumu, er það næstum tveir metrar, eins og pabbi Kára!“**
- „Rekja upp“ is the right verb, and „er það næstum tveir metrar“ is the everyday measure construction ("hann er
  tveir metrar"). `Kára` is genitive.
- **Is the comparison honest?** Yes.
  - The unwound DNA of one cell is about 1.83 m (Genome.gov's "6 feet").
  - Kári's dad is fictional and "tveir metrar" (Persónur, and Kári's own boast).
  - „næstum“ covers the 17 cm, and row 19 draws exactly that: the strand nearly reaches the PABBI mark.
- A literal listener could read "almost two metres, like Kári's dad" as the dad being almost two metres too. That is
  harmless, since both are round figures, and it does not overstate the science.

**09: „Mamma Kára gaf honum helminginn af spilunum sínum og pabbi hans helminginn af sínum.“**
- `hans` (Kári, not the subject) and `sínum` (reflexive to the elided subject, pabbi) are both right. M6 is closed.

**09: „…frá báðum foreldrum, og líka af mat.“**
- Correct (`af` + dative), and natural.

**09, M3, the facts line: „Samanburðurinn „eins og pabbi Kára“ notar kunnuglega hæð: … svo upprakið erfðaefnið (um 1,83 m) nær næstum upp í hæð hans“**
- Grammatical (`upprakið` is the neuter participle), accurate, and consistent with Persónur. Digits are allowed in
  the facts section.

**09, Skotlisti rows 18 and 19.**
- Row 18 ends „…tveir metrar,“ and row 19 is „eins og pabbi Kára!“, a clean split.
- `PABBA-strikið` (accusative after `upp í`) is right, the caption's yellow PABBI is the spoken word, and
  `Pabbi – hlær (`laugh`)` fits.

**05.** No text changed.

**07's missing speaker tags (item 4).**
- **Kári's line is not ambiguous by ear.** „„Hann rotnar bara og hverfur. Oj!““ is answered within 0.4 s by „Nei,
  Kári, hann hverfur ekki!“, which names the speaker.
- **Sóley's „Bíddu... af hverju?“ is mildly ambiguous by ear.**
  - The narrator's voice asks it without a tag, so it can be heard as the narrator's own aside.
  - The meaning holds either way, because it is the chapter's question beat and leads into „Málið er nefnilega…“.
- **The Skotlisti makes both speakers clear.**
  - Row 13 puts Sóley alone in frame, with `Sóley – forvitin` and the „AF HVERJU?“ caption on a coloured field. That
    is the same treatment 09 row 8 gives Sóley's question.
  - Row 22 cuts to Kári holding his nose, with `Kári – ojbara` and OJ!.
  - Row 23's inset of Sóley (`glettin`) during the narrator's „Nei, Kári“ may read as Sóley teasing him. That is
    harmless.
  - See M6 for the whisper mismatch in row 13.

## By-ear list to send the user

Times are in each chapter's `voice.mp3`.

| Kafli | Time | What to listen for | Source |
|---|---|---|---|
| 05 | 15.1 s | „ái!“, which the STT heard as „á“ | implementer |
| 05 | 49.5 s | „stöðurafmagn“, which the STT heard as „stöðuarafmagn“. An extra vowel would be a mispronunciation. | implementer |
| 05 | 90.0 s | „Og á kvöldin…“: the „Og“ is low confidence (−0.72) | implementer |
| 07 | 38.4 s | „svifþörungar“, which the STT heard as „sviðþörungar“ (take 1 was heard right) | implementer |
| 09 | 6.4 s | „hurðar-karminn“, which the STT heard as „hurðarkarmann“ in every take; „karmann“ would be a wrong form | implementer |
| 09 | 17.9 s | „byrjaðirðu“, which the STT heard as „byrja þeir“ | implementer |
| 07 | 80.1–81.1 s | The pause after „…gefur sig?“. Fully silent for 0.86 s, as in 08. Does it land as a deliberate beat? | added |
| 07 | 31.2 s and 56.1 s | „Bíddu... af hverju?“ and „Hann rotnar bara og hverfur. Oj!“ (Oj! −0.17). Both are now untagged. Do they sound like quoted kid lines, not the narrator's aside? | added |
| 07 | 21.0 s | The restored „Þannig að Sóley og amma…“ | added |
| 09 | 11.7–15.6 s | The restored „Þannig að hann er kokhraustur.“, then Kári's „Ég verð alveg eins og pabbi…“ („Ég“ is −0.20). Is the switch into the quote audible? | added |
| 09 | 54.7 s | The restored „…tveir metrar, eins og pabbi Kára!“ | added |
| 05 | 73.6 s | „bægir“ (−0.19) | added |
