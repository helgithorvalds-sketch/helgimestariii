# Task 4.1 review 1: Kafli 04 world (0e5e1de..dd6f760)

**Verdict: Task quality Needs fixes (4 Important, 0 Critical). World: a world round is needed. 14 of 22 stills are ready with named 4.2 framing; 8 are NO.**

The recipe is followed well. The tests came first, regress is byte-identical, the moves are pure, and the shared `eldhus` set is real. One defect in the lazy set building only shows in a chunked render: the warm seventy lose their window glow whenever a page's first frame is not a town shot. Chapter 9 can't use `eldhus` as it stands. Row 9's pipe is drawn backwards.

The mean score is **≈ 5.15**; the implementer's self-score was 5.45. The NOs come from four world problems that span several stills (section 5) and four single-scene items.

## Method

- **The diff.** I read the package in passes:
  - lines 1–262, the header, `Root.tsx`, the Kafli 01 and Kafli 03 moves;
  - lines 2302–2710, the shared changes (`cards.ts`, `houses.ts`, `fx-world.ts`, `grade.ts`, `lights.ts`, `toon.ts`).

  I read every Kafli 04 file, `eldhus*.ts` and the tests at the commit (`git show dd6f760:<path>`), never in the working tree.
- **Commit timing.** I listed the files each commit touched. dd6f760 changes only `bad.ts`, `reykjavik.ts`, `story.ts` and `grade.ts` (`fortid` only).
- **Tests on an export of dd6f760.** I copied `git archive dd6f760` to `…/scratchpad/r41/` and linked `node_modules`:
  - `vitest run`: **211/211 pass**;
  - `tsc --noEmit` and `tsc --noEmit -p tests`: clean;
  - `tools/still_check.py out/k4w/*.jpg`: exit 0.
- **Two scratch probes** (in the export only; since deleted):
  - the order of material building, which proved I1;
  - vertex counts and build times.
- **Regress.** I ran `cmp` on `out/regress/*` against `tests/fixtures/regress/*`: **11/11 identical**. The outputs were written 00:08–00:09, after the dd6f760 commit at 00:08:10.
- **Kafli 02/03 stills.** I compared `…/scratchpad/k23cmp/{base,new}` with `cmp`: 5/5 identical.
- **RED evidence.** `t41/red-1.txt` was written at 22:57, before any implementation file existed.
- **The stills.** I viewed all 22 at full size, with crops of the town, the laugar meadow and the brake. I ran `stats.py` and `haze.py`; my numbers equal the report's. I sampled region colours, and compared against the pilot refs, the Geysir refs and `look-reference.webp`.

---

## 1. Spec compliance

### Recipe W

| Item | Status | Where |
|---|---|---|
| Tests written first | ✅ | `t41/red-1.txt` (22:57): `kafli04.world.test.ts` and `eldhus.test.ts` "Cannot find module", the lights test "expected DAYLIGHT to contain fortid", the moves test "chimneyAt is not a function". |
| Sampler | ✅ | `story.ts:28-74`: 22 shots × 20 frames, contiguous to TOTAL 440, one per row whose world differs, each in its own light. Tested at `kafli04.world.test.ts:29-37`. |
| Every 3D scene present and `is3D` | ✅ | `bad`, `eldhus`, `laugar`, `skoli`, `baer`, `brekka`, `virkjun`. The test parses the Skotlisti (32 rows) and checks each (`test:38-48`). `is3D` = scene ≠ `bord` (`story.ts:122`). |
| Determinism | ✅ for the builders (11 builders digested twice, `test:104-110`). ❌ for render order: I1 and M1. | |
| `Kafli04` registered | ✅ | `Root.tsx:7,17`; `registry.ts:7,27-28` (CUES `[]` until 4.2). |
| Shared base | ✅ | `ChapterFilm` (`Kafli04.tsx`); `applyLook`, `lightRig`, `aimSun`, `shotSun`, `skyDome`, `cloudCard` and `placeClouds` (`world.ts:13,141-150`); `camera` (`story.ts:7`); `vnoise`; `polarHill` (`virkjun.ts`); the house kit; `key("04", …)` (`reykjavik.ts:16`). **But** the graded polar ground was copied, not moved (I4). |
| Daylight opt-in through `tests/helpers/daylight.ts` | ✅ | `kafli04.world.test.ts:182-185`. Leaving row 8 out of `aerial` is right, because its street shot is a ground shot. `DAYLIGHT_FADE` is on every outdoor ground. Outdoor keys are \|az\| 112–125 and el 24–28; aerials are at el 16 (`geo.ts` KEYS). |
| Regress byte-identical | ✅ | `cmp` 11/11, outputs kept. Kafli 02/03: 5 stills identical by `cmp`, and dd6f760 touches no shared code they use. |

