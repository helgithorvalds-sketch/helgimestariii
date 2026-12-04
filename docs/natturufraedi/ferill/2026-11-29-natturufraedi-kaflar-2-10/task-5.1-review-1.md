# Task 5.1 review 1: Kafli 05 world (34ffe90..4d5c8f7)

**Verdict:**
- **Task quality: Needs fixes.** Two Important issues, both small; no Critical.
- **World: no world round needed.** One still is NO: `s_110`, row 6, because the "ái!" flash doesn't read on the lit door. Its fix is small, and it can open Task 5.2 along with five other short items (O1–O6, section 6), as Rulings 17 and 23 allowed.
  - The other 14 stills are YES (1) or YES WITH named 5.2 framing (13).
  - **Mean score ≈ 5.7.** Kafli 04's first pass was ≈ 5.15. The controller's "strongest first-pass world yet" holds.

The recipe is followed closely: the tests came first, regress is byte-identical, the moves are pure, both new shared pieces are real (`himinn` and the `herbergi` options), and the aurora preset is opt-in with both fingerprints intact.

**The defect: the per-draw pattern itself.** The crossfade-safety mechanism is right *between* Worlds. Inside one World it fails when a page-wide material that a mesh sets per draw is also used by a mesh that isn't hooked.
- three r170 sorts opaque draws by material id, and it uploads material uniforms only when the material id changes.
- So a per-draw value reaches the GPU only if the draw before it used a different material.
- Two such pairs exist here:
  - the spark's door metal is shared with the radiator pipe;
  - the town's lit windows share `kit:glassLit` with the house's own lit window.
- A probe of the samplers' render lists shows the second pair is live in `s_50`.

The tests can't see it: they call the hooks by hand.

## Method

- **The diff.** I read it per file at the commit (`git show 4d5c8f7:<path>` and `git diff 34ffe90 4d5c8f7`), in five passes:
  1. the moves commit 396d699;
  2. the Kafli 05 chapter files;
  3. `himinn*.ts` and the `herbergi` changes;
  4. lights, grade and the house kit;
  5. the tests.

  I checked that the package `review-34ffe90..4d5c8f7.diff` covers the same 31 files.
- **Tests on an export of 4d5c8f7** (`…/scratchpad/r51/`, `node_modules` symlinked):
  - `vitest run`: **30 files, 276/276 pass**;
  - `tsc --noEmit` and `tsc --noEmit -p tests`: both exit 0;
  - `pytest`: 128 passed, 2 skipped, 1 xfailed, with one test deselected. `test_take_responses_are_not_committed` needs `.git`, which the export lacks; it passes in the repo. That makes **129 / 2 / 1**, as reported.
  - `tools/still_check.py out/k5w/s_*.jpg`: exit 0.
- **Two scratch probes** in the export (since deleted):
  - which meshes share the two per-draw materials, and which of them are in each sampler camera's frustum;
  - three's sort depth for those meshes in rows 3, 8 and 9.
- **I read three r170's renderer source:**
  - `WebGLRenderLists.js` `painterSortStable`, lines 11–13;
  - `WebGLRenderer.js` 1973–1977 and 2116–2145, also matched in `build/three.module.js`.
- **Regress:** `cmp` of `out/regress/*` against `tests/fixtures/regress/*` gives **11/11 identical**. The outputs were written 02:48:59–02:49:42, after the 4d5c8f7 commit at 02:48:42.
- **Kafli 02–04:** `cmp` of the implementer's `scratchpad/base/` (01:39–01:41, pre-change) against `scratchpad/final/` (02:50–02:52) gives **11/11 identical**. The finals are also identical to the approved `out/k2w`, `out/k3w` and `out/k4w` stills.
- **Timing:**
  - `t51/red-1.txt` was written at 01:42:34; the first implementation file, `kafli01/fx.ts`, at 01:42:43.
  - Every Kafli 05 and shared source file predates the first still (02:43:54).
  - At the time of those checks the working tree equalled the commit (`git diff 4d5c8f7` was empty). Task 6.1 has since started editing `toon.ts` and `kafli06/`; none of my checks used the working tree after that.
- **The stills:**
  - all 15 viewed at full size, plus the sheet and crops: the town, the slope, the sparks, the glass, the shoulder snow and the window head;
  - a phone-width (390 px) sheet of `s_10`, `s_110`, `s_170` and `s_290`;
  - `stats.py`, `haze.py` and `magenta.py`: my numbers equal the report's to the third decimal;
  - mean-colour samples of the ceilings and floors;
  - compared against the pilot refs, `look-reference.webp`, and Kafli 03's approved room stills.

---

## 1. Spec compliance

### Recipe W

