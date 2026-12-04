# Task 6.1 review 1: Kafli 06 world (4d5c8f7..21479ae)

**Verdict:**
- **Task quality: Needs fixes.** Two Important issues, both small; no Critical.
  - **I1** is the 5.1-I1 class (GPU uniform caching). The pump's per-draw darkening shares `k06:cableBlack` with two unhooked cables. It is live in row 8, but invisible today because the cables are near-black. The shared guard from 43ef3bb fails on it.
  - **I2** is a motion defect the stills can't show. The plant's steam puffs rise on a sawtooth with no fade, so about four puffs a second jump back down. The same layout stacks the puffs into a lattice.
- **World: one NO (`s_30`, the cut).** The other 16 stills are YES (1) or YES WITH named 6.2 framing (15). Mean score ≈ 5.85; Kafli 05's first pass was ≈ 5.7.
  - No full world round is needed. Four small items (O1–O4, section 6) make every scene YES or YES WITH.
  - Because O1 and O2 touch the shared guard and a shared move, my recommendation is a short 6.1 fix round, as Ruling 24 did for Kafli 05. The rest can open 6.2.

**The recipe is followed closely:**
- tests came first;
- regress is byte-identical and Kafli 02–05 stills are `cmp`-identical;
- the `fxSparkle` move is pure;
- the `toon.ts` opt-ins are inert for every existing caller;
- `eldhus` is reused through its option object with no edit;
- the daylight pack is opted in through the shared helper.

The kitchen is the chapter's strongest set. The Hellisheiði cast reads well: hard hats, vests, gloves and faces. The weak points are all on the heath and in the cut:
- the cut's pores read as buttons;
- the steam is a lattice of cotton balls;
- the moss reads as a yellow-green lawn rather than mossy lava.

---

## Method

- **The diff.** I read every file at the commit (`git show 21479ae:<path>`; the export below) and the shared diff `git diff 4d5c8f7 21479ae -- src/shared src/kaflar/kafli04 src/Root.tsx src/kaflar/registry.ts`. The package `review-4d5c8f7..21479ae.diff` covers the same 20 files.
- **Tests on an export of 21479ae** (`…/scratchpad/r61/`, `node_modules` symlinked):
  - `vitest run`: **34 files, 307/307 pass**;
  - `tsc --noEmit` and `tsc --noEmit -p tests`: both clean;
  - `pytest`: 128 passed, 2 skipped, 1 xfailed, with `test_take_responses_are_not_committed` deselected because it needs `.git`. That makes **129 / 2 / 1**, as reported.
  - `tools/still_check.py out/k6w/s_*.jpg`: exit 0, luma 0.379–0.675.