### The shared set `eldhus` (`src/shared/sets/eldhus.ts`)

**It is a real shared set:**
- it takes an option object;
- the test "an option only adds its own part" passes (`eldhus.test.ts:39-45`);
- its lamps are set per draw;
- its cache keys are `set:eldhus:`.

**Per chapter:**
- **Chapter 6** ✅: `table: "sodavatn"` gives the bottle, the glass with ice and the box of blocks, as named objects. The chapter's animations (opening, lifting, tipping the box out) can hide them and add their own props.
- **Chapter 8** ✅ with its own props: `stove: true` (rings, hood) and `table: "pankokur"`. The pan, the batter and the glow under the pan are chapter 8's animated props. Its kids "sitja við borðið" can't all sit: there are only two chairs (M8).
- **Chapter 9** ❌ **not reusable without edits.** See I2. `marks` is a boolean with fixed `MARKS` (Kári only, 2018–2025), and `marksTex` caches under one key whatever data it gets (`eldhus-paint.ts:76`). Chapter 9 needs:
  - Sóley's marks beside Kári's ("í fyrra er strik Sóleyjar fyrir ofan strik Kára", row 4; her big jump, row 13);
  - a top mark labelled **PABBI** (row 14).

**`SPOTS` instead of `people`: accepted.**
- People are each chapter's own cards, drawn with its own poses and props. A `people` option would either be empty plumbing or would pull cast code into a set.
- `herbergi` also exports layout only.
- `SPOTS` should gain seats (M8).

### Each Skotlisti row's world element

| Row | Element | Status |
|---|---|---|
| 1 | steam, towel, hand under the stream, ojbara | ✅ The soft steam is faint; the inked cloud carries it. |
| 2 | Kári sniffs the stream and grins | ✅ partial: the "sniff" is only a lean, and the smell lines don't reach his nose. |
| 3 | steam over the hot stream, tubs on the bank | ❌ partial. The stream's water is cut 0.23 m below the bank (`geo.ts:73`, `laugar.ts:40`), so from a lens height of 1.3–1.6 m the "hot stream" is never seen. |
| 4 | women in long skirts rinse washing in the hot water | ✅ for the women and tubs. The hot water depends on row 3's fix, and the hand stops above the tub. |
| 5 | the pipe drawn from the springs to Skólavörðuholt | ✅ (`geo.ts:147`; tested) |
| 6 | kids' palms on a hot radiator, glowing | ✅ It reads weakly: the white radiator looks like a picket fence (H1). |
| 7 | the warm knot on Skólavörðuholt, the rest grey | ✅ in the still. ❌ in a chunked render: I1. |
| 8 | black smoke rises from the chimneys and lies over the town, the sun dims; coughers | ✅ partial. The plumes don't rise, and the sky and clouds don't dim (T2). |
| 9 | a new long pipe from the town to Reykir | ❌ **drawn the other way** (I3) |
| 11 | holds her nose, looks at the shower head | ✅ |
| 15 | tap off, blows on his fingers like a magician | ✅ partial (pose) |
| 18 | Sóley, helmet, bike, top of a long hill, the town below | ✅ for the elements; the staging fails (see below) |
| 19 | the brakes close up, on the move | ✅ for the element. It reads as a white bracket with no motion (H1). |
| 20 | heat shimmer, thermometer, hissa, hands off | ✅ |
| 24 | dam and blue reservoir on the highland | ✅ partial (s_310: V1, flat lake, no scale) |
| 26 | water plunges down the vertical shaft | ✅ |
| 27 | five Hallgrímskirkjur fall short of the top | ✅ (`churchTop(5) < SHAFT.top` is tested). Their shadows smear the cut (M6). |
| 28 | huge wheel turns; glowing pulses along the cables | ✅ The walls are violet (V1). |
| 30 | steam spreads and leaves by the window; the mirror mists | ✅ partial (framing plus two small tweaks) |
| 31, 32 | tap on, new stream; both laugh | ✅ |
| laugar "pípan lögð" | trench, conduits, workers | ✅ |

### The staging liberties