| Item | Status | Where / evidence |
|---|---|---|
| Tests written first | ✅ | `t51/red-1.txt` (01:42:34): 6 files and 7 tests fail ("Cannot find module …/himinn-geo", "…/kafli05/story"; aurora preset undefined; pane undefined; `starField`/`facePts is not a function`; `fxMoon` undefined). The first source edit is 9 s later. |
| Sampler | ✅ | `story.ts:37-70`: 15 shots × 20 frames, TOTAL 300, one per Skotlisti row whose world differs, each in its own light. Tested at `kafli05.world.test.ts:26-34`. |
| Every 3D scene in the Skotlisti present and `is3D` | ✅ | The test parses the 30 Skotlisti rows: scenes `{herbergi, himinn, bord}`. Both 3D scenes have shots, and `is3D` = scene ≠ `bord` (`story.ts:111`; test `:35-44`). Rows 1–12, 29 and 30 and every sub-set are each covered (`:45-51`). |
| Determinism | ✅ builders | `himinn` ×3 times and the chapter's `herbergi` are digested twice (`kafli05.world.test.ts:139-145`). `himinn` changes with the seed (`:146-148`). Render-order: every set is built in the constructor (`world.ts:56-61`). The only factory-less `kmat` lookup (`world.ts:63`) is safe, because `buildHerbergi` always makes that key first (`herbergi.ts:261`); see M2. |
| Registration | ✅ | `Root.tsx:8,19`; `registry.ts:8,31` (CUES `[]` until 5.2). |
| Shared base | ✅ | `ChapterFilm` (`Kafli05.tsx:8,22`); `applyLook`, `skyDome`, `shotSun`, `lightRig` and `aimSun` (`world.ts:12,112-118`); `camera` and `timeline` (`story.ts:8-9`); `gradedPolarGround` (`himinn.ts:99`); `vnoise` (`himinn-geo.ts:8`); `HouseCache` with `addLod` (`himinn.ts:110-114`); shared cards, `facePts`/`fromCard`/`handOn`. No chapter material keys are needed: the chapter makes no `kmat` of its own, and the sets use `set:himinn:` and `set:herbergi:`. |
| Regress byte-identical | ✅ | `cmp` 11/11, outputs kept and newer than the commit. |
| Kafli 02–04 stills unchanged | ✅ | 11 stills by `cmp` (Kafli 02 s_10, s_90; Kafli 03 s_230–s_310, the rooms with `herbergi` and `roomGlows`; Kafli 04 s_10–s_290). They are also identical to the approved `out/k*w` stills. |

### The shared moves (396d699)

| Move | Status | Evidence |
|---|---|---|
| `starField()` → `rig.ts:84-95` | ✅ pure | Line for line Kafli 1's loop, with defaults = Kafli 1's literals. Kafli 1 calls it (`kafli01/world.ts:68`). Regress is identical. |
| `fxMoon` → `shared/look/fx.ts:164-167` | ✅ pure | Byte-identical body. `kafli01/fx.ts:11` re-exports it, and the test checks identity. |
| `facePts` → `cards.ts:164-169` | ✅ pure | In stand mode `chin = 975 − 2.3·HH`, as before. It only adds return fields and the sit mode. Kafli 04 imports it, and its stills are identical. |
| `roomGlows` → `herbergi-fx.ts` | ✅ pure | The same arithmetic, with `t` passed for `c.t`. Kafli 03 calls it (`kafli03/cast.ts:176`), and its four room stills are identical. |

Nothing is copied. Kafli 05's `moon()` (`cast.ts:159-164`) is its own lens-relative placement, not Kafli 1's row-specific inline code.

### The shared sets

**`himinn`** is a real shared set, ✅:
- Options: `HiminnOpts` (`himinn.ts:22-30`).
- Opt-in parts: `aurora` and `sunGlow` add only themselves. The "strip" test (`himinn.test.ts:61-69`) proves it.
- Time-dependent parts are tested (`:70-90`):
  - lamps everywhere except June;
  - stars only on `kvold`;
  - winter white, June green with snow on the tops;
  - `WINDOW_GLOW` 1.6 / 0.9 / 0.
- The geography is pure and tested: the fjord, the slope, Vaðlaheiði, Hlíðarfjall, the lot level and clear, and houses on land.
- The geography is right: the town on the west shore, Oddeyri spit north of the centre, Glerá north of it, Akureyrarkirkja on its knoll over the centre, the fjord's head and delta to the south, the window facing ENE over the fjord.
- Cache keys are `set:himinn:`.
- The state is per set: windows per draw (but see I1), and the aurora on its own materials.

**Kafli 10's needs:** ✅ structurally. The stand-in check is **enough for now**.

| Kafli 10 row | Needs | `himinn` gives |
|---|---|---|
| 11 | "Akureyri um hádegi í byrjun janúar: blátt skammdegisrökkur, sólin í hvarfi bak við fjöllin, ljós í gluggum og roði yfir fjöllunum í suðri" | `time: "hadegi-vetur", sunBehindHills: true`: the glow sits south at `[900, -200, 17000]`, its foot below the ridges; lamps on; windows at 0.9; no stars. |
| 27 | Split: "Akureyri á bjartri júnínóttu" / December noon | `jonott` + `sunBehindHills`: the glow sits north-north-east; no lamps, windows 0; green town, asphalt streets, snow on the tops. |
| 29 | Akureyri in December, the two laughing | `kvold` or `hadegi-vetur`; HOME's garden. |

