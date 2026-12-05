### Task 3.2: Kafli 03 timeline (Recipe T)
- 31 shots and 13 boards: Earth and sun, heat arrows, the gas-duvet layer, the ppm counter, the thermometer.
- **Pause:** after "sæng?".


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

- **Gate (c2) is passed for Kafli 03 (Ruling 27).** `src/kaflar/kafli03/words.json` and `hljod/kafli03/voice.wav` (take 2) are final. Do not re-voice.
  - The pause is spliced after `sæng?` (word i = 173, the second normalised "sæng", so `sæng#1`, +0.42 s). It is the prediction beat; the `HVAÐ HELDURÐU?` caption holds through it, and the reveal lands on word 174.
  - The last word ends at 86.849 s, so TOTAL ≈ 2623 frames (floor(86.849·30 + 0.5) + 18). That is within 1800–2700.
- **FIRST steps, before any per-shot look work (Ruling 23).** `task-3.1-review-3.md` (row s_150 and its list at the end) describes them:
  1. **The row 29 trickle flows.** Scroll its map along v at about 0.3–0.5 m/s, per draw, in the trickle mesh's `onBeforeRender`. The texture is page-wide: give Kafli 03 its own texture (or texture clone) and its own chapter-keyed material, used only by hooked meshes, so no other mesh or chapter sees the offset (per-draw safety below).
  2. **The trickle reads continuous.** In `paint.ts` `trickleTex`, use long, overlapping, rounded strokes with only occasional short breaks (no tapered ellipses: they read as beads). Width 0.08–0.18 m, with a faint foam head under the lip.
  3. **Fade noise beyond the cap margin, and k = 1** in the island test.
  4. **The air shadow-bias comment** in `world.ts`: it says "acne", but the finding was relief. Fix the comment.
  - Commit these as their own commit ("Kafli 03: heimur — síðustu lagfæringar") before the timeline commit.
- **Lessons from Kafli 02's timeline review (`task-2.2-review-1.md`). Read it before you start: it is the closest model of what the reviewer will check.**
  - **Shared caption algorithm.** Kafli 02's look round is moving the pilot's caption algorithm (the field fold, the pause hold and the reveal split) into `src/shared/timeline.ts`. If that commit (named "Kafli 02: textareglur kaflans færðar í shared/timeline.ts, hrein tilfærsla") is in your tree, call it. If not, stop and tell the controller before you copy anything from `kafli01/cues.ts` or `kafli02/cues.ts`. Never copy it.
  - **Counters roll like an odometer.** The ppm counter and the thermometer must never show half-scrolled digits mid-count. Time each count so it completes on its word.
  - **Every "Á skjá" item in the Skotlisti is drawn,** or the deviation is logged in your report with a reason. Kafli 02 lost points for missing arrows.
  - **Shared `Burst`** is getting optional `dur`/`cy` props. Use them if they are in the tree. Keep any Burst off a slam's text.
  - **Measure grass and dark rock on renders.** Saturation ≤ 0.45, and not lime. Too grey turns shaded grass cyan. Kafli 03's Ok crown stays grey (Ruling 22, real scree).
- **The world has changed since 3.1.** Build on the tree as it is:
  - `herbergi` is in `src/shared/sets/herbergi.ts` (Sóley's room), and Kafli 04/06/07 have since touched shared sets and kit (additive, regress-proved).
  - **Per-draw safety.** three r170 sorts opaque draws by `material.id` and uploads uniforms only when the material changes. Every mesh that shares a hooked material must itself be hooked: chapter-keyed materials, never `.clone()` a twoTone material, and never write page-wide cached materials outside a draw. Add `expectPerDrawSafe` (`tests/helpers/perDraw.ts`) on the posed Kafli 03 World for EVERY real shot. Crossfade layers render two Worlds: see `tests/kafli05.crossfade.test.ts` and `kafli06.crossfade.test.ts`.
- **Per-shot cameras and the look bar (Ruling 15).** Every real shot gets its own camera (fov, position, sky share, DOF focus). Use the per-still framing notes in `task-3.1-review-3.md`, `task-3.1-review-2.md` and `task-3.1-review-1.md` (the latest wins), and the plan's "Daylight look rules":
  - the subject is at least 25–30 % of the frame height;
  - haze is the horizon colour, never white, ≤ 10 %;
  - the outdoor key is at az ±(100–130), el 22–32;
  - DOF, not fog;
  - flat aerials take a low key.
  - The reviewer scores every shot /10 against the pilot, and the bar is ≥ 7, in at most 3 look rounds, so aim to pass in round 1. Score your own stills honestly against the pilot's (`tests/fixtures/regress/Kafli01/*.jpg`, `GeysirShort/*.jpg`), the delivered `natturufraedi/final/kafli-01.mp4`, and Kafli 02's finished timeline stills (`out/k2t/`). Fix what you would mark below 7 before you hand back.
- **Pilot pattern to follow.**
  - Timeline, cues, Overlays and boards: `src/kaflar/kafli01/{story.ts, cues.ts, Overlays.tsx, boards*.tsx}`, and Kafli 02's finished N.2 in `src/kaflar/kafli02/`.
  - The shared pieces: `src/shared/{camera.ts, timeline.ts, timing.ts, film.tsx, overlays/*}` and `tests/helpers/chapter.ts`.
  - Board glyphs (→ ≈ ² ° ₂ ×) are in the font subsets. Check that every board string renders in GlyphTest, or add it. "CO₂" and "ppm" need checking.
  - Every board follows `kafli01/boards.tsx`: navy BOARD_BG, Tag/Arrow/PenPic, pop, caption top 1610. One file per board family, ≤ 400 lines.
- **The Skotlisti** in `handrit/kafli-03.md` ("Á skjá", "Persóna – tilfinning", "Yfirlag") is the shot list. The script text is final. Logged deviations: Sóley `curious` instead of `whistle` in some rows (Rulings 17 and 22).
- **Housekeeping (Ruling 32), its own small commit:** `tests/test_render_frozen.sh` step 4 ("browser processes left behind") counts every chrome on the machine, so it fails whenever a reviewer renders at the same time. Make it count only the processes the render itself started (its process group or recorded PIDs). Test RED first by starting an unrelated chrome-named sleeper during the check.
- **Housekeeping (0.2b review minors), same small commit:** M2–M6 in `task-0.2b-review-1.md` (the strict check's chapter source, leftover cap constants, the README's stale pause value, the guard and browser build). Skip any the review marks optional if it would touch voice outputs.
- **Output.**
  - `out/kafli03/shots.json` via `npx tsx tools/export_shots.ts Kafli03`.
  - Mid-shot stills of every shot at scale 0.5 into `out/k3t/`, plus a sheet.
  - `python3 tools/still_check.py out/k3t/*.jpg` exits 0.
  - `tools/regress.sh` is 11/11 byte-identical on your final commit, run when nothing else renders, with its outputs kept. If a ref differs, re-run it alone before you believe it.
  - If you touch anything under `src/shared/`, `cmp` a few Kafli 02 and 04–07 stills against a clean export.
- **Concurrency.** You are the only implementer running. A read-only reviewer may be working from an export, and it won't touch the tree. `git add` your own paths only. Commit and push only to `claude/amazing-gauss-pxcxzh`. Leave `.claude/`, `docs/` and `natturufraedi/STADA.md` alone. Write no model names in any file or commit.
- **Report.** Write it to `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-3.2-report.md`, including a per-shot self-score table (shot | rows | still | self /10 | what would lift it) and every Skotlisti deviation.