- **Radiator off the wall: accepted.** It has its feed pipe along the floor to the wall (`skoli.ts`), the other radiators hang on the wall, and the kids face the room. It needs H1 and a higher lens to read as a radiator.
- **Bike in profile with Sóley's card facing the lens: rejected as staged.** In s_250 she reads as standing *behind* her bike, not riding it. It is solvable without new cast: put the bike 30–40° off head-on, from a lens ahead of her and on the uphill side, looking back and down. Her lens-facing card then sits on the bike, and the slope falls behind her to the shore town and the fjord (see s_250).
- **The brake close-up without her card: accepted.** A gloved hand on the lever at the top edge would add "bremsir alla leiðina", but it is optional.
- **Row 27's Kári inset left to the overlays: accepted.** "Innskot" is an overlay by definition, and `FACES(27)` supplies the face.

### `fortid` (the 1930 sepia)

- **Opt-in** ✅. A new `Light` with its own grade (`lights.ts:145`, `grade.ts:232-238`), used only by Kafli 04.
- **Fingerprint unchanged** ✅. `FINISHED` is untouched and passes; `fortid` stays out of it until the chapter ships, as the brief asks.
- **In `DAYLIGHT`, it passes every rule of the pack** (`daylight.test.ts`).
- **Plausible and readable: yes. A strong "1930" read: no.**
  - The 1930 frames are measurably warmer and less saturated than today's: warmth +0.06 to +0.10 against −0.06 to −0.10; saturation 0.26–0.36 against 0.38–0.51.
  - On screen this reads as a warm, faded day. The costumes, the corrugated-iron houses and the school carry the period.
  - That is acceptable for the world gate. A stronger sepia would push the town's brown-mud share, already 0.41–0.56, further into mud.
  - For 4.2, the optional period cues are cream highlights and a paler, creamier sky top (`LOOK.fortid.sky`). The "1930" calendar badge is already planned. Don't add grain.
- **Period nit:** the coal-smoke town is high summer green. Coal smoke over Reykjavík was a winter scene, and row 6 is 9 November. A late-autumn olive meadow for rows 7–9 would be more truthful. Keep it green, not brown (the warm-on-warm risk).

---

## 2. Strengths

- **TDD done properly.**
  - RED was recorded before any code.
  - The world test locks the contract: exactly 70 warm houses (the nearest to the school), every house on land, the pipes lying on the land, the 1943 pipe more than 3× the 1930 one, a monotone road, the 400 m shaft with five churches short of its top, `FACES` per row, and `stateOf` (smoke dims the sun).
  - `eldhus.test.ts`'s "an option only adds its own part" is exactly the right guard for a shared set.
- **The moves are pure.** I checked each:
  - **Kafli 1's steam and smoke** went to `fx-world.ts` line for line: all 70 removed lines are present, and Kafli 1 re-exports the same functions (tested by identity).
  - **`chimneyAt`** does the same floating-point operations in the same order.
  - **`onCard`, `handOn` and `facingTo`** are verbatim; only `V3` became `readonly` `P3`.
  - **The `helmet`** is one opt-in branch.
  - **`glassMat`** is exported with no change in behaviour.
  - **`HouseCache`** is opt-in.