The sky, fog and key are Kafli 10's own presets (10.1), so judging them under stand-in lights now would be judging a placeholder. The evidence (`scratchpad/k10/sheet3.jpg`) shows the parts appear and read.

**Notes for 10.1, not edits now:**
- **The fjord is a flat untextured plane per time** (`himinn.ts:103`: `#1d2c44` winter, `#3d6f8f` June). Under `clearday` the June fjord renders as one flat saturated sheet: Kafli 04's `s_310` lesson. If 10.1 needs ripples or a shore band, add an opt-in `water` option then.
- **The houses are detailed only within 230 m of HOME** (`NEAR_R`). Kafli 10's street-level shots (row 27's football at midnight) should stay near HOME, or add an opt-in later.
- **The set has no pitch.** The football is a chapter prop.
- **The `sunGlow` material is per World**, so 10.1 can tint it toward "roði" without a set edit.
- **The far town is an outlined-box carpet in daylight** (sheet3). 10.1 should set its far ink per shot (X5).

**The `herbergi` options are opt-in.** ✅
- `pane?` and `outside?` (`herbergi.ts:32-37`) are added only under `if` (`:284-285`).
- The test proves "each only adds its own part" (`herbergi.test.ts` +35 lines).
- Kafli 03's room stills are `cmp`-identical.
- **The house kit's roof snow** is opt-in (`houses.ts:12-13,174`). The `HouseCache` key changes only with `snow` (`:199`), and the test strips it back to the plain digest.

### Each Skotlisti row's world element

| Row | Element | Status |
|---|---|---|
| 1 | hand pulls the red lopahúfa off; crackle between wool and hair; half-dark; `grin` | ✅ The hat, crackle and grin are there; the lamp alone (`lamps: "lamp"`). Her hand on the brim is off-frame (framing). |
| 2 | green ribbons over snow-covered roofs | ✅ The aurora is strong. The roofs are thin in the sampler (framing). |
| 3 | wide: Akureyri in snow, lit windows, the fjord dark; frost on panes | ✅ for the town and fjord. **Frost:** not in this still; the `pane: "frost"` exists for 5.2's framing. |
| 4 | parka, snow on her shoulders, tearing the hat off; Kári reads on the bed | ✅ The snow reads as grey discs (M5 / O6). |
| 5 | hair rises, eyes up; Kári laughs | ✅ |
| 6 | finger nears the metal handle; snap, little flash; hand jerks back; `pained` | ❌ partly: the flash doesn't read on the lit door, and the finger points away from the handle (I2, O2). |
| 7 | presses the switch; room goes moonlit blue; hat on and off; `stern` | ✅ for the switch and the room. The hat beat uses the existing `hat` state in 5.2. Her hand lands beside the rocker (framing). |
| 8 | close in the dark: fingertip a centimetre from the handle | ✅ The element is there. The gap doesn't read from this lens, and the hand drawing is crude (O4). |
| 9 | blue spark lights finger and handle; blue glow on her face; `shock` → `grin` | ✅ It reads at phone width. The finger points away (I2). |
| 10 | through the window, the sky fills green; both noses to the pane; `shock` | ✅ as two shots (accepted, below) |
| 11 | she points at her finger, then out the window | ✅ `curious` (logged deviation, below) |
| 12 | Kári holds a mirror up | ✅ |
| 29 | both in the garden, parkas and hats, aurora above; `smile_closed` | ✅ |
| 30 | she pulls the hat off, hair rises, points up laughing; both `laugh` | ✅ partly: her pointing arm is hidden behind her head (O5). |

### The staging choices

**Row 7's switch-off as a cut: accepted, and required.**
- A light is per shot.
- Crossfading across lights also draws both layers with the last World's page-global look (X1).
- A hard cut on "slekkur" is the right grammar for a light switch.

**Row 10 split into a POV and the faces at the pane: accepted.**
- Cards face the lens, so "noses to the pane" can only read from outside. This is the pilot's Amma-at-the-window staging.
- The line is short ("En úti logar himinninn grænn."), so keep the POV to about 1 s and cut to the faces before "grænn".

**Row 11 `curious` instead of `whistle`: accepted.**
- It is the same deliberate deviation as Kafli 02 row 17 and Kafli 03 row 12 (Rulings 17, 19 and 22). The ledger should log it (M8).

**Painted view by lamplight, the 3D town in the dark and aurora rows: accepted.**
- The lamp-lit key would light the real town warm.
- No evening still frames the window.
- Rule for 5.2: no lamp-lit shot frames the window for long, and the evening → dark change is a cut (X1), so the two views never fade into each other.

### The `aurora` preset

