### Task 4.2: Kafli 04 timeline (Recipe T)
- 32 shots and 11 boards: the energy chain stöðuorka → hreyfiorka → raforka → varmi.
- **Pause:** after "bremsurnar?".

## Recipe T (from the plan's "## Chapter recipe"), which this task follows
### Recipe T: timeline, cues, overlays, boards (task N.2; needs gate (c2) for chapter N)

**Files:**
- Modify `src/kaflar/kafliNN/story.ts` (the real timeline, `build(words)`).
- Create `cues.ts`, `Overlays.tsx`, and `boards/*.tsx` (one file per board family, each ≤ 400 lines).
- Test: `tests/kafliNN.story.test.ts`.
- Output: `out/kafliNN/shots.json` via `npx tsx tools/export_shots.ts KafliNN`.

**Interfaces:**
- Consumes `src/kaflar/kafliNN/words.json` (Task 0.2) and the pilot's `timing.ts`.
- Produces `SHOTS`, `TOTAL`, `XFADE`, `FLASHES` and `CUES` (the pilot's `Cue` type), plus `shots.json` for N.3 and
  N.4.

- [ ] **Step 1: Write the failing tests.** These are pilot Task 7's tests with chapter N's values, using
  `tests/helpers/chapter.ts` (`shiftedFixture`, `anchorsMatchSnapshot`, `captionsFit`):
  - contiguity and `1800 ≤ TOTAL ≤` the chapter cap from `pipeline.json` (`maxTotal` 2700, or `maxTotalBy` for 05, 07, 09);
  - cue `0 ≤ lead ≤ 3`;
  - scenes within the set;
  - board caption top 1610;
  - the shifted fixture: +1.0 s moves every word-anchored boundary and cue by exactly +30 frames.
  Plus:
  - **Pause:** the `HVAÐ HELDURÐU?` caption holds through the spliced pause, and the reveal lands on the first word
    after it.
  - **Caption fit:** for every caption chunk and slam text, `captionSize(t) * 0.62 * t.length ≤ 1000`, or the slam's
    own size rule fits 1000 px.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Use `shared/camera.ts`, `shared/timeline.ts` and `shared/overlays/board.tsx`. The board style follows
    `kafli01/boards.tsx`.
  - Every boundary comes from `wordAt`/`frameOf`.
  - Commit the anchor snapshot.
- [ ] **Step 4: Run the tests and the typecheck.** Expected: PASS.
- [ ] **Step 5: Render the stills and run the regression check.**
  - Render a mid-shot still of every shot at scale 0.5 into `out/kNNt/`, then make a sheet. Run `still_check.py`.
    Expected: exit 0.
  - Fix any caption or slam covering a face or a board label.
  - Run `tools/regress.sh`. Expected: identical.
- [ ] **Step 6: Export the shots, then commit and push** ("Kafli NN: tímalína, yfirlag og skýringarspjöld").
  The task reviewer scores every shot /10. The bar is ≥ 7.




## Controller additions (ledger), part of this task

- **Gate (c2) is passed for Kafli 04 (Ruling 27).** `src/kaflar/kafli04/words.json` and `hljod/kafli04/voice.wav` (take 4) are final. Do not re-voice.
  - The pause is spliced after `bremsurnar?` (word i = 127, `bremsurnar#0`). The `HVAÐ HELDURÐU?` caption holds through it, and the reveal lands on word 128.
  - The last word ends at 87.103 s, so TOTAL ≈ 2631 frames (floor(87.103·30 + 0.5) + 18). That is within 1800–2700.
- **FIRST steps, before any per-shot look work** (`task-4.1-review-2.md` "Items that can open 4.2"). Commit them as their own commit ("Kafli 04: heimur — síðustu lagfæringar") before the timeline commit:
  1. **O1 (must):** flip Kári's sniff sign at `kafli04/cast.ts:87` (`tilt = fac * 9`, `headTilt = fac * 12`), so he leans into the stream.
  2. **O2 (optional):** if row 8's lower framing still doesn't close the smoke pall, widen `fxSmokeCol`'s upper billows (W ≈ 0.5 H) and raise the smog sheets' opacity to about 0.7 × smoke.
  3. **O3 (optional):** the lake's albedo one step darker (≈ `#3a6f94`); measure it on a render.
  4. **O4:** in row 20's framing, the thermometer card sits clear of the front wheel.
  5. The nits: `virkjun.ts:19-22` `rippleTex` between imports; the `kafli04.cast.test.ts` id off-by-one.
- **Staging rules from the world review:**
  - **M9:** in rooms with the window in frame, set a per-shot `sunAz` from the window's side.
  - **M10:** never crossfade a smoke-dimmed shot (row 8) into an undimmed one.
  - Frame the bike staging properly; check the bay shore's saw-tooth edge at distance in its final framing (DOF may hide it).
- **Lessons from Kafli 02's timeline review (`task-2.2-review-1.md`). Read it before you start: it is the closest model of what the reviewer will check.**
  - **Shared caption algorithm.** Kafli 02's look round moved the pilot's caption algorithm (the field fold, the pause hold and the reveal split) into `src/shared/timeline.ts` (commit "Kafli 02: textareglur kaflans færðar í shared/timeline.ts, hrein tilfærsla"). Call it. If it is not in your tree, stop and tell the controller before you copy anything from another chapter's `cues.ts`. Never copy it.
  - **Counters roll like an odometer.** No digit may sit half-scrolled mid-count. Time each count so it completes on its word.
  - **Every "Á skjá" item in the Skotlisti is drawn,** or the deviation is logged in your report with a reason.
  - **Shared `Burst`** has optional `dur`/`cy` props. Keep any Burst off a slam's text.
  - **Measure grass and dark rock on renders.** Saturation ≤ 0.45, and not lime. Too grey turns shaded grass cyan. Cool darks render violet-navy under the daylight shade: measure them.
- **Per-draw safety.** three r170 sorts opaque draws by `material.id` and uploads uniforms only when the material changes. Every mesh that shares a hooked material must itself be hooked: chapter-keyed materials, never `.clone()` a twoTone material, and never write page-wide cached materials outside a draw. Run `expectPerDrawSafe` (`tests/helpers/perDraw.ts`) on the posed Kafli 04 World for EVERY real shot. Crossfade layers render two Worlds: see `tests/kafli05.crossfade.test.ts` and `kafli06.crossfade.test.ts`.
- **Per-shot cameras and the look bar (Ruling 15).** Every real shot gets its own camera (fov, position, sky share, DOF focus). Use the per-still framing notes in `task-4.1-review-2.md` §3 and `task-4.1-review-1.md` (the latest wins), and the plan's "Daylight look rules":
  - the subject is at least 25–30 % of the frame height;
  - haze is the horizon colour, never white, ≤ 10 %;
  - the outdoor key is at az ±(100–130), el 22–32;
  - DOF, not fog;
  - flat aerials take a low key.
  - The reviewer scores every shot /10 against the pilot, and the bar is ≥ 7, in at most 3 look rounds, so aim to pass in round 1. Score your own stills honestly against the pilot's (`tests/fixtures/regress/Kafli01/*.jpg`, `GeysirShort/*.jpg`), the delivered `natturufraedi/final/kafli-01.mp4`, and Kafli 02's timeline stills (`out/k2t/`). Fix what you would mark below 7 before you hand back.
- **Pilot pattern to follow.**
  - Timeline, cues, Overlays and boards: `src/kaflar/kafli01/{story.ts, cues.ts, Overlays.tsx, boards*.tsx}`, Kafli 02's N.2 in `src/kaflar/kafli02/`, and any later finished N.2.
  - The shared pieces: `src/shared/{camera.ts, timeline.ts, timing.ts, film.tsx, overlays/*}` and `tests/helpers/chapter.ts`.
  - Board glyphs (→ ≈ ² ° ₂ ×) are in the font subsets. Check that every board string renders in GlyphTest, or add it.
  - Every board follows `kafli01/boards.tsx`: navy BOARD_BG, Tag/Arrow/PenPic, pop, caption top 1610. One file per board family, ≤ 400 lines.
- **The Skotlisti** in `handrit/kafli-04.md` ("Á skjá", "Persóna – tilfinning", "Yfirlag") is the shot list. The script text is final.
- **Output.**
  - `out/kafli04/shots.json` via `npx tsx tools/export_shots.ts Kafli04`.
  - Mid-shot stills of every shot at scale 0.5 into `out/k4t/`, plus a sheet.
  - `python3 tools/still_check.py out/k4t/*.jpg` exits 0.
  - `tools/regress.sh` is byte-identical for every ref in `tools/regress.txt` (14 today: GeysirShort, Kafli01 and Kafli02) on your final commit, run when nothing else renders (`pgrep -f 'render_chunks|remotion'` is empty; the controller's frozen chapter renders run in the background, so wait for one to finish), with its outputs kept. If a ref differs, re-run it alone before you believe it.
  - If you touch anything under `src/shared/`, `cmp` a few stills of other chapters against a clean export.
- **Housekeeping, its own small commit ("Tiltekt: vafraprófun í render_chunks og bridge-stills"):** `tools/render_chunks.sh` and `scripts/bridge-stills.mjs` refuse to run (exit 2, the same message) when `REMOTION_BROWSER` is unset, not an executable file, or not the README Toolchain's build, exactly as `tools/render_frozen.sh:37-48` and `tools/regress.sh` do (Ruling 30). Move the check into one shared helper if that is cleaner, and add a test for the refusal.
- **Concurrency.** You are the only implementer running. A read-only reviewer may be working from an export, and it won't touch the tree. A sound task (another chapter's music and mix, Ruling 33) may run at the same time on disjoint paths (`audio/`, `hljod/`, `public/audio/`, its `tests/test_mix_kafliNN.py`); never touch those, and never `git add -A`. A frozen render of another chapter may be running in the background from its own worktree. `git add` your own paths only. Commit and push only to `claude/amazing-gauss-pxcxzh`. Leave `.claude/`, `docs/` and `natturufraedi/STADA.md` alone. Write no model names in any file or commit.
- **Report.** Write it to `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-4.2-report.md`, including a per-shot self-score table (shot | rows | still | self /10 | what would lift it) and every Skotlisti deviation.