- **Per-draw probes** in the export (since deleted):
  1. **By hand.** I posed one World on every sampler shot, grouped the *visible* meshes by material, and listed every material that some mesh hooks and another uses unhooked. For those I also recorded frustum membership and view depth.
  2. **The committed shared guard.** I ran `perDrawGaps` (`tests/helpers/perDraw.ts`, byte-identical to 43ef3bb's) on a World with every set built.

  Both find exactly one gap (I1).
- **Regress.** `cmp` of `out/regress/*` against `tests/fixtures/regress/*` gives **11/11 identical**. The outputs were written 10:31:54–10:32:31, after the 10:31:32 commit.
- **Kafli 02–05.** `cmp` of the implementer's `scratchpad/k6base/base/` against `new/` gives **14/14 identical**:
  - `base` was rendered 03:04–03:06 from a `git archive` of 4d5c8f7;
  - `new` was rendered 10:28–10:30 from the 6.1 tree.

  The Kafli 04 kitchen stills `s_410` and `s_430`, and `s_30` and `s_230`, are also identical to the approved `out/k4w/`. Task 5.1's fix-round edits started at 10:37, after all of this.
- **Timing.**
  - `t61/red-1.txt` (03:06:14) shows the RED run. `toon.ts` was next modified at 03:06:30, and the Kafli 06 files later still.
  - The stills `out/k6w` were written 10:25–10:27. `cast.ts` and `sneid.ts` were last edited at 10:31:01.
  - `s_10` and `s_330`, re-rendered after the commit (`t61/post/`), are `cmp`-identical to `out/k6w`.
  - `s_30` (the only still `sneid.ts` affects) was not re-rendered after that edit. The report calls the edit import-only. This is low risk.
- **The stills.**
  - All 17 viewed at full size, plus the sheet.
  - Crops: the wellhead and plant (`s_10`), the lamp (`s_70`), a pore (`s_30`), the crust (`s_110`), the stone (`s_290`) and the cheer (`s_190`).
  - A phone-width sheet.
  - `stats.py`, `haze.py` and `magenta.py`: my numbers equal the report's to the third decimal.
  - Colour samples of the moss against Geysir's grass, of the lamp and its glow, and of `s_50`'s violet.
  - Compared against the pilot refs (`tests/fixtures/regress/Kafli01/*`), the Geysir refs and `docs/natturufraedi/look-reference.webp`.

---

## 1. Spec compliance

### Recipe W

| Item | Status | Where / evidence |
|---|---|---|
| Tests written first | ✅ | `t61/red-1.txt` (03:06:14): both Kafli 06 test files fail with "Cannot find module …/kafli06/story"; the toon tests fail on 0 hard-hat and 0 vest fills. `toon.ts` changes 16 s later. |
| Sampler | ✅ | `story.ts:34-71`: 17 shots × 20 frames, TOTAL 340, one per 3D row whose world differs and per era (2012 / 2013 / today). Contiguity is tested at `kafli06.world.test.ts:31-39`. |
| Every 3D scene present and `is3D` | ✅ | The test parses all 31 Skotlisti rows into `{bord, eldhus, hellisheidi}`, and each 3D scene has an `is3D` shot (`test:40-49`; `story.ts:115`). Rows 1, 2, 6–9, 12–14, 16, 18, 21, 25, 28, 30 and 31 are each covered (`test:50-57`). The `bord` rows are 6.2's boards. |
| Determinism | ✅ | 10 builders are digested twice (`test:104-110`), and the seeded ones change with the seed (`:111-113`). Sets are built lazily, but every one is keyed by name and seed and built from pure geometry, so build order can't change materials (`world.ts:79-96`). |
| Registration | ✅ | `Root.tsx:9,21`; `registry.ts:9,34` (CUES `[]` until 6.2). |
| Shared base | ✅ | `ChapterFilm` (`Kafli06.tsx`). `applyLook`, `skyDome`, `cloudCard`, `placeClouds`, `shotSun`, `lightRig` and `aimSun` (`world.ts:16,134-142`). `camera` and `timeline` (`story.ts:11-12`). `gradedPolarGround` (`heidi.ts:58`). `vnoise` (`geo.ts:12`). `withMacro` with `DAYLIGHT_FADE` and `budgetMacroTex` (`heidi.ts:50`, `paint.ts:41-50`). The moved steam helpers `fxPuff`, `fxSteamCol` and `fxSteamWisp` (`cast.ts:15`). `facePts`, `handOn` and `fromCard`. `key("06", …)` through `mat()` (`heidi.ts:18`) and `K()` (`paint.ts:11`). Not reused: Kafli 01's `inkPx` and `plume` (M1, I2). |
| Daylight opt-in through `tests/helpers/daylight.ts` | ✅ | `kafli06.world.test.ts:214-217`. The outdoor keys are tested at `:70-79`: \|az\| 100–130 and el 22–32, the wide shot at el 16, and row 8 an explicit exception. Fog far reaches the horizon (`world.ts:35`), with far ink per framing (`:40`). |
| Regress | ✅ | 11/11 identical by `cmp`; the outputs were kept and postdate the commit. |
| Kafli 02–05 | ✅ | 14/14 identical by `cmp`. |

### The shared moves and opt-ins (54fd51b)

| Change | Status | Evidence |
|---|---|---|
| `fxSparkle` → `shared/look/fx.ts:169-174` | ✅ pure | The body is byte-identical. `kafli04/fx.ts:50` re-exports it, and `shared-moves-k6.test.ts` checks identity. Kafli 04 `s_230` (the sparkle) is `cmp`-identical. |
| `toon.ts` `hat: "hardhat"` (`:498-504`) | ✅ inert when unset | It is a new `else if` branch. No other chapter uses `"hardhat"` (grep). The `brim` logic at `:936`/`:1126` treats it like any brimmed hat, which only matters for Kafli 06. |
| `toon.ts` `Outfit.vest` (`:43-45`, `:808-814`) | ✅ inert when unset | It sits behind `if (o.vest)`. The test's "unset = same calls" is trivially true. The real proof is regress plus the 14 `cmp`s. |
| Nothing copied | ⚠️ one near-copy | `cast.ts:27-30` `inkFor` re-implements Kafli 01's `inkPx` (`kafli01/cast.ts:51-54`): the same constant-on-screen ink width with different constants. See M1 and I2. |

### The shared `eldhus` reuse

✅ It goes through options, with no in-place edit (the diff doesn't touch `shared/sets/eldhus*.ts`).
- `world.ts:90`: `{ table: "sodavatn", view: "sumar", marks: false, stove: false }`.
- The chapter hides the set's own `glass`, `blocks` and `bottle` per row on its own World's objects (`world.ts:129`). The two-World test is at `crossfade.test.ts:91-96`.
- The chapter's props are a separate group in the set's frame (`props.ts`).
- Kafli 04's kitchen stills are `cmp`-identical.

**Note:** the chapter stands its kids on its own `SPOT` and `KITCHEN` points, not on the set's `SPOTS`. Those name the sink, cooker, table end and door; nothing behind the table fits rows 12–25. That is acceptable.

**The block box in front of a kid (rows 14, 18 and 25): this is 6.2 staging, not a set option.**
- The set's box spans x 0.85–1.10 and z 0.55–0.73 at table height (`eldhus.ts:187`). The chapter stands Kári and Sóley at x 0.98–1.02, z 0.22, directly behind it.
- Both fixes are chapter-local, and no set option is needed:
  - (a) add `blocks` to the per-row hide list at `world.ts:129` for rows 14, 18 and 25. The chapter's own `tipBox` replaces it in row 21 anyway, at the same spot.
  - (b) stand the kid at the table's right end (x ≈ 1.18–1.22).
- An opt-in `tableAt`-style layout option would be speculative work on a set three chapters share.

### Each Skotlisti row's world element

| Row | Element | Status |
|---|---|---|
| 1 (heidi) | plant on the heath, steam billows, grey gas drifting to the borehole and sinking in | ✅ All are present. The gas reads as smoke *rising from* the wellhead in a still. In motion it travels in (`cast.ts:51-59`); the framing is in section 4. The steam: I2. The moss: X2. |
| 1 (sneid) | descend into the cut; white crystals grow in porous rock | ❌ partly. The crystals grow, but the rock doesn't read as rock (W1, `s_30` NO). |
| 2 | hard hats and vests at the wellhead in thin snow; `stern` | ✅ The valve-wheel reach is hidden behind his body from the sampler lens (framing). |
| 6 | the gauge needle falls; the red lamp blinks on the control box; `nervous` | ✅ The needle reads. The lamp washes out to pale salmon (M5). The second scientist is out of frame. |
| 7 | small crane winds up a long cable; the pump comes out of the wellhead; people at a safe distance | ✅ The reel turns with the haul (`holur.ts:153`). |
| 8 | close: the pump hangs in the crane, in shadow | ✅ but see I1 for the per-draw darkening. |
| 9 | light falls on the white crust; a gloved scientist breaks off a flake; `shock` | ✅ |
| 12 | Kári imagines himself with a long white beard waiting at a borehole; `dazed` | ✅ The beard is on Kári (row 13's "skeggið hverfur af Kára" needs it) and in the thought bubble. |
| 13 | bags labelled 7. BEKKUR / 8. BEKKUR drop; the beard gone; Sóley `grin` | ✅ |
| 14 | Kári lifts a glass of ice; `grin` | ✅ |
| 16 | ice in a saucer melts to a puddle | ✅ |
| 18 | Sóley lays a white crystal stone beside the glass; `stern` | ✅ Her hand is hidden behind the set's block box (staging). |
| 21 | Sóley tips a box of colourful blocks; `smile` | ✅ |
| 25 | Kári opens the soda bottle, it fizzes; `laugh` | ✅ |
| 28 | today: the plant and domed well houses on the lava | ✅ The domes are right for Carbfix. "On the lava": X2. |
| 30 | the crusted pump in the crane; the scientists in a ring; `whistle` | ✅ They stand in a line from the sampler lens (framing). |
| 31 | high fives, cheering, a pat on the pump; `relief_open` | ✅ The high five hides behind the pump from the sampler lens (framing). |
| Safety line | everyone on the site in a hard hat and a high-visibility vest; no one touches hot pipes | ✅ All four `SCI` outfits wear both (`cast.ts:63-68`). Only the cold injection wellhead and the pump are touched. |

### The staging choices

- **The plant pulled in from ~3 km to ~750 m: accepted.**
  - It is the Kafli 03 Langjökull precedent, stated in `geo.ts:8-9` and pinned at 700–2000 m by `test:135-144`.
  - The geography is otherwise right: the plant north-east of the wells, Skarðsmýrarfjall north of it, Hengill beyond.
  - It is what makes row 1's wide shot hold plant, steam and wellhead in one frame.
- **Row 1's separate cut set reached by a match cut: accepted, with conditions.**
  - The shared `wellhead()` (`holur.ts:30-50`, used by `sneid.ts:69`) makes a true match cut possible.
  - **Conditions:**
    - Both sides of the cut must be a close, steep view of the wellhead. The slab is only 46 × 70 m, with empty space behind it, so no wide or level view of its top is possible.
    - Fix `CLIP.sneid` far (M3) before any key shows sky.
    - The descent must stay within the face's width.
  - 6.2's cut boards (rows 3, 4, 15, 26 and 27) should reuse this set's palette (grey basalt, teal water, white crystals) so the 3D cut and the boards read as one place.
- **Row 8's backlit exception: accepted as a look choice.**
  - "Í skugga" followed by "Ljósið fellur á dæluna" is the Skotlisti's own beat.
  - The exception is explicit and tested (`test:73,78`).
  - The key and the shade are per World, so 8 ↔ 9 is crossfade-safe *between* Worlds.
  - **Within** a World, the darkening hook falls into the 5.1-I1 class through `cableBlack` (I1).
  - A cut on "Hvítur" is the better grammar than ramping `shade` within one shot, since the key can't change inside a shot.
- **The scientists' expressions follow the Skotlisti: accepted.**
  - The brief's `nervous, shock, grin` is the Skotlisti's header example list. `grin` there belongs to Sóley (row 13) and Kári (row 14).
  - The scientists' rows give `stern`, `nervous`, `shock`, `whistle` and `relief_open` (`geo.ts:198-214`, tested `:185-200`).
  - **Log as deviations (M10):** row 7's `curious` (the Skotlisti says "–") and row 13's Kári `curious` (he must be on screen for the beard to vanish).
- **`hellisheidi` stays chapter-local: accepted.** No other Skotlisti names it: grep of `handrit/kafli-0[7-9].md` and `kafli-10.md` (Svið lines: `nott`, `hlid`, `eldhus`, `myrkvi`, …). The plan's rule is that `shared/sets/` is for sets a later chapter reuses.

---

## 2. Strengths

- **The kitchen rows are the best character stills of the series' world tasks so far.**
  - The bearded Kári with spiral eyes and a thought bubble of himself at a wellhead (`s_210`).
  - The labelled school bags (`s_230`).
  - Kári's grin with the glass of ice (`s_250`, the best still here).
  - The tipped blocks with studs (`s_310`).

  They are clear, warm and on the look reference's palette.
- **The work clothes are a clean, reusable opt-in.** The hard hat and vest read at phone width, and the four outfits are distinct (moustache, braids, glasses, colours). The toon change is 17 lines behind two guards.
- **The world contract is rich and tested:**
  - flat pads (tested to 6 cm);
  - pipes on supports with expansion arches;
  - the crane's tip over the well;
  - a monotone haul from inside the casing to clear of it;
  - deterministic, non-overlapping pores with monotone crystal growth;
  - eras through one `groupsOf` switch (`world.ts:47-54`);
  - the 2012 heath proven to be the same land under snow (`test:114-121`).
- **Everything that changes per frame is per World:**
  - the pump, hook, cable and reel;
  - the needle;
  - the crystals as instance matrices;
  - the props;
  - the visibility of the set's items.

  The two per-draw writes have two-World tests. Kafli 06 has no 3D-to-3D light change: Hellisheiði is all `clearday`, the kitchen all `day`, and boards sit between the scenes. So the X1 contract (light changes are cuts) costs 6.2 nothing here.
- **Disciplined measurement.** The outdoor shots are neutral to cool (R−B −0.21 to +0.00), with low mud and busyness 0.028–0.042. The `pale` share is explained by steam, snow and gravel, not haze. That checks out against the frames.
- **The report is accurate.** Every number matches mine. Its "likeliest objections" name the real weak points (buttons, steam, meadow, block box).

---

## 3. Issues

### Critical

None.

### Important

**I1. The pump's per-draw darkening shares `k06:cableBlack` with two unhooked cables (the 5.1-I1 class).**

Where:
- `holur.ts:139` (the pump's taped cable, `cableBlack`);
- `holur.ts:163-168` (`maeliPerDraw` hooks every pump mesh);
- `holur.ts:100` (the control box's power cable, `cableBlack`, unhooked);
- `holur.ts:117` (the crane's hanging `cable`, `cableBlack`, unhooked).

The reel is *not* involved. Its drum uses its own key, `reelCable` (`holur.ts:105`).

**What's wrong.** three r170 sorts opaque draws by `material.id` and then by depth, and uploads a material's uniforms only when the material changes.
- So the three `cableBlack` meshes draw back to back, and all get the colour that the first one's `onBeforeRender` left on the JS material.
- My probe of the posed sampler (view depth of each user's bounding-sphere centre):

| Row | Pump's cable (hooked) | Power cable | Crane cable | All in frustum? |
|---|---|---|---|---|
| 7 | z 15.25 | z 16.56 | z 15.20 | yes |
| 8 | z 2.66 | z 3.14 | z 3.44 | yes |
| 9 | z 3.58 | z 4.68 | z 3.56 | yes |
| 30 / 31 | z 6.19 | z 6.97 | z 6.10 / 6.13 | yes |

- **Row 8 (shade 1) is live.** The pump's cable sorts first, so the power cable and the crane cable draw darkened (×0.38).
- In any framing where the crane cable sorts first, the pump's own cable draws undarkened.
- The committed guard `perDrawGaps` lists exactly this one gap:
  - hooked: `maeli-sumar/pump`, `maeli-vetur/pump`;
  - unhooked: `maeli-sumar/(power cable)`, `maeli-sumar/cable` and the `vetur` twins.

**Why it matters:**
- **Visually, nothing today:** `#26232a` darkened is still near-black.
- But it breaks the contract the guard now enforces. Kafli 06 isn't yet in the guard's callers; the 5.1 fix round added Kafli 03 and 04.
- Any later recolour (a yellow or orange cable, say) makes it visible in rows 8 and 9 and flips with framing.
- `crossfade.test.ts:5-6` claims the test "draws their meshes as the renderer would". It calls the hooks by hand, so it can't see this (M2).

**Fix (two lines plus a test):**
- Give the pump's taped cable its own key, e.g. `mat("pumpCable", () => ({ color: "#26232a" }))` at `holur.ts:139`. Every pump material is then used only by hooked pump meshes.
  - Alternatively, skip the hook for the cable in `maeliPerDraw`. Darkening black is invisible anyway.
- In `kafli06.crossfade.test.ts`, call `expectPerDrawSafe(world.root, …)` from `tests/helpers/perDraw.ts` on a World posed on every sampler shot. Its RED is today's commit.

The other per-draw materials are clean (full list in section 5, X3).

**I2. The plant's steam pops in motion, and stacks into a lattice in the stills.**

Where: `cast.ts:34-43` (`steam`), especially `:39` and `:41`.

**What's wrong:**
- Each of the 60 puffs (10 stacks × 6) sits at `up = 16 + 36·i + rise` with `rise = (t·2.2 + 9·hh) % 34`: a sawtooth.
  - At 2.2 m/s each puff wraps every 15.5 s and jumps 34·`sc` m back down.
  - Its opacity (`1.05 − 0.09·i`) doesn't fade with `rise`.
  - So the bank pops about **four times a second** somewhere: 60 / 15.5. At 750 m a 34 m jump is about 6 % of frame height.
  - The 20-frame sampler hides it; every 6.2 shot with the plant in frame (rows 1, 2, 6, 7, 28) would show it.
- **The lattice.** Every stack uses the same `i` heights, drift `(7i + 4i²)` and size `(10 + 7i)`. So 8 identical columns sit 22 m apart in rows: the "stacked row of cartoon clouds" the report itself names (`s_10`, `s_50`, `s_70`, `s_90`, `s_150`).
  - This is the "periodic lattice" and "flat steam" from the daylight failure list.

**Why it matters:** the plant's steam is in the hook's first frame, and it is the set's identity: "hvítir gufubólstrar".

**Fix:**
- **Move Kafli 01's `plume` and `inkPx`** (`kafli01/cast.ts:51-72`) to the shared cast or effects module on this first reuse, as the plan requires: "move, never copy". Drive the plant's steam with it: a few plumes, not one per stack. For example:
  - one merged plume from the 8 fan stacks and one from the silencers;
  - `n` about 10–14 each;
  - `size` growing with `u`;
  - per-puff spread and lean from `hh`;
  - puffs sorted back to front;
  - opacity fading near the top, so the wrap is invisible.
- **Drop `inkFor`** (M1).
- Regress proves Kafli 01 unchanged.
- If the move is deferred, at minimum:
  - fade each puff in over its first ~15 % of `rise` and out over its last ~25 %;
  - give each stack its own phase, rate (±20 %), size (±25 %) and drift;
  - merge neighbouring stacks' upper puffs into fewer, larger masses.

### Minor

- **M1.** `cast.ts:27-30` `inkFor` re-implements Kafli 01's `inkPx` (`kafli01/cast.ts:51-54`): the same idea, a constant on-screen ink width, with different constants. Move `inkPx` to shared on this reuse, as part of I2's fix.
- **M2.** `kafli06.crossfade.test.ts:5-6` says each test "draws their meshes as the renderer would". It calls `onBeforeRender` and `onAfterRender` by hand, so it can't see GPU uniform caching (5.1's M6). Reword it, and add the guard (I1).
- **M3.** `world.ts:37` sets `CLIP.sneid` far to **2000 m**, but the sky dome's radius is 3500 m (`rig.ts:75`) and the clouds sit 2000–3100 m out (`world.ts:42`).
  - Any sneid frame that shows sky draws the clear colour instead of sky.
  - `s_30` shows none, but the match cut's first key may.
  - Raise it to ≥ 4000 m (the heath uses 32000).
- **M4.** `holur.ts:33`: `cellarDark #3a3640` renders plum-black (38, 26, 53) under `clearday` shade.
  - It covers about 10 % of `s_50`, which measures violet 0.096. The other outdoor stills measure ≤ 0.024.
  - Use a neutral dark (≈ `#3a3a37`) or a steel grating colour.
- **M5.** The alarm lamp doesn't read red.
  - At emissive 3.2 (`holur.ts:161`) the dome tone-maps to pale salmon (254, 204, 194).
  - The additive glow card, tint `[2.4, 0.35, 0.2]` (`cast.ts:111`), turns lavender (201, 188, 236) over the blue sky. That is 5.1's X4, additive glow on a light background.
  - Fix:
    - emissive about 1.2 on a saturated red albedo, so the dome stays red;
    - the glow as a normal-blend red-orange halo with a small additive core;
    - frame the lamp against the mountain band, not the sky.
- **M6.** The cut's rims and slot edge draw as **dashed** ink (`s_30` crop).
  - The hole in the face is tessellated at 40 points: `ShapeGeometry(shape, 20)`, and three doubles divisions for arcs (`sneid.ts:48,51`).
  - Each cup has 20 segments (`sneid.ts:20,56`), so the face and the cup don't share a rim.
  - The ink pass most likely breaks on the alternating slivers.
  - Match the cup's segments to the hole's (40), or build the cup from the hole's own points. Part of W1.
- **M7.** Row 6's tablet: the two hand dots sit on the screen above the falling red line and read as a face, "two eyes and a frown" (`s_70`). Put the hands on the tablet's edges.
- **M8.** Row 2's trestles (`holur.ts:69`) stand off the lines' path.
  - The lines run from the hut at about (−4.1, −4.8) to the wellhead's arms. The trestles stand at x −4.6 … −2.2, z ≈ 0.
  - In `s_10` they read as three stray dark tiles in front of the lines.
  - Place them under the curve: sample the CatmullRom at t ≈ 0.3, 0.5 and 0.7 and drop each to the pad.
- **M9.** `paint.ts:145`: the bag labels use a generic `900 44px sans-serif`. Use the series' display face, for consistency with the overlays. Nit.
- **M10.** Ledger:
  - log row 7's scientists `curious` and row 13's Kári `curious` as Skotlisti deviations;
  - log row 8's backlight as a Daylight-rule deviation (as Rulings 17, 19 and 22 did).
- **M11.** Nits:
  - The underground cut runs under the "aerial" daylight checks (row 1, `test:216`) and an "aerial" key (`geo.ts:247`). It's harmless, but the name is wrong for it.
  - The domes' door is a free-standing slab beside the shell (`holur.ts:212`). In `s_150` it reads as a separate panel, not a door in the dome.
  - `toon.ts` is now 1311 lines (+17, opt-in). The split noted in earlier reviews is still open.

### File sizes

Every Kafli 06 file is under 270 lines; the largest is `geo.ts` at 266. `toon.ts` is pre-existing at 1311 (M11).

---

## 4. Readiness table (Ruling 20)

Scores are for the record. I judged them against the pilot refs (50, 360, 623, 2147, 2470), Geysir 100 and 800, `look-reference.webp`, and Kafli 04's approved kitchen stills.

**Conventions for 6.2.** These helpers are from `story.ts`:
- `Mw(p)` = `MAELIHOLA + p`;
- `Bw(p)` = `BORHOLA + p`;
- `E(p)` = `ELDHUS_AT + p`, in the set's frame;
- `S(p)` = `SNEID_AT + p`;
- `onHeath(x, z, h)`.

Captions start at y = 1390, which is 72 % of the frame. Keep every key element above it. Light changes are cuts (X1 from 5.1); none fall between 3D shots in this chapter.

| still | row | score | readiness | 6.2 framing: camera / fov / focus / subject share / word cue (and any small world or cast step) |
|---|---|---|---|---|
| s_10 | 1 (heidi) | 5 | **YES WITH** (+ I2, X2) | **Lower and nearer**, with the plant straight behind the well. Lens `onHeath(-10.5, 9.3, 4)` (about 14 m from the wellhead, 4 m up) → look `onHeath(79, -71, -6.5)` (about 5° down); fov 44. **Focus the wellhead** (tilt-shift cInf 6 stays). The wellhead ≈ 20 % of frame height at about 60–65 % down; horizon and plant at about 38 %; the merged plume (I2) rising into the top half. The hut whole at the left edge or out. **Gas:** a cooler, darker grey (≈ `#7f8796`, not the steam's white) so it separates from the steam, with a small swirl at the wellhead mouth as the tail funnels in. It travels from upper right into the well over "**Rétt hjá Reykjavík er lofttegund**" and is gone by "**breytt**". End on a steep near key of the wellhead (≈ `Bw([-3.5, 5.5, 3.0])` → `Bw([0, 1.2, 0])`) for the match cut. Slam "Í STEIN?!" on "**stein**", on the cut side. |
| s_30 | 1 (sneid) | 4 | **NO** (W1: small, can open 6.2) | **World must-fixes (W1):** (1) **Pore outlines irregular.** A 40–48-point polygon whose radius is jittered ±15–20 % by `vnoise`, slightly elliptical and rotated, with the cup built on the same points (also fixes M6's dashed ink). Today's perfect circles read as buttons. (2) **Crystals irregular.** Per pore, 5–14 crystals (`hh`) at random angles, not evenly spaced (`sneid.ts:88`); lengths 0.5–1.3×; more on the lower wall; plus a thin pale calcite lining on the wall, so they read as growing *from* the rock. (3) **The hero box as rock.** Dark basalt (≈ `#3e3f46`) with soft-edged unfilled vesicles (painted ≥ 10 px and blurred, so magnification gives soft blobs, not blocks) and one or two broad tonal masses. The plain mid-grey wall (`paint.ts:125-132`) reads as plastic. (4) **The water** deeper and less saturated (≈ `#2a5f70`, from `#2f7f9a`), so the white crystals carry the frame; the slot's water plane narrower and darker, so the borehole reads as a bore, not a blue bar. **Then 6.2:** the match cut from s_10's last key to the identical offset from the cut's wellhead (`S([-3.5, 5.5, 1.8])` → `S([0, 1.2, -1.2])`). The lens moves forward past the slab's front edge and sinks along the face: `S([1.5, -30, 20])` → `S([1.5, -40, 0])` with the strata and the slot in frame, ending `S([2.0, -78, 10])` → `S([2.4, -79, 0])` inside the hero box (x ±13, y −66 to −104). fov 42; focus the face (cInf 6–8). Crystal 0 → 1 over the last 60 %; no sky in any key (or fix M3 first). Cue: the crystals bloom on "**stein**". |
| s_50 | 2 | 6 | **YES WITH** | Move the lens to the right-front, so the reaching scientist stands left of the red wheel with his glove on it. From today's left-front lens his body hides it. Lens `Bw([2.2, 1.45, 3.8])` → `Bw([-0.3, 1.15, 0.3])`; fov 46; focus his face (cInf 8). All three whole; the tablet scientist in the right third (if he covers the wheel's right arm, stage him at `Bw(1.3, -0.2)`). The snowy slope behind; badge "2012" top-left, clear of the hats. Cue: the badge on "**tvö þúsund og tólf**". (M4 first: the plum cellar.) |
| s_70 | 6 | 5.5 | **YES WITH** (+ M5, M7) | **Cast and fx:** M5 (a red lamp, not a salmon blob; no lavender halo) and M7 (the hands off the screen). **Framing, two keys:** (a) the gauge and lamp close: lens `add(BOX.at, [-0.2, 1.65, 1.1])` → `add(BOX.at, [0, 1.6, 0.18])`; fov 40; the dial ≥ 30 % of frame width; the lamp in the top third against the mountain band. The needle drops on "**bilar**", with 2–3 lamp blinks. (b) Push out to the pair: lens `add(BOX.at, [0.1, 1.5, 5.0])` → `add(BOX.at, [0.1, 1.25, 0.3])`; fov 48. Her with the falling-line tablet on the left, him with his hands at his mouth on the right (he is out of frame today); the box between them. Focus the box (cInf 8). "BILUÐ" stamp on "**bilar**". |
| s_90 | 7 | 6 | **YES WITH** | Lower and nearer: lens `Mw([-7.5, 1.8, 9.5])` → `Mw([-0.6, 3.0, 0])`; fov 44; focus the pump (cInf 8). Boom tip, cable and the pump coming out of the casing in the right-middle third, with the control box just right of the pump, not behind it. The three people as a group in the left third, ≥ 20 % of height, well back. Cue: haul 0.15 → 0.85 over the clause; HÍFÐ UPP on "**hífð**". |
| s_110 | 8 | 5.5 | **YES WITH** (after I1) | Lower, looking up, so the pump hangs against **sky only** (today half the frame is bright meadow, which weakens "in shadow"): lens `Mw([-0.3, 0.9, 2.2])` → `Mw([0, 2.4, 0])`; fov 44; focus the pump. The pump ≥ 60 % of height, with the hook and cable at the top so it reads "in the crane"; `shade` 1. Hold still through "**Hvað heldurðu að hafi stíflað hana?**" and the 1 s pause; "HVAÐ HELDURÐU?" caption. **Cut** to row 9 on "**Hvítur**" (the key can't change within a shot). |
| s_130 | 9 | 6.5 | **YES WITH** | Lens `Mw([-0.9, 1.75, 3.6])` → `Mw([0.1, 1.9, 0])`; fov 46; focus her glove on the crust (cInf 8). Both scientists whole: he is cut at the right edge today. Her face ≥ 22 % of height. Stage her about 0.2 m nearer the pump (`Mw(-0.62, 0.42)`) so her arm isn't stretched. The flake ×1.6 (w ≈ 0.18), a few cm off the crust in her glove; sparkles on the crust. Cue: "STEINN!" burst on "**steinn**"; `shock` from "**Hvítur**". |
| s_150 | 28 | 5 | **YES WITH** (+ X2, I2) | Lower and up a little, so the lawn-like foreground (35 % today) shrinks: lens `onHeath(-84, 53, 1.5)` → `onHeath(240, -250, 40)`; fov 40; focus the dome (cInf 8). The dome whole in the lower-left third (≥ 30 % of height), with the ground ≤ 20 % and moss-capped lava hummocks in it (X2). A second dome, the plant and its merged plume upper right; the top 20 % of sky kept for the counter overlay. Cue: DAGLEGA on "**daglega**"; the counter ticks from "**Nú**". |
| s_170 | 30 | 6 | **YES WITH** | Higher, about 13° down, so the four read as a ring: the front pair framing the pump, the back pair above and behind it. Lens `Mw([0.6, 2.9, 5.2])` → `Mw([0, 1.6, -0.4])`; fov 46; focus the pump. The pump in the upper-middle third, its foot above 50 %; each face ≥ 10 % of height; the casing above the caption band. Cue: BILAÐI on "**bilaði**"; `whistle` throughout. |
| s_190 | 31 | 5.5 | **YES WITH** | From the right, so the high five (at `Mw([0, 2.0, -1.2])`, hidden behind the pump today) clears it: lens `Mw([2.6, 1.7, 5.4])` → `Mw([0.2, 1.8, -0.6])`; fov 46. The pump in the left third with the patting glove on the crust; the high five in the middle with its sparkle ×2 (w ≈ 0.3); the arms-up scientist whole (stage him at `Mw(1.9, 0.2)` if he covers the high five). Focus the high five. End the film on "**heppnaðist**" (HEPPNAÐIST yellow). |
| s_210 | 12 | 6.5 | **YES** | Pull back slightly so the thought bubble isn't cropped at the top: lens `E([0.62, 1.32, 2.25])` → `E([0.62, 1.28, 0.2])`; fov 48. Kári's head ≈ 30 % of height in the right half; the bubble whole in the top-left third, above the caption band. Cue: the yawn peaks on "**ár**"; ÞÚSUND ÁR in white. |
| s_230 | 13 | 6.5 | **YES WITH** | Lens 0.1 m higher (`E([0.8, 1.52, 2.4])` → `E([0.8, 1.05, 0.4])`), so the bag labels sit at 55–65 % of height, clear of the caption band, and the red chair's back is out of the bottom. fov 50. Cue: bag 7 lands on "**tveir**", bag 8 on "**bekkir**" (`bags` 0 → 1 over about 10 frames); TVEIR BEKKIR slam at the top; the beard gone by the cut. |
| s_250 | 14 | 7 | **YES WITH** (staging) | **Staging:** the set's block box out (hide `blocks` in row 14 at `world.ts:129`), or Kári at `[1.2, 0, 0.2]`. Otherwise keep the sampler's lens, 0.05 m higher; fov 44; Kári ≥ 45 % of height; the glass at mouth height in the right third. Cue: the glass rises on "**Bíddu**"; "FRAUS ÞAÐ?" on its coloured field; `grin` holds. |
| s_270 | 16 | 6 | **YES WITH** | Steeper, so the bottle is out of the top: lens `E([0.46, 1.14, 1.3])` → `E([0.52, 0.75, 1.0])`, about 55° down; fov 36. The saucer about 55–60 % of frame width, centred at about 45 % of height (or hide the set's bottle in row 16). Focus the cube. Cue: melt 0 → 1 over "**Klaki er enn vatn, bara frosið**"; ENN VATN yellow. |
| s_290 | 18 | 5.5 | **YES WITH** (staging) | **Staging:** the box out (as row 14), so her reaching hand shows on the stone; the stone lowered onto the table over about 6 frames on "**Steinninn**". Optional: 6–8 longer, fewer prisms, so it reads as crystals more than sugar lumps. Lens `E([0.92, 1.2, 1.65])` → `E([0.95, 0.98, 0.5])`; fov 44; focus the stone. Her face ≥ 35 % of height; the stone and the glass in the lower-middle, above the caption band. "NÝTT EFNI" stamp on "**nýtt efni**". |
| s_310 | 21 | 6.5 | **YES WITH** | Pan right, so the tipping box and her hand on it are in frame (it is cut at the right edge today): lens `E([0.68, 1.3, 1.95])` → `E([0.78, 0.95, 0.55])`; fov 46; focus the spill. The set's bottle moves left, off her torso. Cue: tip 0 → 1 from "**Hugsaðu**" to "**kubbana**"; KUBBANA yellow; `smile`. |
| s_330 | 25 | 6.5 | **YES WITH** (staging) | The box out (hide in row 25, or tilt up so it's below the frame). Keep the lens; Kári ≥ 45 % of height; the fizz's top in frame. Cue: the first fizz burst on "**Í vatninu**"; SÓDAVATNI yellow on "**sódavatni**". The "aðdráttur" into molecules is a cut to the board. |

**Mean ≈ 5.85:** 1 YES, 15 YES WITH, 1 NO (`s_30`).

---

## 5. Cross-cutting problems

**X1. The plant's steam: lattice and popping (I2).**
- It appears in `s_10`, `s_50`, `s_70`, `s_90` and `s_150`, which is every heath frame that faces the plant.
- Fix it once, with the moved `plume`, before any 6.2 render of rows 1, 2, 6, 7 or 28.

**X2. The heath reads as a yellow-green lawn, not mossy lava.**
- **Measured:**
  - the moss renders at hue 72–73, saturation 0.38–0.51 (`s_10` 0.44, `s_150` 0.50, backgrounds 0.38–0.41);
  - Geysir 100's grass is hue 81–96, saturation 0.21–0.34;
  - real woolly moss (*Racomitrium*) is greyer still.
- The source constants are sensible grey-greens (`MOSS_M #8c9a6a`: hue 77, saturation 0.31; `heidi.ts:23`). The look chain lifts their chroma about 1.5×.
- And the lava never shows near the lens:
  - the 170 boulders sit only on lava patches 18–318 m out (`heidi.ts:89-96`), and none is in the foreground of `s_10` or `s_150`;
  - the hummocks (`geo.ts:46`, at most 0.7 m) vanish under DOF.
- **Fix (world, small):**
  - pull the three moss constants about 30 % toward grey and slightly toward blue-green (for example `MOSS_M` ≈ `#8a9676`), so the render lands at about hue 80–88, saturation 0.30–0.36. Measure it as here;
  - add a near band of low, moss-capped lava hummocks and boulders (0.4–1.2 m, dark rock showing in the cracks) within about 40 m of each pad and dome.

  This keeps the texture budget (sparse accents, broad tones) but gives "á mosavöxnu hrauni" its identity in rows 1 and 28.
- **Not a reason to go busy:** busyness 0.028–0.042 is right.

**X3. Per-draw safety: the full list.**

| Per-draw material | Users in a World | All hooked? |
|---|---|---|
| `k06:alarmLamp` (`holur.ts:96`; hook `:161-162`, with restore) | the `alarmLamp` in `maeli-sumar` and `maeli-vetur` | ✅ |
| `k06:pumpSteel` (`holur.ts:127`) | the pump's steel mesh, in both `maeli` groups | ✅ |
| `k06:crust` (`holur.ts:136`; crust and knobs batched together) | the pump's crust mesh, in both `maeli` groups. Not shared with the cut's or the stone's `k06:calcite`. | ✅ |
| **`k06:cableBlack`** (`holur.ts:100,117,139`) | the pump's cable (hooked); the power cable and the crane `cable` (unhooked) | ❌ **I1** |
| `set:eldhus:glow-*` (`eldhus.ts:79-81`) | the kitchen's lamp and window parts, under the `sodavatn` options | ✅ (the probe finds no gap) |

- **No per-frame writes to page-wide cached materials in `update()`.** `setMaeli`, `setSneid`, `setKitchenProps`, the per-row visibility and `setEldhus` all write this World's own objects or `userData`. `applyLook`'s page-global look is the established X1 contract, and Kafli 06 never changes light between adjacent 3D shots.
- Build-time mutation of a cached material (`heathMat`'s `withMacro`, `heidi.ts:50`) is guarded and idempotent.

**X4. The kitchen's block box occludes the kid in rows 14, 18 and 25.** This is 6.2 staging (section 1), not a set option.

**X5. Additive glow on light backgrounds** (5.1's X4) recurs on row 6's lamp (M5). The rule for 6.2 stands: pair the additive glow with a cut-out core where the background is light.

---

## 6. Assessment

**Task quality: Needs fixes.**
- **I1:** a two-line fix plus the shared guard on Kafli 06's World. The cause is the pump's per-draw material sharing `cableBlack` with two unhooked cables. It is invisible today, but it breaks the contract the guard enforces.
- **I2:** the steam's sawtooth pops (about 4 a second) and the lattice. Fixed by moving Kafli 01's `plume` and `inkPx` to shared and using it.
- **The rest is clean:**
  - the tests came first;
  - 307 tests, both `tsc` runs and pytest 129/2/1 pass on the commit;
  - regress is 11/11 and Kafli 02–05 is 14/14 by `cmp`;
  - the move is pure, and the toon opt-ins are inert;
  - `eldhus` is reused through options, with Kafli 04's kitchen stills identical;
  - the daylight opt-in and its keys are tested;
  - every file is under 270 lines.

**World: READY FOR 6.2 once O1–O4 land. No full world round is needed.** One NO (`s_30`), whose fixes are small; two cross-cutting world items; and a handful of staging and fx minors.

| # | Item | Kind | Must? |
|---|---|---|---|
| O1 | **I1:** the pump's cable on its own key, plus `expectPerDrawSafe` on posed Kafli 06 Worlds | code | **must, before any 6.2 render** |
| O2 | **I2 / X1:** move `plume` and `inkPx` from Kafli 01 to shared (regress proves Kafli 01) and drive the plant's steam with it; drop `inkFor` (M1) | fx / shared move | **must, before any heath render** |
| O3 | **W1:** the cut's pores irregular, the crystals irregular with a wall lining, the hero face as rock, deeper water, matched rim tessellation (M6) | world | **must** (clears `s_30`'s NO) |
| O4 | **X2:** the moss greyer and bluer (measured target), and near-lens lava hummocks and boulders | world | must for rows 1 and 28's gates |
| O5 | M3 (`CLIP.sneid` far), M4 (cellar colour), M5 (lamp), M7 (tablet hands), M8 (trestles); the box staging for rows 14, 18 and 25 | small world / cast / staging | before each row's gate |

**Recommendation.** O1 and O2 touch the shared guard and a shared move, and O3 is the only NO. Like Ruling 24 for Kafli 05, a short 6.1 fix round (O1–O4, about two to three hours) keeps 6.2 to framing and overlays. O5 can open 6.2.

If the controller prefers, O1–O4 can instead be 6.2's first steps (Rulings 17 and 23). The cost is the same; only the order changes. Either way, O1 lands before any 6.2 render.

**Evidence:** crops and the phone-width sheet are in `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/r61c/`:
- `s10_well.png`, `s10_plant.png`;
- `s30_pore.png` (the dashed rim);
- `s70_lamp.png`, `s110_crust.png`, `s290_stone.png`;
- `phone.png`, `pilot.png`;
- `probe.txt` (the by-hand probe), `guard.txt` (the shared guard's output on 21479ae).