| Check | Status | Evidence |
|---|---|---|
| Opt-in | ✅ | A new `Light` with its own `LIGHTS`, `LOOK` and `GRADES` entries (`lights.ts:159-167,283-290`; `grade.ts:251-256`). Only Kafli 05 uses it. It is not in `DAYLIGHT` (tested). |
| Finished presets' fingerprint unchanged | ✅ | `FINISHED` (covers `night`) and `EVENING` hashes are unchanged in `lights.test.ts:10,12`, and both tests pass. The diff only adds the aurora case. |
| The night free of magenta | ✅ | `s_50` (`night`): magenta 0.001, violet 0.005. The aurora rows: magenta ≤ 0.003. The test bans r+b-over-g in every preset and look colour, and Cr ≤ 0 in the grade's shadows and mids. |
| The shade free of violet | ✅ | Shade `[0.06, 0.10, 0.19]` with g ≥ r, read with `GRADE_AURORA.tintS [0.03, −0.016]`, which pulls red out. Aurora stills: violet ≤ 0.005. The shade is navy-teal, not violet. |
| Spec §7.5 "aurora green" | ✅ | The curtains run lo `(0.5, 1.6, 0.6)` → mid → hi `(0.06, 0.48, 0.5)`: green to teal, never pink (`himinn-aurora.ts:48-50`). |

---

## 2. Strengths

- **The world reads as one place.** The room stands in her house on her lot on the upper brekka of a geographically faithful Akureyri, and its window looks out on the real town and fjord. One scene graph carries rows 1–12, 29 and 30, so 5.2 can find continuity cuts anywhere (room → window → garden).
- **The aurora is the best night element in the series so far.** `s_30`, `s_270` and `s_290`:
  - additive HDR curtains with a bright lower border, drifting value-noise rays and folds;
  - per-set materials;
  - no fog, ink or depth write.

  It sits beside the pilot's night palette without its magenta.
- **The night-chapter lesson was learned.** Darkness simplifies the frame and light lands on the subjects: the row-9 spark on her face, the aurora on the faces at the pane, the window pool. Night `luma` is 0.19–0.45 and `massStd` 0.11–0.24, inside the pilot refs' ranges.
- **The shared work is disciplined:**
  - four pure moves, each on its first reuse;
  - `himinn` and the `herbergi` options are opt-in, with "only adds its own part" tests;
  - the house roof snow is keyed so Kafli 04's cache is unchanged;
  - Kafli 10's times are built and tested now.
- **TDD is real.** RED was recorded before any code. The world test parses the Skotlisti, and locks the HOME/window geometry, the spark only in rows 6/9, the crackle in rows 1/30, and FACES per row. `himinn.test.ts` locks the geography and the parts per time.
- **There is a two-World test for everything this chapter writes per frame:** the spark on the handle (both orders), the lit windows, the aurora's per-World time. That is the right instinct. I1 is about a renderer subtlety the tests can't model, not about a missing test.
- **The report is accurate.** Every measurement matches mine; its YES WITH notes are concrete; it names the real weak spots (the lavender ceilings, the far town, the hair).

---

## 3. Issues

### Critical

None.

### Important

**I1. The per-draw writes fail when an unhooked mesh in the same World shares the material.**

Where:
- `kafli05/world.ts:68-86`;
- `himinn.ts:85-90,115-117`;
- the siblings at `herbergi.ts:249-253,269` and `herbergi.ts:333`.

**What's wrong.** three r170 sorts opaque draws by `material.id` before depth (`WebGLRenderLists.js:11-13`). `setProgram` refreshes and uploads material uniforms only when `material.id !== _currentMaterialId` (`WebGLRenderer.js:1973-1977`, upload in `:2116-2145`). So all meshes of one material draw back to back:
- the **first** uploads whatever the JS material holds at its `onBeforeRender`;
- every later one draws with those GPU values, whatever its own hook writes.

Two per-draw materials have an unhooked sibling in the same World. My probe lists them:

- **(a) The handle.** The handle and lever (hooked) share `set:herbergi:metal` with the radiator's feed pipe, which is not hooked.
  - If the pipe sorts nearer the lens, the handle's spark never reaches the GPU.
  - If the handle sorts first, the pipe draws spark-blue.
  - In the samplers they share a frustum only in row 3, where the spark is 0. A 5.2 framing of rows 6 or 9 that includes the radiator would show it.
- **(b) The lit windows.** The town's `litWindows` (hooked, 1.6) share the kit's `kit:glassLit` (base `emissiveIntensity` 0, `houses.ts:94`) with the house's own lit window from `herbergi`'s `outside` (`herbergi.ts:333`), which is not hooked.
  - **This is live in `s_50`.** In row 3, both are in the render list, and the outside pane sorts first (clip z 2013.2 against 2025.4).
  - So every lit window of the detailed houses within 230 m of HOME draws with emissive 0 in that frame.
  - At `s_50`'s distance it barely shows, because the lit-glass albedo is already warm.
  - It would show plainly in any 5.2 framing that has the house and the near town together (rows 2, 3, 29 and 30).
  - Rows 8 and 9 also have both in the list, but the town isn't visible there.

**Why it matters:**
- It is the crossfade-safety contract the brief asks for, and the tests claim it ("draws their meshes as the renderer would", `kafli05.crossfade.test.ts:5`).
- Their hand-called hooks can't see GPU uniform caching.
- It flips with framing, not with code, so 5.2's renders could lose the chapter's spark or the town's windows silently.
- `himinn` and `herbergi` are shared with Kafli 10.

