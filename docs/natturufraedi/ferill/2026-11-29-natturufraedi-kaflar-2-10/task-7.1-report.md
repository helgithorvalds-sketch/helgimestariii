# Task 7.1 report: Kafli 07 world (Recipe W)

**Status: DONE_WITH_CONCERNS.** Base 43ef3bb, head aa73959, branch `claude/amazing-gauss-pxcxzh`, pushed.

The pilot stayed byte-identical through every move. Kafli01 and Geysir pass `tools/regress.sh` at 11/11 after each of the five pure moves and on the final commit. The 14 extra Kafli01 stills that regress does not cover (every living-room row, today's island, the night town, the harbour wakes) were rendered before any change, and they `cmp` identical after the moves and at the end. The other chapters are unchanged too: Kafli 02 (all 13 stills), and Kafli 03, 04, 05 and 06 (2 stills each) `cmp` identical to their pre-task renders.

## Commits

| sha | what |
|---|---|
| a7555f9 | Pure move: `stofa` → `shared/sets/stofa.ts` (+ `stofa-geo.ts` layout, `stofa-paint.ts` window view) |
| 06d0c9a | Pure move: Heimaey today importable through `kaflar/kafli01/heimaey.ts` |
| dfc5a20 | Pure move: the sea's effects (`fxGlints`, `seaPath`, `fxWhitecap`, `fxWake`) → `shared/look/fx-world.ts` |
| 778d25f | Pure move (first reuse): Kafli 2's car → `shared/kit/car.ts` |
| d125dad | Pure move: `STREETS_X/Z` from `kafli01/build.ts` → `kafli01/geo.ts`, so Kafli 7's pure `geo.ts` can lay lamps along the streets |
| 6d17354 | Kafli 07: heimur, persónur og ljós (the new world, the presets, the opt-in options) |
| aa73959 | Kafli 07: the parked car is green (the pale car read lilac, violet 0.37 → 0.005) |

## 1. The pure moves and their regress proof

Every move was committed alone, and each was proven before anything was built on top of it. Before touching anything I rendered baselines for `out/k7base/`:
- 14 Kafli01 frames: 202 night town; 250, 279 and 300 the stofa, photo and close-up; 815, 1469, 1532, 2362 and 2561 the stofa; 2267 and 2635 today; 451 the hofn wakes; 1892 the slongur; 2197 the homecoming wake;
- all 13 Kafli02 sampler middles;
- 2 stills each for Kafli 03, 04, 05 and 06.

| Move | What moved | Proof (outputs kept) |
|---|---|---|
| **stofa** | <ul><li>`buildStofa` and its textures (`wallpaperTex`, `plankTex`, `rugTex`, `framePic`, `woolTex`) from `kafli01/build.ts` to `shared/sets/stofa.ts`.</li><li>The room's layout (`STOFA_ROOM`, `STOFA_WINDOW`, `STOFA_SPOTS`: soley, kari, amma, photo, hug) to a pure `stofa-geo.ts`.</li><li>`fxWindowView` from `kafli01/fx.ts` to `stofa-paint.ts`; Kafli 1 re-exports it.</li><li>Kafli 1's `geo.ts` derives `SOLEY_SPOT`, `KARI_SPOT`, `AMMA_SOFA`, `PHOTO` and `HUG_SPOT` from the shared spots placed at its `STOFA`. A test asserts they are the very same numbers.</li><li>`kafli01/world.ts` builds the shared set and places it at `STOFA`.</li></ul> | regress 11/11; 14/14 extra Kafli01 stills `cmp` (`out/k7move1/cmp.txt`, `out/k7move1/regress`) |
| **Heimaey API** | <ul><li>`kafli01/heimaey.ts` re-exports the pilot's own geography and builders unchanged (identity-tested).</li><li>`buildHeimaeyToday()` puts today's island together: sea, island, town (ash discarded), harbour, mountains, Eldfell today, and the mossy new land.</li><li>Kafli 1 never calls it.</li></ul> | regress 11/11; 6 extra `cmp` (`out/k7move2/`) |
| **fx-world** | <ul><li>`fxGlints`, `fxWhitecap` and `fxWake` from `kafli01/fx.ts`, re-exported there.</li><li>`seaPath` from `kafli01/cast.ts`. Its `Ctx` argument became `(out, cam)`; Kafli 1's two call sites pass `c.out, c.cam`.</li><li>The steam had already moved in Kafli 4.</li></ul> | regress 11/11; 6 extra `cmp`, including 451, 2197 and 1892, the wakes and glints (`out/k7move3/`) |
| **car** (first reuse) | <ul><li>`buildCar` and `fabricTex` from `kafli02/sets.ts`, re-exported there.</li><li>Keys became `kit:car…`. The texture key `kit:fabric` has the same length and first letter as `k02:fabric`, so the same rng seed and the same weave.</li><li>The body colour is now an option, defaulting to the mustard.</li></ul> | all 13 Kafli02 stills `cmp`; regress 11/11 (`out/k7move4/`) |
| **STREETS** | <ul><li>`STREETS_Z/X`, the same arrays, now in `kafli01/geo.ts`.</li><li>`build.ts` re-exports them.</li></ul> | regress 11/11; 3 extra `cmp` (`out/k7move5/`) |

**Final:**
- `out/k7final/regress-final.txt` (on aa73959): 11/11 byte-identical, with outputs in `out/k7final/regress-final/`.
- `out/k7final/cmp.txt`: 35/35 same. That is 14 Kafli01, 13 Kafli02, and 2 each for 03 to 06, all against the pre-task baselines.

**One opt-in shared change in the new-world commit.** `seaPath` gained a trailing `y = 0.06` parameter, used for a lamp's sheen on the wet street. Kafli 1 never passes it, so its default is the old constant.

## 2. What I built, scene by scene

There are 24 sampler shots: one per 3D Skotlisti row, 20 frames each, TOTAL 480. Board rows (`bord`) have none.

### `nott`: Heimaey today, imported through `kafli01/heimaey.ts` with Kafli 7's options in `eyjar.ts`

**The street at night** (`gata`, rows 1, 2, 8, 9, 10; new `gotuljos` light):
- **Wet asphalt.** A dark wet asphalt is laid 6 mm over the pilot's. It has its own `k07:wetAsphalt` material, so the pilot's material is untouched.
- **Street lamps.** There are 63 of them: 12 per east-west street, alternating sides 4.8 m off the middle, plus lamps in the blocks' middles on the north-south streets. Tests check that they stand on street edges, at most 40 m apart, and clear of every house. Each lamp has a 6.2 m pole and arm, a glowing head, and an additive warm pool on the street.
- **Glow and sheen.** Cast-side halos, plus a wet sheen: `seaPath` glints laid at street height.
- **Lit windows.** The town's lit windows are on this World's own twoTone material, swapped in for `kit:glassLit` on its single merged mesh.
- **The kids and the grown-ups.** Sóley, Kári, Amma, and a neighbour father and daughter, all in reflective vests (toon's opt-in `vest`).
  - Torches are drawn in their hands, with additive beams and pools on the street.
  - Kári and the girl hold cardboard boxes.
- **Row 2.** The parked car is now dark green, using the shared kit car, and a puffling sits under it. A torch beam from off-frame left finds it, and it blinks (`lidAt`).
- **Row 8.** The chick comes down under the lamp at x 72, wings up, then dazed. A ring of little stars appears once it has landed.
- **Row 9.** A white picket fence stands in front of the yellow house. A dark cat card sits on it with HDR glowing eyes. A red car comes slowly down the street far off, with headlight glows and beams.
- **Row 10.** Sóley lifts the chick with both hands, wings free, over the open box with air holes. The box is the new kit piece `kassi.ts`, standing on the street. Amma's torch shines on it, and Kári holds an empty box.

**The aerial at dusk** (`loft`, row 3; new `rokkur` light):
- the harbour and the town with its lights coming on (glow 0.45 → 0.6);
- the quay floodlights and the red and green beacon lamps, with short streaks on the water;
- the boats moored at the quay, and one coming in through the mouth with its foam wake (the moved `fxWake`).

**Over the dark sea** (`sjor`, rows 6 and 7; the pilot's frozen `night`):
- **Row 6.** The flying puffling, with the moon low ahead and its glitter path toward the lens (the moved `seaPath`), plus whitecaps.
- **Row 7.** The puffling banks toward the town. The town and harbour lights glow across the water with streaks, and the moon is small up and to the left.
- The sea uses a calmer `k07:sea` texture on this World's own sea material. The pilot's crest strokes shimmered into radial stripes at low angles.

### `stofa`: the shared set, by night (the frozen `evening`)

**New opt-in options:**
- `view: "nott"`: a painted night view with the moon, the dark harbour, Heimaklettur's silhouette, warm windows, street lamps, quay lights, and beacons with their streaks;
- `box: true`: a closed cardboard box with air holes on the floor by the left wall, at `STOFA_SPOTS.box`.

**Rows:**
- **Row 4.** Amma knits in her chair: needles, a red-and-cream knitted piece, a ball of wool. Sóley and Kári stand either side of the window, turned to it.
- **Row 12.** Amma, serious, pages an old album. On the right page is a photo with a single puffling.
- **Row 13.** Sóley sits cross-legged on the floor by the box in the dark corner, whispering (`whistle`). Her crossed legs are drawn on the card, and the key is dimmed to 0.55 via a new `ShotDef.dim`.
- **Row 22.** Kári pinches his nose, `pained`. An inked hand is drawn over the face.

### `idag`

**The puffin slope** (`brekka`, rows 5 and 30; `rokkur`):
- **The patch.** A 40 × 40 m grass patch laid exactly over the pilot's own Heimaklettur. Its facets are read from the island's mesh through a binned height lookup (`surfaceOf`), not copied. The crease lines are softened, and the patch sits 0.15 m over the mountain.
- **Burrows.** 64 burrows, each a dark mouth with a lip of bare earth, a spoil heap, and the bank it opens in. The patch also has tussocks, grey stones, a daylight-pack grass texture, and a soft budgeted macro with `DAYLIGHT_FADE`.
- **Row 5.** The puffling flaps out of its burrow. The mouth faces the lens, and the dusk sky and the sea are behind.
- **Row 30.** Most burrows are empty and two have pufflings. Helgafell, the town and the harbour lie below, with the dusk horizon.
- **Shadows.** In this World, Heimaklettur's own mesh does not cast shadows. Its facets striped the patch at the low key.

**Höfðavík** (`fjara`, rows 33 and 34; `clearday`):
- **The beach.** Black sand from the shared sandur kit (`sandMat(DAYLIGHT_FADE)`), running from under the pilot's coast bank down into the sea. It is darker where wet, with a pale wash sheen at the water's edge.
- **The cove.** Basalt boulders mark its ends, and Stórhöfði's green headland stands across the bay.
- **Placement.** The beach is on the pilot coast's south bend under Helgafell. The cast stands on the exact sand (`fjaraY`).
- **Row 33.** Sóley holds the puffling up in both hands, wings free. Amma and Kári are beside her, and the sea is behind them.
- **Row 34.** The puffling flies out over the sunlit sea, among surf whitecaps and sun glints. Sóley (`laugh`) and Kári (`smile`) are in the foreground.

### `haf`: new, underwater (chapter-local `haf.ts`; new `underwater` light with caustics)

Simplified by depth and colour:
- **The water.** The deep-blue sky dome and fog make the water. The dome stays the fog's colour up to about 20°, so fogged-out geometry meets it without a seam. It brightens toward the surface overhead.
- **The surface.** A dappled teal ceiling seen from below, with a bright sun window over the lens.
- **Light.** Slanting light shafts. A pale sand bottom with long ripples carries the new caustic net, as do the dark boulders.
- **Kelp.** Kelp sits away from the cameras.
- **Algae.** A Points cloud of algae, plus inked green cells close to the lens. The cells glow and multiply in row 16.

Per row:
- **17:** orange copepods;
- **18:** a silver sandeel school sweeping through;
- **19:** a puffin flying under water with sandeels in its bill, and a trail of bubbles;
- **21:** the dead fish with crosses for eyes sinks;
- **23:** glowing decomposer dots gather round it on the sand;
- **24:** it fades and glittering sparkles rise toward the surface; the algae bloom.

### Lights (opt-in, in `shared/look/lights.ts` and `grade.ts`, with tests)

- **`gotuljos`.** The pilot's night sky, fog and shade, with a dim warm lamp key. The warm cards and vests read against blue houses, and the lamps' pools carry the light.
- **`rokkur`.** Dusk inside the daylight pack: a near-neutral key, the shade lifted, and the fog equal to the peach horizon stop. The dusk lives in the sky stops and in a darker grade with warm highlights and cool shadows. It was added to `DAYLIGHT`, and the shared daylight test's list was updated to match.
- **`underwater`.**
  - The key comes from above (el 66) and is blue-green, because water takes the red first.
  - The shade is a deep blue, and the fog is the water.
  - The preset carries a new optional field, `caustics: { scale, strength, speed }`.
- **`shared/look/caustics.ts`** (new, opt-in):
  - `withCaustics` draws an original Voronoi-edge net: a drifting, warped cell-border pattern in world x–z, on up-facing faces, added as light times the albedo.
  - `causticsPerDraw` sets this World's time just before each draw.
- **Guards.** The `FINISHED` and `EVENING` fingerprints are unchanged, and the tests pass.

### Cast (drawn in the chapter's `dyr.ts` and `fx.ts`)

- **Animals:**
  - the puffling (pysja): a grey ball of down with big dark eyes, a thin dark bill, and stubby wings, in stand, flap, fly, turn and land poses, with blink and daze;
  - the adult puffin under water, with sandeels in its bill;
  - the sandeel, a copepod, an alga cell, the dead fish, and the cat.
- **Props:** a torch, a box held in both hands (optionally with the chick), knitting, the album, and a light beam.
- **People:** Sóley and Kári (`grin`, `smile`, `whistle`, `pained`, `laugh`, `relief_open`), Amma (`gomul`: `smile`, `smile_closed`, `relief`, `neutral`), and the neighbour father and daughter. The reflective vests are toon's existing opt-in.

## 3. Tests and TDD evidence

**RED first.** The logs are in `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t71/`:
- `red-1-lights.txt` (11:18:54): the 3 new preset tests and the daylight list test fail before the presets exist.
- `red-2-world.txt` (11:22:05): `tests/kafli07.world.test.ts` fails with "Cannot find module …/kafli07/story" before any Kafli 07 source existed. `geo.ts` was written at about 11:23.
- `green-1.txt` (11:38): 61 / 61 in the four files.

**New and changed tests:**
- **`tests/kafli07.world.test.ts`** (23 tests):
  - the sampler is contiguous;
  - the Skotlisti is parsed: 34 rows, scenes `{bord, haf, idag, nott, stofa}`, each 3D scene's shot `is3D`, and every 3D row has its shot in its own scene;
  - sub-sets, lights per place, and keys per place;
  - every new builder (`eyjar`, `brekka`, `fjara`, `haf`, and the stofa with options) is deterministic for a fixed seed, and the seeded ones change with the seed;
  - the stofa options are opt-in: the box only adds itself, and the night view changes only the window's map;
  - the contract checks: the street between the houses, the lamps on street edges at most 40 m apart and clear of houses, the chick landing under a lamp, the car on the street edge with the chick under it, the burrows on Heimaklettur's slope, Höfðavík on the south coast, the sea's layers, the Skotlisti faces per row, and the story state (`fly`, `bloom`, `sink`, `dissolve`);
  - **the per-draw guard** `tests/helpers/perDraw.ts` on the posed World in all 24 shots;
  - `describeDaylightChapter` for 07:
    - indoor: the stofa and haf shots;
    - exempt from the daylight presets: the night street and sea (gata, sjor);
    - aerial: row 3.
- **`tests/shared-moves-k7.test.ts`** (8 tests): the stofa spot numbers and the re-export identity; the Heimaey API identities, and `buildHeimaeyToday` is deterministic with no ash; the sea effects' re-export identity and `seaPath`'s layout; the car's re-export identity, default digest and colour option.
- **`tests/lights.test.ts`**: +3 tests (gotuljos, rokkur, underwater; no magenta; no other light has caustics).
- **`tests/daylight.test.ts`**: the `DAYLIGHT` list now includes `rokkur`.

**Final runs (on the tree committed as aa73959):**
- `npx vitest run`: **36 files, 346/346 pass** (315 before the task);
- `npx tsc --noEmit` and `npx tsc --noEmit -p tests`: both clean;
- `python3 -m pytest -q`: 129 passed, 2 skipped, 1 xfailed;
- `python3 tools/still_check.py out/k7w/s_*.jpg`: exit 0 (`out/k7w/still_check.txt`).

**Per-draw safety:**
- Only the caustic sand and stone materials (`k07:hafSandC`, `k07:hafStoneC`, page-wide) are written per draw. Every mesh using them is hooked (`causticsPerDraw`).
- Everything else set per frame is on the World's own uncached materials: the lit windows, the lamp heads, the pools, the beacons, the sea, the haf surface and shafts, and the algae Points.
- Nothing writes a page-wide cached material outside a draw.
- No `.clone()` of a twoTone material: the windows got a fresh `twoTone(new MeshLambertMaterial(...))`.

## 4. cmp results

- **regress.sh:** 11/11 identical after each move and on the final commit (`out/k7final/regress-final.txt`, outputs in `out/k7final/regress-final/`).
- **Extra cmp against the pre-task baselines** (`out/k7final/cmp.txt`): 35/35 same.
  - Kafli01: 202, 250, 279, 300, 815, 1469, 1532, 2362, 2561, 2267, 2635, 451, 1892, 2197.
  - Kafli02: 10 to 250 (all 13).
  - Kafli03: 10, 230. Kafli04: 130, 410. Kafli05: 50, 210. Kafli06: 10, 230.
- **The committed tree's 24 Kafli07 stills** (`out/k7w/commit/`) are identical to the reviewed stills. The later car commit changed only `s_30` and `s_170`, which were re-rendered.

## 5. Measurements

`stats.py` and `haze.py` give `out/k7w/stats.txt` and `haze.txt`; `magenta.py` gives `out/k7w/magenta.txt`; the pilot refs are in `out/k7w/stats-pilot.txt`.

- **Pale haze ≤ 0.04 in every still** (rule ≤ 0.10). Brown mud ≤ 0.08, except the aerial `s_50` at 0.15 (the pilot's green-and-ochre fields at dusk).
- **Night.**
  - `gata` and `sjor` luma is 0.20–0.29, against the pilot night and eruption refs at 0.21–0.31.
  - massStd is 0.08–0.16; the pilot is 0.11–0.19.
  - Magenta ≤ 0.010 and violet ≤ 0.027 on all street and sea stills.
- **Room** (frozen `evening`):
  - row 13 has violet 0.091 and magenta 0.065: shaded cream wallpaper reads lavender. This is lower than Kafli 3's approved evening rooms (0.21–0.43).
  - rows 4, 12 and 22: violet ≤ 0.058.
- **Underwater** (`s_270`–`s_410`): luma 0.38–0.61, saturation 0.31–0.72, warmth −0.07 to −0.44 (blue). No magenta, no violet, no pale haze.
- **Daylight** (`s_450`, `s_470`): luma 0.47 / 0.51, pale haze 0.02 / 0.03, mud 0.07 / 0.00.
- **Dusk** (`s_90`, `s_430`): luma 0.40 / 0.28.

## 6. Stills and sheet

- **Stills:** `natturufraedi/out/k7w/s_<frame>.jpg`, 24 at scale 0.5. Frame 10 + 20k is the middle of shot k+1.
- **Sheet:** `natturufraedi/out/k7w/sheet.jpg` (2208 × 1956). Three rows of Kafli 07 (night / room and daylight / underwater), then the pilot row: Kafli01 50, 360, 623, 2147, 2470 (regress refs), plus 202 (night town), 815 (stofa) and 2635 (today's island), from `out/k7base/k1/`.
- **Copy:** `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/k7w-sheet.jpg`.

| still | row | place / light |
|---|---|---|
| s_10 | 1 | gata / gotuljos |
| s_30 | 2 | gata |
| s_50 | 3 | loft / rokkur |
| s_70 | 4 | stofa / evening |
| s_90 | 5 | brekka / rokkur |
| s_110 | 6 | sjor / night |
| s_130 | 7 | sjor |
| s_150 | 8 | gata |
| s_170 | 9 | gata |
| s_190 | 10 | gata |
| s_210 | 12 | stofa |
| s_230 | 13 | stofa (dim) |
| s_250 | 22 | stofa |
| s_270 | 15 | haf / underwater |
| s_290 | 16 | haf |
| s_310 | 17 | haf |
| s_330 | 18 | haf |
| s_350 | 19 | haf |
| s_370 | 21 | haf |
| s_390 | 23 | haf |
| s_410 | 24 | haf |
| s_430 | 30 | brekka |
| s_450 | 33 | fjara / clearday |
| s_470 | 34 | fjara |

## 7. Per-scene readiness self-check (Ruling 20; conservative)

| still | row | readiness | named 7.2 framing / small step |
|---|---|---|---|
| s_10 | 1 | YES WITH | Lens lower and nearer the group (kids ≥ 35 % of height), so the dark foreground street is ≤ 25 %. Keep the group under the lamp's pool, and the neighbours whole further down. |
| s_30 | 2 | YES WITH | Step back ~1 m and lower to ~0.3 m, so a wheel and the sill frame the gap and the car reads. Chick ≥ 12 % of height, eyes on the blink. Or cut wide (torch finds the car) → close. |
| s_50 | 3 | YES | Optionally push in (fov 26), so the town and its lights fill ~40 %. |
| s_70 | 4 | YES WITH | Amma is cut at the left edge. Shift ~0.3 m left, or two shots (Amma knitting / kids at the window). |
| s_90 | 5 | YES WITH | Aim ~10° lower and further left, so the chick and its burrow mouth sit in the lower-middle third, not on the corner. The dusk sky in the top third, as now. |
| s_110 | 6 | YES | — |
| s_130 | 7 | YES WITH | fov 24–28 on the town, so its lights fill a third of the frame. The chick smaller, banking in a lower corner. |
| s_150 | 8 | YES WITH | Time the touchdown, then the daze ring for "ringluð". Sheen fine. |
| s_170 | 9 | YES WITH | The cat is big and cut by the right edge: move it to the right third (pan ~4° right). The far car's beams want more strength for "sveipa". |
| s_190 | 10 | YES WITH | Amma (torch) and Kári (empty box) are just out of frame. Widen to fov ~56, or add a second shot. |
| s_210 | 12 | YES | — |
| s_230 | 13 | YES WITH | The corner should read darker: dim ~0.4, or frame so the lit wall is out. Violet 0.09 on the shaded wallpaper; watch at the ≥ 7 gate. |
| s_250 | 22 | YES | — |
| s_270 | 15 | YES WITH | Algae cells nearer the lens and bigger. The surface's dapple tile repeats visibly: keep it ≤ 35 % of the frame. |
| s_290 | 16 | YES WITH | As s_270. Time the glow and the multiply to "fjölga sér". |
| s_310 | 17 | YES WITH | Copepods closer to the green cells (nibbling): two or three in the middle third. |
| s_330 | 18 | YES | — |
| s_350 | 19 | YES WITH | Tighter on the puffin. The eels in its bill still read a little like a comb. |
| s_370 | 21 | YES | — |
| s_390 | 23 | YES | — |
| s_410 | 24 | YES WITH | The fish dissolving at the bottom third, the glitter column larger as it nears the surface, the algae bloom in the top third. |
| s_430 | 30 | YES WITH | Horizon and dusk sky in the top ~15 % (currently out). Push in, so the two chicks are ≥ 6 % of height. |
| s_450 | 33 | YES WITH | Push in on Sóley's raised hands and the chick (chick ≥ 8 % of height). Amma and Kári as they are. |
| s_470 | 34 | YES | End on the chick against the sea. |

**Tally:** 0 NO, 7 YES, 17 YES WITH. If I were scoring, the mean would be about 6.

## 8. Files changed (43ef3bb..aa73959)

- **Kafli 1 (pure moves only):** `build.ts`, `cast.ts`, `fx.ts`, `geo.ts`, `heimaey.ts` (new), `stofa.ts`, `world.ts`.
- **Kafli 2 (pure move only):** `sets.ts`.
- **Kafli 7 (new):** `Kafli07.tsx`, `geo.ts`, `story.ts`, `world.ts`, `cast.ts`, `dyr.ts`, `fx.ts`, `eyjar.ts`, `brekka.ts`, `fjara.ts`, `haf.ts`.
- **Shared:**
  - `sets/stofa.ts`, `sets/stofa-geo.ts`, `sets/stofa-paint.ts` (all new);
  - `kit/car.ts`, `kit/kassi.ts`, `look/caustics.ts` (all new);
  - `look/fx-world.ts`, `look/lights.ts`, `look/grade.ts`.
- **App:** `src/Root.tsx`, `src/kaflar/registry.ts`.
- **Tests:** `tests/kafli07.world.test.ts`, `tests/shared-moves-k7.test.ts` (both new); `tests/lights.test.ts`, `tests/daylight.test.ts`.
- **Sizes:** every file is ≤ 368 lines; the largest new one is `kafli07/cast.ts` at 341. `toon.ts` is untouched.

## 9. Concerns

1. **Moves beyond the brief's three.**
   - The car moved to `shared/kit/car.ts`. It was reused for the parked car, so the rule required a move rather than a copy.
   - `STREETS_X/Z` moved into `kafli01/geo.ts`, so Kafli 7's `geo.ts` can stay free of three.js.
   - Both are pure and proven, and each has its own commit.
2. **The fx-world move covers the sea effects only.** "Steam" had already moved (Kafli 4). The move covers glints, `seaPath`, whitecap and wake, and the wake's reuse is the boat coming in at dusk (row 3). `seaPath` gained an opt-in trailing `y`.
3. **Some of stofa stayed in Kafli 1.** `kafli01/stofa.ts` keeps Kafli 1's per-row staging, which depends on its BEATS; only the hug spot moved. The set's own materials keep the pilot's `k1:` keys, because a canvas texture is seeded by its key. Renaming them would change Kafli 1's planks and wool, so only the opt-in parts use `set:stofa:` and `kit:kassi`.
4. **`rokkur` is a daylight-pack preset.** As the brief asks, the puffin slope at dusk opts into the pack. Its neutral key and lifted shade mean the dusk lives in the sky, the grade and the vignette, not in darkness. The narration says "Í myrkrinu", so 7.2 may want the slope shots later, or darker, within the pack. The pilot island's own grass is a saturated lime under every light; that shows in the night verges (rows 9 and 10) and on the slope.
5. **Two stylisations of the island.**
   - Höfðavík is placed on the pilot coast's south bend under Helgafell, because the pilot island has no Stórhöfði isthmus.
   - Stórhöfði is added as a headland across the bay, about 450 m off.
6. **Kafli 7's own world objects** (not the pilot's code):
   - Heimaklettur's shadow casting is off in Kafli 7's World. It is this World's mesh, and its facets striped the slope at the low key.
   - This World's sea uses a calmer texture.
7. **`haf` is chapter-local** (`kafli07/haf.ts`). No later chapter reuses it, so the move-on-reuse rule keeps it local. `caustics.ts` lives in `shared/look`, because it is the shared `underwater` preset's opt-in effect.
8. **The room's lavender.** The frozen `evening` turns the shaded cream wallpaper lavender in the dim corner (row 13: violet 0.09). If the ≥ 7 gate flags it, the remedy is an opt-in lamp preset like Kafli 4's `salur`, never a change to `evening`.
9. **Build cost.** `buildHeimaeyToday` also builds the town's ash batch and discards it. Stills render at about 7–10 s each at scale 0.5.
10. **Script cuts are not built around.** The Skotlisti may lose rows under Ruling 10. The world is built for all 34 rows, so a cut removes shots, not sets.

---

# Fix round 1 (review 1, Ruling 26)

**Base:** deb8ebd. The controller's 5327d75 (the skill) landed on top first. **Commit:** `24069f0 Kafli 07: heimur, lagfæringar eftir rýni 1`, one commit. The `gradedGrid` extraction is interleaved with the fixes in the same three files, so it couldn't be split cleanly without interactive staging. Its purity is proven separately below. Only my own paths were staged, and `.claude/` was not touched.

## What changed, item by item

- **I1, row 33 (s_450).** I took Option B. Sóley holds the chick in front of her chest, the way row 10's `soleyPick` does.
  - Hands at `[256, chin+101]` and `[354, chin+95]`, both outside the head's silhouette.
  - The chick is drawn in `over` at 0.36 scale, with its wings flapping (`fl = q(sin(14t), 4)`, under the key `{ fl }`).
  - The toss is left for 7.2.
- **I2, row 19 (s_350).** `drawLundi` is redrawn, and its colours are exported as `LUNDI`.
  - It fits the 600 × 1000 card. The test checks the coverage box within `[4, 596] × [4, 996]` for both directions, stroke 0, 0.5 and 1, with and without eels. r0 reached x1 = 612.5.
  - Three silver sandeels hang from the lower mandible, heads and tails drooping on both sides of it. They are drawn first, and then the bill on top of them: red, with the grey base plate, the yellow stripe, the grooves and the rosette.
  - It has a white face disc, a dark back and a stubby body, so it reads as a lundi, not a penguin.
- **s_90 / brekka.** All in `brekka.ts`; `rokkur` is untouched.
  - **The burrow mouths.** Each is an unlit near-black ellipse with its own chapter-keyed `MeshBasicMaterial` (`k07:burrowIn`, `#0b0909`). It stands near upright and leans out 0.22 rad, so it reads both face-on and from row 30's camera up the slope.
    - A green turf lip arches over the top, on a raised bank above the mouth (+0.12 m).
    - The burrows don't cast shadows; their discs had drawn shadow lines down the slope.
  - **The grass.** Grid tones are now `#9cb094` / `#8e9b86`, with dry `#b2b39c` and soil `#6e5a4c`. The near and macro textures are neutral greys.
    - The patch base is a Catmull-Rom spline over the mountain's facets, with `lift = 0.02 + dip`. That removes the facet creases with no poke-through: the worst raw − patch is −0.115 m.
    - The tussocks use a smooth softplus, because a `max(0, noise)` kink drew a line at the grazing lens.
  - **Heimaklettur's grass in the slope's shots.** It takes the patch's grey-green: a per-vertex desaturation (`duskColours`) swapped in per shot (see M1).
  - **The long diagonal black line under the chick** (in r0 too). This was the ink drawing the occluding crest of the spoil heap, seen from the grazing lens.
    - The heap is now low and broad: 0.12 m, along σ ≈ 0.39 m (it was 0.22 m, along σ ≈ 0.21 m).
    - I proved the cause by rendering with the heap removed, and by ruling out the burrows and the card shadows with debug renders.
- **s_450 / fjara.** Stórhöfði has dark basalt cliffs (`#3f3d43`–`#4d4a4f`, with a moss fleck) and a grey-green crown (`#8a917a` / `#7b846c`). Only `fjara.ts` changed.
- **M1.** `brekka.ts` no longer writes `hk.castShadow`. `World` keeps this World's own Heimaklettur mesh, its own colour attribute and its dusk attribute. In `update()`, every shot sets `castShadow = w !== "brekka"` and the colour attribute.
  - I checked that two Worlds get separate meshes, geometries and attributes, so a crossfade doesn't share them.
- **M2.** `pysja()` quantizes `flap` (8 steps) and `blink` (4) once, then uses those values both in the key and in the drawing. Row 33's `over` draws with the `fl` its key names. Row 19 draws with the quantized `stroke`.
- **M4.** `eyjar.ts` `armDir` uses `STREETS_Z.find(...)` / `STREETS_X.find(...)`.
- **M5.** `haf.ts` `shaftTex` (key `hafShaft2`) fades over its top 56 of 512 px: `v *= min(1, y/56)^1.5`.
- **M6.** `gradedGrid(xs, zs, at, uvScale)` is added to `src/shared/kit/terrain.ts`, and `haf.ts`, `fjara.ts` and `brekka.ts` use it.
  - Geometry digests were identical before and after the refactor.
  - The change is additive to shared code: no other chapter calls it.

## Tests (RED first)

New file: `tests/kafli07.cards.test.ts`, with 4 tests. All 4 were RED before the code, each for the stated reason:
- **M2:** a raw `flap` drawn under its rounded key.
- **M1:** Heimaklettur's `castShadow` flipped after the slope was built.
- **I2 bounds:** x1 = 612.5 > 596.
- **I2 order:** `LUNDI` undefined.

All 4 pass now.

Suite results:
- `npx vitest run`: 38 files, 383 tests passed. That includes the per-draw guard (`expectPerDrawSafe`) on all 24 sampler shots.
- `npx tsc --noEmit`: 0.
- `npx tsc --noEmit -p tests`: 0.
- `python3 -m pytest -q`: 129 passed, 2 skipped, 1 xfailed.

## Regress and cmp (run alone; nothing else was rendering)

- **`tools/regress.sh`:** all 11 stills byte-identical (50 s). The outputs and log are kept in `out/k7w/r1-regress/`.
- **Kafli 02–06 stills from the live tree** versus a clean export of deb8ebd:
  - frames: Kafli02 30/180/900/2280, Kafli03 10/230, Kafli04 130/410, Kafli05 50/210, Kafli06 10/230;
  - result: 12/12 `cmp`-identical;
  - stills and log are in `out/k7w/r1-cmp/`.

## Stills and measurements

- All 24 stills were re-rendered into `out/k7w/s_*.jpg`. The r0 stills are kept in `out/k7w/r0/`.
- The sheet, with the pilot row, is `out/k7w/sheet.jpg`.
- `still_check.py` exits 0.
- `haze.txt` and `magenta.txt` are in `out/k7w/`.

Stills that differ from r0:
- **s_90, s_350, s_430, s_450:** the fixes.
- **s_270–s_410:** the shaft fade.
- **s_110, s_130, s_150, s_50, s_470:** small, card-local differences, from drawing the chick with the quantized flap and blink (M2).
- **Eyjar shots after the slope:** Heimaklettur's shadow is restored there (M1).

Measurements:

| measurement | r0 | r1 |
|---|---|---|
| s_90 lit grass (two regions), hue / sat | 76–80 / 0.86–0.87 | 79–87 / 0.36–0.39 (≤ 0.45; just above Geysir's 0.21–0.34) |
| s_90 lime share (magenta.py "green") | 0.342 | 0.002 |
| s_90 burrow mouth, luma | brown disc | 0.01 (rgb 0, 2, 15) |
| s_430 shade grass, hue / sat | lime share 0.355 | 148 / 0.15 (the far island's pilot lime stays: share 0.190) |
| s_450 Stórhöfði cliff, hue / sat / luma | — | 276 / 0.13 / 0.27 (violet share 0.003) |
| s_450 crown, hue / sat | lime | 80 / 0.23 |
| s_450 lime share / warm-light share | 0.208 / 0.124 | 0.002 / 0.012 |

`haze.py`'s "brownMud" on s_90 rose from 0.04 to 0.30. That metric counts any mid-value olive at saturation 0.2–0.55, and Geysir-band grass falls inside it by definition. It is the intended desaturation, not mud.

## Readiness self-check (changed stills; the rest are as in section 7)

| still | row | readiness | note |
|---|---|---|---|
| s_90 | 5 | YES WITH | The chick stands in front of a black burrow mouth under its turf lip, and the long line is gone. 7.2 framing as in section 7: aim lower and further left. |
| s_350 | 19 | YES WITH | It reads as a lundi: white face, a striped bill on top of the eels, inside its card. The eels are thin and pale at sampler size, so 7.2 should push in. |
| s_430 | 30 | YES WITH | The burrows read as dark mouths under lips. The shaded slope is grey-green-cyan (hue 148), and the far pilot island is still lime. Framing as in section 7. |
| s_450 | 33 | YES WITH | The two-handed hold reads: both hands outside the head, the chick at her chest. Stórhöfði is dark basalt. 7.2: push in (chick ≥ 8 % of height) and add the toss. |
| s_270–s_410 | 15–24 | as in section 7 | The shafts now fade at the top. |

**Tally (all 24):** 0 NO, 7 YES, 17 YES WITH.

## Concerns (round 1)

1. **Grass saturation is 0.36–0.39, not 0.21–0.34.** That is under the ≤ 0.45 cap but above Geysir's band. Less saturated material tones (`#9cb09a` / `#8e9b8c` measured 0.33–0.34 lit) pushed the always-shaded slope of row 30 toward cyan (hue 158–185), so I kept the slightly greener pair.
   - The shade's cyan tint is `rokkur`'s blue shade light. Under the key rule, row 30's slope is always in shade.
2. **Per-shot Heimaklettur colour swap.** In the slope's shots, Heimaklettur's vertex colours are swapped to a desaturated copy through `geometry.setAttribute`. It is per World and per shot, so the rest of the island (the pilot's lime) is unchanged; that shows in s_430's background.
3. **The burrow design** is a leaning near-upright ellipse (lean −0.22) with a half-torus lip. It reads face-on and from up the slope, but up close it reads as a stylised arch rather than a hole dug into the turf. 7.2 may want a camera that sees more of the bank.
4. **Out of scope, as ruled:** M3, the framing notes and the `dim` values. These open Task 7.2.
