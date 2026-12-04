### Task 2.2: Kafli 02 timeline (Recipe T)
- 29 shots and 8 boards: 50,000 tonnes/s, 20 pools, the river cross-section, 2× speed, 64× heavier, ROF, SET, and
  the drift analogy.
- **Pause:** after "sér?", in "Hvað heldurðu að gerist þegar flóðið hægir á sér?".


---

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
  - contiguity and `1800 ≤ TOTAL ≤ 2700`;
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

- **Gate (c2) is passed for Kafli 02 (Ruling 27).** The user asked to go on to the animations, so `src/kaflar/kafli02/words.json` and `hljod/kafli02/voice.wav`, as recorded and picked in Task 0.2, are final. Do not re-voice.
  - The pause is already spliced into voice.wav after `sér?`, which is word i = 140; it is the only "sér?" in words.json.
  - The last word ends at 85.039 s, so TOTAL ≈ 2569 frames (floor(85.039·30 + 0.5) + 18). That is within 1800–2700.
- **FIRST steps, before any per-shot look work (Ruling 17).** Fix the four world must-fixes carried from Task 2.1. They are described in `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-2.1-review-3.md` (§2, the s_110/s_130/s_170 sections, and the list at its end):
  1. `src/kaflar/kafli02/cutaways.ts:185`: a comment swallowed `lake.visible = m > 0.02;`. Restore it.
  2. **`berg`** (rows 18–19):
     - a rime rim along the crack;
     - smoother relief or lifted shade, so the facets don't go navy;
     - muted grass.
  3. **`skafl`** (rows 23–24):
     - kóf (blowing-snow) sheets near the lens;
     - streak flakes;
     - plumes off the ridge and the drift's crest.
  4. **The log wedge** (the `log` set, sampler still s_170): the pit wall's cast shadow. Use walls that don't cast, or a log key at az about +160. Since Task 4.1 the shade is cool grey (`clearday`'s neutral shade); re-judge it on a still and fix it if it still reads as a wedge.
  - Commit these as their own commit ("Kafli 02: heimur — síðustu lagfæringar") before the timeline commit.
- **The world has changed since 2.1.** Build on the tree as it is:
  - `clearday` now has a neutral shade (Task 4.1).
  - Kafli 02 opted into the daylight pack (Task 0.3: DOF outdoors, ink fog, haze = horizon colour).
  - The car moved to `src/shared/kit/car.ts`; Kafli 02 imports it via a re-export from `kafli02/sets.ts`.
  - **Per-draw safety.** three r170 sorts opaque draws by `material.id` and uploads uniforms only when the material changes. Every mesh that shares a hooked material must itself be hooked: chapter-keyed materials, never `.clone()` a twoTone material, and never write page-wide cached materials outside a draw.
    - Kafli 02 predates this rule and has never been checked. Add `expectPerDrawSafe` (`tests/helpers/perDraw.ts`) on the posed Kafli 02 World for EVERY real shot, and fix any gap.
    - Crossfade layers render two Worlds. See `tests/kafli05.crossfade.test.ts` / `kafli06.crossfade.test.ts` for the two-World pattern.
- **Per-shot cameras and the look bar (Ruling 15).** Every real shot gets its own camera (fov, position, sky share, DOF focus). Use the framing notes per still in `task-2.1-review-3.md` and `task-2.1-review-2.md`, and the plan's "Daylight look rules" (lines 41+ of the plan):
  - the subject is at least 25–30 % of the frame height;
  - haze is the horizon colour, never white, ≤ 10 %;
  - the outdoor key is at az ±(100–130), el 22–32;
  - flat aerials take a low key.
  - The task reviewer scores every shot /10, and the bar is ≥ 7. You get at most 3 look rounds, so aim to pass in round 1:
    - score your own stills honestly against the pilot's (`tests/fixtures/regress/Kafli01/*.jpg`, `GeysirShort/*.jpg`) and the delivered `natturufraedi/final/kafli-01.mp4`;
    - fix what you would mark below 7 before you hand back.
- **Pilot pattern to follow.**
  - Timeline, cues, Overlays and boards: `src/kaflar/kafli01/{story.ts, cues.ts, Overlays.tsx, boards*.tsx}`.
  - The shared pieces: `src/shared/{camera.ts, timeline.ts, timing.ts, film.tsx, overlays/board.tsx}` and `tests/helpers/chapter.ts`.
  - The pilot's final review: `.superpowers/sdd/2026-11-27-natturufraedi-myndbond/final-review.md`. Watch Minor 4 (anchor snapshot) and Minor 5 (`captionChunks` noOverlap — use the chapter default).
  - Board glyphs (→ ≈ ² ° ₂) are in the font subsets (Task 0.1b). Check that every board string renders in GlyphTest, or add it.
  - Every board style follows `kafli01/boards.tsx`: navy BOARD_BG, Tag/Arrow/PenPic, pop, and caption top 1610.
- **The Skotlisti** in `handrit/kafli-02.md` ("Á skjá", "Persóna – tilfinning") is the shot list.
  - Logged deviation: Sóley `curious` instead of `whistle` in row 17. Use the Skotlisti's expression where the world can do it; otherwise keep `curious`, and cue the switch on "grjótið?".
  - The script text itself is final.
- **Output.**
  - `out/kafli02/shots.json` via `npx tsx tools/export_shots.ts Kafli02`.
  - Mid-shot stills of every shot at scale 0.5 into `out/k2t/`, plus a sheet.
  - `python3 tools/still_check.py out/k2t/*.jpg` exits 0.
  - `tools/regress.sh` is 11/11 byte-identical on your final commit, with its outputs kept.
  - `cmp` a few Kafli 03–07 stills if you touch anything under `src/shared/`.
- **Concurrency.** You are the only implementer running. A read-only reviewer may be working from an export; it won't touch the tree. Commit and push only to `claude/amazing-gauss-pxcxzh`.
- **Report.** Write it to `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-2.2-report.md`, including a per-shot self-score table (shot | rows | still | self /10 | what would lift it).