**Fix (about 15 lines plus a test):**
- **Handle.** In Kafli 05's World constructor, give the handle and lever a chapter-keyed metal used by nothing else: `kmat(key("05", "handleMetal"), () => ({ color: "#c9ced6" }))`. Keep the per-draw hooks.
  - Don't `.clone()` the set's metal: `Material.copy` drops twoTone's `onBeforeCompile`.
  - This leaves Kafli 03's material ids untouched.
- **Windows.** Give `herbergi`'s `outside` lit pane a set-keyed emissive material of its own (`M("outsideLit", …)`), or hook it with the same per-draw value. `outside` is Kafli 5's opt-in, so Kafli 03 is unaffected.
- **A guard test:** walk a posed World's root, group meshes by material, and for every material that any mesh hooks (`onBeforeRender` is not the prototype's), assert that every mesh using it is hooked.
- **Before any 5.2 render.**
- **Note for the controller:** the same precondition applies to Kafli 03's thermal swap and Kafli 04's warm glass and rim glow. From the code, they look fine (every user is hooked, or the material is unique), but the guard test is cheap to run there too.

**I2. The finger points away from the handle, so the spark leaves from the knuckle.**

Where: `kafli05/cast.ts:50-53,95,110`, rows 6 and 9.

- **What's wrong:**
  - The hand target is placed "from above the lever's end" (`:95`), so the bolt crosses the lever.
  - The finger is then drawn as a continuation of the arm (`tip = to + (to − shoulder)·17u`).
  - In `s_110` and `s_170` it points up and away from the lever, like a stick held over the handle, and the spark starts at the hand dot.
- **Why it matters:** the chapter's concept is "Þegar fingurinn nálgast húninn hoppa rafeindir yfir", and row 6 is "Fingurinn nálgast málmhúninn". The read must be fingertip → gap → handle.
- **Fix:**
  - draw the finger from the hand dot toward the lever's projected point on the card: `fromCard`'s inverse, or project `W(LEVER)` with `handOn`;
  - start `spark()` at the fingertip's world point.

  The same reach-and-finger approach should replace the hidden `point` arm in row 30 (O5).

### Minor