- **The Kafli 03 lesson was learned for the rooms.**
  - The bathroom's lamps and mirror mist, and the kitchen's lamp, are set per draw (`onBeforeRender` reading the group's `userData`). That is the crossfade-safe pattern.
  - The sepia is per canvas (`gradeFor` per `Inner`). Steam and smoke are cards.
- **The lazy set building is sound in principle.**
  - Builders are seeded, `ctex` is seeded by key, and each World builds its own groups. A crossfade's two Worlds never share an `Object3D`.
  - Hidden sets don't render or cast shadows. `noInkFallback` reaches late-added sets.
  - Only two cache keys break order-independence (I1, M1).
- **The rooms and the hill's foot read.** s_10, s_30, s_210, s_290, s_410 and s_430 have big subjects and clean, warm palettes, and are close to the Geysir references. The Hallgrímskirkja model, the cut diagram and the 1930 street are good.
- **The report is honest.** Its measurements match mine exactly, and its weak spots are the right ones.

---

## 3. Issues

### Critical

None.

### Important

**I1. The warm seventy lose their glow in any chunk that does not start on a town shot.** (`kafli04/world.ts:129-130`, `reykjavik.ts:84`)

- **What's wrong:**
  - `update()` calls `mat("warmGlass", () => ({}))` on every frame.
  - `kmat` caches by key and ignores the factory once a key exists (`kit/batch.ts:24-28`).
  - On a page whose first frame is not a `kort`, `loft` or `gata` shot (row 1's bathroom, say), this call **creates** `k04:warmGlass` as an empty Lambert: white, with a black emissive.
  - When the town is later built (row 7), `buildTown` receives that empty material instead of its glowing one.
- **Proven on the commit** with a scratch test that runs `new World()`, then `update(1, 10)`, then `update(row 7)`:
  - order row 1 → row 7: warm-window material `#ffffff e=000000 i=2.6`, so no glow;
  - fresh page, row 7 first: `#ffe7a0 e=fff9aa i=2.6`, glowing.
- **Why it matters:**
  - Single-frame stills and regress can never show it, so it would surface only in 4.2's chunked renders.
  - It flips at chunk boundaries: the warm windows glow or not depending on where a chunk starts.
  - Rows 5, 7, 8 and 9 are affected; row 7's "glóir hlýr" depends on it.
  - It also breaks byte-equality between a still and the same frame in a chunk.
- **A second fault on the same line:** writing `emissiveIntensity` on a page-wide material once per World-frame is the Kafli 03 `thermalMaps` class. In a 7↔8 crossfade, both layers draw the last World's value.
- **Fix (about 8 lines):**
  - Build the material only in `buildTown`, and keep it on the town group (`g.userData.warmGlass`).
  - Set the intensity **per draw**: an `onBeforeRender` on the warm windows' merged mesh, reading this World's value from the group's `userData`, as `bad`/`eldhus` already do.
  - Delete the lookup in `world.ts`.
- **Add a test:**
  - `update(1)` then `update(row 7)` gives the same warm-glass parameters as a fresh `update(row 7)`;
  - two Worlds posed on rows 7 and 8 leave the shared material's intensity untouched outside a draw.
- **This must land before any 4.2 chunk render.**

**I2. `eldhus`'s pencil marks can't serve chapter 9 without editing the set.** (`eldhus.ts:18,49,188-189`; `eldhus-paint.ts:76`)

- **What's wrong:**
  - `marks: boolean` draws a fixed list (Kári, 2018–2025, 0.96–1.44 m).
  - The texture's cache key ignores the list it is given.
- **What chapter 9's Skotlisti needs:**
  - Sóley's marks beside Kári's, with hers higher last year (row 4) and her big jump (row 13);
  - a top mark labelled **PABBI** (row 14);
  - Sóley drawing Kári's new line live (row 3).
- **Why it matters:** the plan's rule is that a set is "never edited for a later chapter", and it is cheaper to shape this now than in Task 9.1.
- **Fix:**
  - `marks: false | Mark[]` with `Mark = { h: number; label: string; who?: "kari" | "soley" }`, where `label` is a year or "PABBI";
  - two pencil colours or columns;
  - the texture keyed by a hash of the list;
  - export a `DEFAULT_MARKS` and the jamb plane's frame (`MARKS_AT`), so a chapter can lay its live line on it.
- **Test:** the data changes only the marks texture.
- **Nit for 9.1:** `DOOR.h` is 2.05 m, but row 6's gag has a two-metre pabbi ducking under the frame. Either add an option or scale his card.

**I3. Row 9's pipe grows from Reykir toward the town; the Skotlisti says from the town to Reykir.** (`geo.ts:149`, `world.ts`/`setPipe`, `kafli04.world.test.ts:134`)

- **What's wrong:**
  - `PIPE_1943` starts at `REYKIR`, and `setPipe` draws the first share from index 0.
  - Row 9 says "teygir sig frá bænum upp í sveitina að Reykjum".
  - The test locks the reversed order.
- **Why it matters:** the beat is "bærinn leitar lengra", the town reaching out. It shows in s_190: the line hangs from Reykir's glow and stops in open country.
- **Fix:**
  - Reverse the path's points (Öskjuhlíð first).
  - Keep the steam and glow at Reykir: `cast.ts:147` chooses its end by name, so it needs no change.
  - Change the test to `pathAt(PIPE_1943, 1) ≈ REYKIR`.

**I4. The graded polar ground is copied twice instead of moved.** (`reykjavik.ts:34-52`, `brekka.ts:33-46`; source `kafli03/build.ts:43-62`)

- **What's wrong:** `buildLand` and `buildBrekka` repeat Kafli 03's `buildOk` mesh code: the graded rings, the fan and quad index, the normals, and the slope-fed vertex colour. That makes three copies of about 17 lines.
- **Why it matters:**
  - The plan says "Move code, never copy it."
  - Every outdoor world in chapters 5–10 needs this ground, so leaving it now means more copies later.
- **Fix:**
  - Add `gradedPolarGround({ centre, rMax, step: [min, k], na, height, colour, uvScale })` to `shared/kit/terrain.ts`, and use it in Kafli 04.
  - Switch Kafli 03 **after** its fix round 2 lands, proving its stills identical by `cmp`. It is being edited now, so don't move it in parallel.

### Minor

- **M1.** `k04:cable` is used with two colours, `#2b2a30` (`brekka.ts:169`) and `#2b2d34` (`virkjun.ts:208`). Whichever set is built first decides both. The visual effect is tiny, but it is a second break of order-independence. Rename one.
- **M2.** `grade.ts:233` still says "a third of the colour gone". After the look pass, saturation is 0.74–0.8.
- **M3.** The report's figures need correcting:
  - The 1930 town alone has **2,261 houses, 2.94 M vertices, 41 meshes**, and builds in 1.3 s. The "2,617 / 3.2 M" counts Akureyri's houses too.
  - The aerial smoke rises from about 20 % of the cold chimneys (`cast.ts:181`), not from "every cold chimney".
- **M4.** The second worker's reach arm crosses his face like a pole (`cast.ts:131-133`, s_50). The target is on the ground, beyond his reach. Aim it at a conduit's top or a shovel handle, or leave his hands down.
- **M5.** Helpers that duplicate others:
  - `fromCard` (`cast.ts:33-36`; `facePts` at `:28`) hard-codes `SU` (0.00216) and is the inverse of the now-shared `onCard`. Import `SU`, or move it beside `onCard` in `cards.ts`.
  - `facePts` and `fx.ts handOver` re-derive toon's internal head layout (`975 − 2.3·HH`). On the next touch, export the face anchors from `toon.ts`.
- **M6.** The churches cast blue shadow ghosts on the cut face (`virkjun.ts:90,122`; s_350). Turn off the churches' `castShadow`.
- **M7.** The sky shows below the cake slice (`CUT.bottom −560`, `virkjun.ts:78`; s_330 and s_350 bottom band). Deepen it to about −900, or frame above it.
- **M8.** `SPOTS` has no seats. Chapter 8's kids sit at the table, and chapter 9's row 18 seats the family. Add `chairs: 2 | 4`, or seat spots.
- **M9.** The rooms' key is relative to the camera and comes from beside the lens (`KEYS.bad/eldhus` az 120). So rooms with the window in frame are lit from the front, not keyed by the window, and the brief asked for "a window key and shadows". In 4.2, set a per-shot `sunAz` from the window's side.
- **M10.** The smoke-dimmed key (`stateOf.sun`, passed through `applyLook`) writes the page-global look uniforms per World-frame. That is the established contract in every chapter, but in 4.2 don't crossfade a dimmed smoke shot into an undimmed one.

### Performance (asked)

**Acceptable as built. Instancing is not needed.**
- **Draw calls are not the problem.** `Batch` already merges the town into 41 meshes.
- **The cost is vertex throughput under SwiftShader.** Each frame pushes about 2.94 M non-indexed vertices through three passes (shadow, ink, main). The attributes take about 94 MB per World, twice that during a crossfade between town shots.
- **It fits the frame budget.** A still takes about 12 s at scale 0.5, well inside the 240 s frame timeout.
- **Recommendation, folded into T1's fix:** a low-detail house variant for the `kort` and `loft` sets (a box, a roof prism and a chimney, about 100 vertices). It would cut the town's vertices about 15× and draw cleaner roof shapes at the distances where windows and sills only alias. Keep the detailed houses within about 300 m of the street camera.

### File sizes

Every new file is ≤ 272 lines. `toon.ts` is 1294 (+8, opt-in). Some lines are 250–350 characters long.

---

## 4. Readiness table (Ruling 20)

Scores are for the record, judged against the pilot refs (50, 360, 2147, 2470), Geysir 100 and 800, and `look-reference.webp`.

| still | row | score | readiness | 4.2 framing, or the world must-fixes |
|---|---|---|---|---|
| s_10 | 1 | 6 | **YES WITH** | Lens 1.15 m high, about 1.1 m from Sóley, 25–30° off the shower's axis from the room side; fov 42; focus on her face. Head and torso ≈ 55–60 % of frame height. Her hand in the stream in the right third, with the whole stream (head → tray) in frame. The inked steam cloud as the top 15–20 % only; keep the riser from cutting the frame in two. Cast tweak: soft steam opacity ≥ 0.7 near the head. |
| s_30 | 2 | 6 | **YES WITH** (+ small cast) | Lens 1.25 m, 1.0 m from the sink on Kári's open side; fov 40; focus on his nose. Kári 3/4, leaning into the stream: card about 0.15 m nearer the basin, larger head tilt. Nose and stream in the same third, smell lines bridging them; his head ≈ 30–35 % of frame height; window in the top quarter. |
| s_50 | 3 | 4 | **NO** | **World (W-L):** (1) The hot water visible: the stream ribbon at bank level (≤ 0.05 m below, not 0.23), 1.6–2.4 m wide, a light turquoise that survives the sepia (≈ `#8fd0c8`, a pale rim); the pool's water raised to its stone ring. (2) No ink on the meadow's soft channel folds beyond about 10 m; today they read as contour lines. (3) The conduit sections toned to warm grey (≈ `#a8a398`, darker ends), so they don't glare. (4) M4. **Then 4.2:** lens 2.5–3 m high on the far bank, across the steaming water to the tubs and the women; steam columns over the water filling the middle band; washhouse at one edge; the trench saved for row 5's lead-in. |
| s_70 | 4 | 4.5 | **NO** | **World:** W-L, plus the woman's hand into the tub's water (a dipped cloth). **Then 4.2:** lens 1.6 m, 3/4 over the tub; the woman ≥ 40 % of frame height; the second woman whole in frame behind her; the steaming stream as the background band. |
| s_90 | 5 | 4 | **NO** | **World:** T1, the houses read as black beetles. **Then 4.2:** camera 1.2–1.5 km up on the springs' east side, about 50–55° down; fov 38. The springs' steam in the bottom third, the school's glow in the top third, the line drawn between them; sea ≤ 15 %; DOF band along the line. |
| s_110 | 6 | 5.5 | **YES WITH** (+ H1) | Lens 1.45–1.5 m, 1.5 m from the radiator, about 20° above its top, so its top and depth read as a block and the palms on it show; fov 40; focus on the faces. Faces in the upper half (each ≥ 12 % of frame height); radiator in the lower third; window view in the top corners; no floor. |
| s_130 | 7 | 5.5 | **YES WITH** (after I1; T1's values help) | Camera 120–160 m up, about 700 m from the school, about 25° down; fov 35. The town fills 50–60 % of the frame, with the warm knot at the centre and the school's tower as its anchor. Esja and the bay ≤ 20 % at the top; no empty foreground meadow. Tone the halo cards down so the warm paint and windows carry the knot. |
| s_150 | 8 | 4.5 | **NO** | **World:** T2, smoke that rises and a sky that dims. **Then 4.2:** s_130's framing, a little higher (about 200 m), with the plumes rising against the bay. |
| s_170 | 8 | 5.5 | **YES WITH** (+ T2 colour) | Lens 1.3–1.5 m on the street; fov 44. Two or three coughers in the middle third, the nearest ≥ 30 % of frame height. Chimneys and plumes in the top third against a smog-dark sky; no cream clouds under the smog. |
| s_190 | 9 | 4 | **NO** | **World:** I3 (direction) and T1 (the town as a readable patch with the school's glow where the line starts). **Then 4.2:** a high oblique from the south-west, camera 4–5 km up, about 45° down; fov 40. The town bottom-left, Reykir's steam top-right, the line growing between them; sky plus haze ≤ 15 % (today the pale share is 0.27). |
| s_210 | 11 | 6 | **YES WITH** | Lens 0.95 m, 0.9 m in front of her and to the side, looking up about 20°; fov 46. Her face ≈ 40 % of the frame with the hand at her nose clear; the shower head in the top third; the steam cloud cropped at the top edge, never over her head. |
| s_230 | 15 | 5.5 | **YES WITH** (+ small cast) | Cast: the magician's pose, with one hand raised beside the face, two fingertips up at mouth height, and the breath going over them; the other hand on the lever (off). Lens 1.2 m; fov 40; head 35–40 % of height; tap in frame. |
| s_250 | 18 | 5 | **YES WITH** | Reject the profile staging. Lens 6–8 m ahead of her along the road, 2 m to the uphill side, 1.6 m high, looking back and down, so the bike is 30–40° off head-on and her card sits on it; fov 40. Sóley and the bike ≥ 35 % of frame height; the slope falling to the shore town and the fjord below her shoulders. Optional world: steepen the top 150 m from about 6 % to 10–12 %, so "löng brekka" reads. |
| s_270 | 19 | 4 | **NO** | **World (H1):** (1) The calliper in dark gun-metal (≈ `#4a4e56`, a bright edge line), with the pads visible on the rim. (2) The mudguard and fork not white, so the calliper separates from them. (3) Motion: spokes as a soft blurred disc or radial streaks while rolling, and a few speed lines. (4) A heat glow on the rim under the pads. Optional: a gloved hand on the lever at the top edge. **Then 4.2:** lens 0.5 m, 0.5 m from the calliper, side 3/4; fov 34; calliper and pads at the centre, the road streaking behind. |
| s_290 | 20 | 6.5 | **YES WITH** | Lens 1.0 m, 2.4 m from the front wheel, 3/4; fov 42. The thermometer beside the wheel, not over it; the shimmer above the calliper at the centre; Sóley ≥ 40 % of frame height, looking at the brake. |
| s_310 | 24 | 4 | **NO** | **World:** (1) V1: the shaded canyon wall is navy, (59, 62, 92) against the lit side's (105, 90, 66). (2) The lake is a uniform saturated cyan sheet (25, 156, 221). It needs shores and the plateau around it, a deeper and less saturated blue with a light shore band, and Brúarjökull's white dome in view. (3) The dam as grey rockfill with an inked crest road, and a scale cue such as a truck on the crest. **Then 4.2:** high 3/4 from downstream and to one side (camera about 600 m up, 2 km out); fov 40. The dam's crest across the lower-middle third, the lake receding to the glacier at the top; canyon ≤ 25 % of the frame. |
| s_330 | 26 | 5.5 | **YES WITH** | Lens at the shaft's mid-height; fov 40. No sky below the slice (M7). Show enough of the lake's surface receding at the top left that it reads as a lake. Shaft at the centre; the ground band on top ≤ 10 %. |
| s_350 | 27 | 5 | **YES WITH** (+ M6) | No church shadows on the cut. Then s_330's framing, with the churches in the right half and the shaft's top showing above the fifth. Leave the top right free for Kári's inset (`shock`). |
| s_370 | 28 | 5 | **NO** | **World:** V1. The `evening` preset's blue shade turns the hall's grey rock violet, (65, 59, 101). Give the hall a warm interior light of its own, for example an opt-in Kafli 04 `hall` preset with lit ≈ [1.3, 1.15, 0.95] and shade ≈ [0.42, 0.40, 0.40], plus lamp pools on the walls. Don't change `evening`, which Kafli 03 freezes. **Then 4.2:** down the hall's length from its end (camera about 8 m up); fov 45; the wheel pit in the lower half; the cables with their pulses running to the portal at the far end in the top third. |
| s_390 | 30 | 5 | **YES WITH** (+ two small world tweaks) | Tweaks: (1) the upper wall in a mid value (dusty blue or terracotta), so white steam reads (pale share today 0.56); (2) the clear mirror painted with a reflection, so the misting reads. Framing: lens 1.3 m from the room's far side; fov 48; window and mirror both in frame; the steam rolling from the shower toward and out of the open window across the top half. |
| s_410 | 31 | 6 | **YES WITH** | Lens 1.2 m, 1.8 m back; fov 42. Tap, new stream and her hand on the lever in the centre third; both faces ≥ 12 % of frame height; table corner out of frame. |
| s_430 | 32 | 6.5 | **YES WITH** | A tighter two-shot: lens 1.2 m, 1.4 m back; fov 40. Each head ≈ 25 % of frame height; smell lines between them; end on "allt". |

**Mean ≈ 5.15.**
- **14 YES WITH:** six of them carry small, named cast or world tweaks.
- **8 NO:** s_50, s_70, s_90, s_150, s_190, s_270, s_310 and s_370.

---

## 5. Cross-cutting problems

**T1. The 1930 town at map and aerial distance reads as black dots.** (s_90, s_190, s_150; s_130 holds)
- **The causes:**
  - the cold roofs are near-black (`ROOFS_1930` luma about 0.25–0.3, `geo.ts:88`);
  - the full ink on every house out to 4 km (`FAR_INK.kort` `fadeNear 4000`, `world.ts:48`) turns each 8 m house into a 2–4 px blob;
  - at that size the windows and sills only alias.
- **Fix:**
  - an aerial LOD house (box, roof prism, chimney; see Performance);
  - cold roofs in mid grey-brown (luma 0.45–0.55), walls kept pale;
  - no ink on houses beyond about 1.5 km;
  - the warm seventy's roofs and walls a step brighter.

  The town then reads as a pale patch of roofs on street lines, with a warm knot.

**T2. Coal smoke doesn't rise, and the sun doesn't dim.** (s_150, s_170)
- **What's wrong:**
  - The inked plum puffs (`fxPuff` tone 0, `#5d5462`) sit at roof height (`cast.ts:181-186`) and read as trees or a far cloud bank. The flat layer (`cast.ts:188-192`) shows as a wall at the back.
  - `stateOf.sun` dims only the key's `lit`. The sky, fog and clouds stay blue and cream, so "sólin dofnar" doesn't read.
- **Fix:**
  - **Plumes:** a dark smoke column per chimney, made like `fxSteamCol` but near-black brown-grey (≈ `#2e2a2a`), soft with no ink, leaning downwind and rising 5–8× a house's height.
  - **The layer:** a soft, semi-transparent smog sheet *above* the roofs over the whole town.
  - **The light:** in `update`, lerp `LOOK.fortid`'s sky stops, the fog and the cloud palette toward brown-grey (≈ `#5a5048`) by `st.smoke`.

**V1 (again). Blue-biased shade on neutral ground.** (s_310 canyon wall, s_370 hall walls, s_350 church shadows)
- **The presets' shade, as blue against red:**

  | preset | shade | b/r |
  |---|---|---|
  | `clearday` | [0.43, 0.44, 0.55] (`lights.ts:114`) | 1.28 |
  | `evening` | [0.26, 0.26, 0.48] | 1.85 |
  | `fortid` | [0.45, 0.44, 0.52] | 1.16 (borderline) |

- **This is the same cause as Kafli 03's V1**, and the same rule applies: on neutral ground, keep the shade's blue bias ≤ about 10 %.
- **Fix:**
  - `clearday` shade ≈ [0.46, 0.46, 0.51], lift ≈ [0.04, 0.04, 0.06]. Kafli 02 also uses `clearday` and is not finished: re-render its sheet. Make it **one** shared change, together with the `warmday` change in Task 3.1's fix round 2.
  - The hall gets its own warm interior light (s_370).
  - `fortid` shade toward [0.46, 0.45, 0.49].

**H1. Hot metal reads white and cold.** (s_110 radiator, s_270 calliper)
- **What's wrong:** pale metal with ink outlines (`skoli.ts:74` `iron #d8d2c4`, `brekka.ts:162` `caliper #c9ced6`) reads as a picket fence and as a plastic bracket. Neither reads as hot.
- **Fix:** both in a mid-dark metal with a bright edge, and as they heat, an orange heat tint or glow *on the metal* (radiator columns, the rim under the pads), not only shimmer cards behind them.

**W-L (one scene, two stills): Þvottalaugar's hot water is hidden** (s_50, s_70; detail in the table).

---

## 6. Assessment

**Task quality: Needs fixes.**
- **I1** (the warm-glass order defect and its write on a shared material; about 8 lines plus a test) **must land before any 4.2 chunk render.**
- **I2** (the `eldhus` marks API), **I3** (row 9's direction) and **I4** (the copied polar ground) are small.
- **The rest is clean:** tests came first, regress is identical by `cmp`, the moves are pure, the sepia is opt-in with the fingerprint intact, the rooms follow the per-draw pattern, and vitest and both `tsc` runs pass on the commit.

**World: a world round is needed (round 1 of 3).**

The must-fix list:
1. **T1:** the aerial LOD houses, roof values and ink at distance.
2. **T2:** the smoke columns, the smog sheet, and the sky dimmed by smoke.
3. **V1:** `clearday` shade, coordinated with Kafli 02 and Task 3.1's fix round 2; the hall's own warm light.
4. **H1:** the radiator and the calliper; motion on the wheel.
5. **W-L:** the Þvottalaugar water at bank level, and less ink on the meadow.
6. **s_310:** the lake, the glacier in view, the dam's material, a scale cue.
7. **I3**, and the small tweaks named in the table: M6, M7, s_390's wall and mirror, s_230's and s_30's poses.

After that round, every scene should be YES WITH. The ≥ 7 per-shot gate belongs to 4.2, with the cameras named above.

**Note for the controller.** Task 3.1's fix round 2 is editing the shared presets right now. Fold Kafli 04's `clearday` V1 change into the same shared pass, or sequence it after that round. Don't run them in parallel.

**I1's probe, to reproduce:** in a vitest file, run `fakeCanvas()`, then `const w = new World()`, `w.update(1, 10, cam, scene)` and `w.update(id7, SHOTS[id7-1].a + 10, cam, scene)`. Then read the `"warm"` group's materials. With row 1 first, the window material has a black emissive; with row 7 first, it glows.