- **M1.** `cast.ts:119` hard-codes `0.00216`. Import `SU` from `shared/cast/cards.ts:55`; Kafli 04 review 1's M5 asked for the same.
- **M2.** `world.ts:63` finds the hook's húfa with `kmat("set:herbergi:hufa", () => ({}))`. That is the empty-factory idiom behind Kafli 04's I1. It is safe here only because `buildHerbergi` just ran. Find it by a mesh name, or by the material's colour, instead.
- **M3.** The aurora's water streaks use the keys `streak0..2` (`cast.ts:179`), the same keys as the town streaks (`:175`), but draw other seeds. The pool draws the first request, so the aurora's seeds 5–7 never appear. Rename them `aurStreak${i % 3}`.
- **M4.** Kári's card keys omit his look, facing and `lookY` (`cast.ts:131,134,140`). The pool reuses a canvas by key, so when 5.2 times `kariLook` changes inside a shot, they won't redraw. Add `kl` and `fac` to the key (Sóley's key already has everything).
- **M5.** Small drawing defects:
  - `drawHand`'s lower knuckle stroke `[262,560]→[400,566]` runs outside the fist's outline (`fx.ts:133`), and the thumb reads as a detached block (`s_150`);
  - `snowClumps` draws inked grey discs (`fx.ts:84`) that read as coins or pompoms, not snow (`s_70` crop);
  - `fxGlassAurora` draws hard-edged rectangles (`fx.ts:141-145`) that read as green panels (`s_210` crop);
  - `fxStreak`'s ripples read as bead columns at distance (`fx.ts:158-166`; `s_50`), the same failure as Kafli 03's trickle.

  These are listed per still in section 4, and as O4–O6 in section 6.
- **M6.** `kafli05.crossfade.test.ts:5` says "draws their meshes as the renderer would". It doesn't: it calls the hooks. Reword it, and add I1's guard test.
- **M7.** In `s_190`, looking up through the pane stacks the window head's frame and reveal edges as two extra lines, with ink specks along them. They read as blinds. Watch it in 5.2's framing (see `s_190` in section 4).
- **M8.** Ledger: log row 11's `curious` as a Skotlisti deviation, as Rulings 17, 19 and 22 did.
- **M9.** Nits:
  - Some lines run 250–350 characters, consistent with the codebase.
  - Three materials share the snow colour `#e6edf5` (`kit:snowRoof`, `set:herbergi:snowOut`, `set:himinn:churchSnow`). That is harmless.
  - `himinn.ts`'s module-private `B` basics map isn't prefixed. Also harmless.

### File sizes

Every file is under 500 lines:
- the largest touched is `herbergi.ts` at 357;
- the largest new is `himinn.ts` at 269.

`toon.ts` was not touched by this task.

---

## 4. Readiness table (Ruling 20)

Scores are for the record. I judged them against the pilot refs (50, 360, 623, 2147, 2470), `look-reference.webp`, and Kafli 03's approved room stills under the same `evening`.

### Conventions for 5.2

- `R()`: a point in the room's frame; `L()`: a point in the lot's frame (`story.ts`). `HANDLE`, `SWITCH` and `WINDOW` come from `herbergi`.
- Captions start at y = 1390. Keep every key element above about 70 % of the frame height.
- **Light changes are cuts** (X1).

| still | row | score | readiness | 5.2 framing: camera / fov / focus / subject share / word cue (and any small world or cast step) |
|---|---|---|---|---|
| s_10 | 1 | 6 | **YES WITH** | Pull the lens about 0.25 m back and 0.1 m down from `R([-0.42,1.42,1.55])`, so the hat, **her raised hand on its brim** and her face are all in frame. Look at `R([-0.62,1.4,0.2])`; fov 44; focus her face (cInf 8). Head ≈ 45 % of frame height. The crackle at the brim in the middle third. **No ceiling** (top edge at the cornice or below), keeping the lamp-only half-dark. Cue: the hat lifts through "lopahúfunni"; crackle peaks on "**ljós**" (LJÓS yellow). |
| s_30 | 2 | 6.5 | **YES WITH** | Lower and among the roofs: lens about `L([-1, 5, -14])` at the garden fence, looking ENE over the first row of neighbours; fov 52; focus the nearest roofs (cInf 5). 3–5 snowy roofs whole in the lower 30 %, the nearest not cropped. Aurora in the top 55–60 %; Vaðlaheiði's pale band ≤ 15 %. No lamp head within 15 m of the lens. Cue: the aurora rises 0.6 → 1 on "**norðurljósunum**". |
| s_50 | 3 | 5 | **YES WITH** (+ two small steps, O6) | **Steps:** (a) far ink per shot for the wide town, about `{900, 2500}` instead of `breid {3000, 12000}`, so the far LOD houses read as snowy roofs and lights, not outlined boxes; (b) `fxStreak` as continuous broken streaks, not beads. **Framing:** push in and tilt up: lens about 900 m out over the fjord, about 80 m up; fov 30; focus the church (cInf 2–3). Town 40 % of the frame across the middle; water ≤ 25–30 %; slope and sky ≤ 30 %; moon upper left. For "**héla á rúðum**", end on a second key (or a cut) inside her dark room (`lamps: "off"`, `night`), looking out through the frosted pane at the near roofs. Cue: "JANÚAR" calendar badge on "**janúar**". (The window's lit-window fix in I1 lands first.) |
| s_70 | 4 | 5.5 | **YES WITH** (+ cast O6: snow) | **Cast:** the shoulder snow as soft, irregular, un-inked white lumps with a cool shade crescent, not grey inked discs. **Framing:** from `R([-0.45,1.3,2.7])`, pull back about 0.3 m and pan right, so her raised arm and the hat in her hand are whole in the upper-right third. **Focus HER face** (the sampler focuses between them, so she is soft). Sóley ≥ 45 % of frame height; Kári whole on the bed in the left third; ceiling out, floor ≤ 15 %; fov 48. Cue: the hat tears off on "**rífur af sér**"; LOPAHÚFUNA yellow. |
| s_90 | 5 | 6 | **YES WITH** | Ceiling out (top edge below the cornice; the dark globe out); floor ≤ 15 %. Kári clear of her strands: her card at least 0.1 frame-width right of him, or Kári as the Skotlisti's inset (overlay). fov 46–50; focus her face. Cue: hair 0.3 → 0.9 on "**rís**" (RÍS yellow); eyes up throughout. |
| s_110 | 6 | 4.5 | **NO** (two small steps, can open 5.2: O2, O3) | **Must-fixes:** (1) **The flash must read on the lit white door.** Additive blue on a near-white door saturates to white; at phone width it is a faint glyph. In rows whose room lights are on, draw the bolt as a comic cut-out: normal blend, saturated blue body (about `#3c78ff`), white core, plum ink edge, about 1.4× today's size. Keep the additive star and glow on top. Don't move the key off the door: that brings the lavender back (row 6 went 0.287 → 0.029 violet with this key). (2) **I2:** the finger toward the lever; the bolt from the fingertip. **Then framing:** lens about 0.15 m left of `R([-0.42,1.2,0.58])`, so her whole face is in with ≥ 10 % margin; handle and hand in the right third against the door's edge; fov 46; focus the handle. Cue: flash on "**ái**", the hand jerking back over the next 4–6 frames; "ÁI!" burst. |
| s_130 | 7 | 5.5 | **YES WITH** | A two-shot pair, **cut** on "**slekkur**": 7a `evening` (her hand on the switch), 7b `night`. Pan about 0.15 m right so her face is whole. **Her hand dot on the rocker**: it lands about 6 cm right of `SWITCH` in this lens, so adjust the reach target per shot. Hair strands off the switch; fov 46. Then the hat on and off as two beats on "**prófar aftur**" (`hat` 0 → 0.8 with the crackle; the state already exists). |
| s_150 | 8 | 4.5 | **YES WITH** (+ cast O4) | **Cast:** `drawHand` (M5): knuckle strokes inside the fist, the thumb wrapped against it, the lopapeysa cuff with its navy-and-red band visible. **Framing, grazing along the door's face** so the 1.4 cm gap shows (the card always faces the lens, and its finger points screen-left, so screen-left must be the door): lens about `HANDLE + [0.04, 0.03, 0.40]` → `HANDLE + [0.02, 0, 0]` in the room's frame; fov 40; cInf 9 on the gap. The lever and its rose readable as a door handle; the hand ≈ 40 % of frame width; cuff at the right. Hold still through the 1 s prediction pause; "HVAÐ HELDURÐU?" on "**sjái**". |
| s_170 | 9 | 6 | **YES WITH** (+ I2) | After I2, keep the sampler's angle `R([-0.55,1.15,2.95])` → `R([-1.76,1.1,1.2])`, a little tighter (fov 38): her face whole and ≥ 35 % of frame height. Lever, bolt and her lit face on one diagonal; the frame dark around them (the blue glow carries it); focus the spark. Cue: flash on "**neista**" (NEISTI! burst); `shock` → `grin` by the shot's end (FACES k 0.55). |
| s_190 | 10 | 6.5 | **YES WITH** | POV, about 1 s: look up ≤ 15° (not 22°), so the window head's frame and reveal edges don't stack as blinds in the top panes (M7). Aurora in the upper panes; the neighbour's snowy roof and lamp in the lower panes; frost ferns in the corners; fov 50. Cue: aurora 0.3 → 1 over "**En úti logar**", then cut to s_210. |
| s_210 | 10 | 5.5 | **YES WITH** (+ fx O6) | **Fx:** `fxGlassAurora` as wavy curtain bands with feathered sides (a horizontal alpha mask), opacity about 0.35. Today they read as hard green panels. **Framing:** step back about 0.4 m and lower 0.2 m from `R([1.08,1.45,-4.35])`, so the snowy outer sill and the blue corrugated wall fill the bottom 20 % and the icicles show along the top edge. Each face ≥ 12 % of frame height; the potted plant off Kári's mouth (move the plant or his spot); fov 46; focus the faces. Cue: "**grænn**" (GRÆNN yellow) lands on this shot. |
| s_230 | 11 | 5.5 | **YES WITH** | A single on Sóley (Kári fully out) or a clean two-shot (Kári fully in); chair out of frame. Lens 0.3 m higher and tighter (fov 40), so her head and raised finger fill the middle third with the window's aurora behind her head. Cue: finger up on "**Bíddu…**", the turn to the window (`soleyLook`) on "**neistar**"; "LÍKA NEISTAR?" on its coloured field. `curious` is a logged deviation. |
| s_250 | 12 | 6 | **YES WITH** | Tilt down about 8° or lower the lens, so the dark ceiling globe (top 15 %) is out. Sóley whole on the bed: her flat look sets up "Nei, Kári". Kári ≥ 45 % of frame height; the mirror's glint in the upper third; fov 46. Cue: mirror up and glint on "**speglast**" (SPEGLAST yellow). |
| s_270 | 29 | 7 | **YES** | Keep the sampler's framing. Optional: breath puffs a touch denser (they barely show). Cue: FRÆNDI yellow on "**frændi**". |
| s_290 | 30 | 6 | **YES WITH** (+ cast O5) | **Cast:** the point must read. Replace the toon `point` arm (hidden behind her head and braids) with a raised reach hand plus a drawn finger, as in row 11, on the side away from the hat, aimed at the curtains. **Framing:** pull back about 0.4 m or fov 52, so Kári is whole; the crackle at the brim visible. End on "**þinni**"; LOPAHÚFUNNI yellow. |

**Mean ≈ 5.7:** 1 YES, 13 YES WITH, 1 NO (`s_110`).

---

## 5. Cross-cutting problems

**X1. Every light change between 3D shots must be a cut.**
- **The cause:**
  - `applyLook` writes page-global uniforms: `TONE`, `CHAR` and `CARD_K` (`rig.ts:45-49`).
  - ChapterFilm poses each layer's World during React render (`film.tsx:81`), before the canvases draw.
  - So in a crossfade, both layers draw with the look of the World updated last.
- **This is the established contract** (Kafli 04 review's M10). In Kafli 05 it bites almost everywhere:
  - 1 → 2 (evening → aurora);
  - 2 → 3 (aurora → night);
  - 3 → 4 (night → evening);
  - 6 → 7 (evening → night);
  - 9 → 10 (night → aurora).
- **Crossfades are safe only within one light:** 4 ↔ 5 ↔ 6 (evening), 7 ↔ 8 ↔ 9 (night), 10 ↔ 11 ↔ 12 and 29 ↔ 30 (aurora).
- **This is consistent with the implementer's concern 3, and supports it.**

**X2. The frozen `evening` turns white ceilings lavender. Verdict: acceptable for now; no new preset yet.**
- **The numbers:**
  - The ceilings sample (124, 113, 147) in `s_10`, (127, 115, 151) in `s_70` and (123, 112, 147) in `s_90`: a muted grey-lavender, b − g ≈ 34.
  - They sit only in the top 6–10 % of each frame.
  - The floor shade under her feet is plum: (73, 46, 77) in `s_70` and (110, 64, 82) in `s_90`.
  - The rooms' violet share is 0.15–0.21, **less than Kafli 03's approved evening room** (`k3w` s_230 0.28, s_250 0.43, s_270 0.35, s_310 0.21). Those were judged YES WITH with "flat ceiling ≤ 35 %".
- **This is not Kafli 04's hall case.** There, a whole scene's grey rock went violet paint, (65, 59, 101). Here it is a white ceiling in dusk shade, in the same room and the same look as Kafli 03: series continuity argues for it.
- **For 5.2:**
  - keep the ceiling out of rows 1, 4 and 5 (the table names how), and the floor ≤ 15 %;
  - if 5.2's ≥ 7 gate still flags it, add an opt-in Kafli 5 `lampi` preset with `evening`'s key and a near-neutral shade (b/r ≤ 1.15) and lift, as Kafli 04 did with `salur`;
  - **never change `evening`**, which the `EVENING` hash freezes.

**X3. Hands and fingers are the chapter's weakest drawing** (rows 6, 8, 9 and 30). All four are small cast fixes (I2, O4, O5), and they belong in one pass so the finger looks the same in every row.

**X4. Additive-only effects vanish on light backgrounds.**
- Row 6's flash on the lit door is the case that fails.
- `s_290`'s crackle against the hat's white band and the pale sky is faint too.
- **Rule for 5.2:** where the background is light, pair the additive glow with a cut-out, inked core (O2).

**X5. The far town is a carpet of outlined boxes** (`s_50`, and Kafli 10's sheet3).
- The LOD houses carry full ink to 3 km in `breid`.
- Set the far ink per shot (fade from about 0.9 km) so wide night shots read as roofs and lights, as the pilot's night wides read as masses and glow.
- This is also a note for 10.1.

---

## 6. Assessment

**Task quality: Needs fixes.**
- **I1** is about 15 lines plus a guard test, and lands before any 5.2 render:
  - the per-draw materials share a material with unhooked meshes;
  - the order-dependence is live in `s_50` and latent in rows 6 and 9.
- **I2** is the finger direction in rows 6 and 9.
- **The rest is clean:**
  - the tests came first, and 276 tests and both `tsc` runs pass on the commit;
  - regress is 11/11 and Kafli 02–04 is 11/11 by `cmp`;
  - the moves are pure;
  - `himinn` and the `herbergi` options are real and opt-in, and Kafli 10's times are built;
  - `aurora` is opt-in, both fingerprints are intact, and the night has no magenta and the shade no violet.

**World: no world round needed. One NO (`s_110`); the remaining items are few and small, and they can open 5.2 as its first steps** (as Rulings 17 and 23 did):

| # | Item | Kind | Must? |
|---|---|---|---|
| O1 | **I1:** the handle on a chapter-keyed metal; `outside`'s lit pane on its own material (or hooked); the guard test | code | **must, before any 5.2 render** |
| O2 | Row 6's flash readable on the lit door: cut-out inked bolt, plus the additive glow | fx | **must** (clears `s_110`'s NO) |
| O3 | **I2:** finger toward the lever, spark from the fingertip (rows 6 and 9) | cast | **must** |
| O4 | `drawHand`: knuckles inside, thumb attached, cuff visible (row 8) | cast | must for row 8's gate |
| O5 | Row 30's point as a reach hand plus finger (as row 11) | cast | must for row 30's gate |
| O6 | Snow lumps (row 4); `fxGlassAurora` feathered (row 10 outside); `fxStreak` continuous and far ink per shot (row 3); M3 and M4 keys | fx / cast / code | small, before each row's gate |

With O1–O3 done, every scene is YES WITH the framing in section 4. World round 1 of 3 stays unspent.

If the controller prefers I1 landed in Task 5.1, because it touches the shared `himinn` and `herbergi` that Kafli 10 reuses, a short fix round of O1–O3 is about an hour's work. Either way is sound.

**Evidence:** crops and the phone-width sheet are in `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/r51c/`:
- `s50_town.png`, `s50_slope.png`, `s50_home.png`;
- `s110_spark.png`, `s170_spark.png`;
- `s210_top.png`, `s190_top.png`;
- `s70_snow.png`;
- `phone.png`, `pilot.png`.

**The probe output for I1:**
- the users of the two materials are metal: `handle`, `handle` (the lever), `radiator`; and glassLit: `litWindows`, `outside`;
- in row 3, both glassLit users are in the frustum, and `outside` sorts first (clip z 2013.2 against 2025.4);
- in rows 8 and 9, both glassLit users are in the frustum.
