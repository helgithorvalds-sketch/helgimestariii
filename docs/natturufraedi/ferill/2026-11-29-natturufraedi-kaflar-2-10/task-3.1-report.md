# Task 3.1 report: Kafli 03 world (Recipe W)

**Status:** DONE_WITH_CONCERNS. The work is built, tested and pushed. No still reaches 7 by my own conservative reading. The Ok landscapes are the weak part; see Concerns.

**Commits** (pushed to `claude/amazing-gauss-pxcxzh`):
- `dfcd5bf` Kafli 03: sameiginleg hjálparföll færð í shared (noise, withMacro, placeClouds). These are pure moves.
- `67ff7f3` Kafli 03: heimur, persónur og ljós.

## What I built, scene by scene

There is one World (`src/kaflar/kafli03/world.ts`). Each shot shows only its own set and lights it through the shared rig (`shotSun`, `lightRig`, `aimSun`, `applyLook`, `placeClouds`). The sampler (`story.ts`) has **14 shots of 20 frames each (TOTAL 280)**, one for each Skotlisti row whose world elements differ. All outdoor keys come from the table `KEYS`: ok az 118 / el 26, skjoldur 112/28, jadar −120/24. Every one is within ±(100–130) and 22–32, and the test pins this.

| # | frames | row | scene / set | light | what the still shows |
|---|---|---|---|---|---|
| 1 | 0–20 | 1 | ok | goldenday + mist | The camera is just above the line's leader, looking down it. The line of people in dark anoraks climbs toward the lens out of the fog, with solemn faces (neutral, some looking at their feet). Mist bands drift past. A fog-coloured "mist wall" ~70 m out hides the far slope and its ink. |
| 2 | 20–40 | 3 | ok | goldenday | A high wide shot over Ok's top toward the north-east: the painted rubble plateau, the crater with its 2019 remnant patch, and Langjökull white on the horizon. |
| 3 | 40–60 | 4 | ok | goldenday | Up on a rock north-west of the stone. The stone is big in the foreground. The two teen kids (stern) carry the copper plaque toward it, its face toward us. The far side of the ~100-person ring stands behind them. There is no sky. |
| 4 | 60–80 | 7 | ok | goldenday | Aerial from the south-west. Okjökull in the 1980s (R ≈ 1 km) is a thick white cap with steep margins. Yellow inked arrows show the creep outward, each turned in the picture to its own outward direction. Langjökull is far off. |
| 5 | 80–100 | 9 | ok | goldenday | The same camera with ice 0.07: a few grey patches left on the rubble dome. |
| 6 | 100–120 | 29 | ok / jadar | goldenday | A close-up of a patch's lip of dirty ice (profiled top, front face, undercut), with drips falling off the lip, glints, a trickle running toward the lens, and wet pebbles on its own fine ground patch. |
| 7 | 120–140 | 5 | skjoldur | goldenday | Risen over the stone. The stone's top and the plaque are low in the frame, with bare grey rubble beyond and the horizon. |
| 8 | 140–160 | 6 | skjoldur | goldenday | Close on the plaque's foot. "415 ppm CO₂" lights up as an HDR emissive mask, so the bloom catches it. |
| 9 | 160–180 | 31 | skjoldur | goldenday | Close on the last sentence. Its words light up one by one (`words` = 3 → 4.6). |
| 10 | 180–200 | 12 | herbergi | evening | Sóley (whistle) sits on her bed by the headboard, holding her tablet with the plaque's photo on its screen. The dusk window of Eyjafjörður is behind her. |
| 11 | 200–220 | 16 | herbergi | evening | Low and close on Kári (grin) with his arm raised to the ceiling. The paper lamp is above him and the dusk window behind. |
| 12 | 220–240 | 21 | herbergi | evening | Sóley (smile_closed) in her duvet cocoon, her head poking out, with posters behind. |
| 13 | 240–260 | 22 | herbergi | evening + thermal | Thermal view. The room is cold blue-violet (grey-scale albedo × violet). Sóley's card is recoloured by heat: a yellow face, red, magenta at the edges, with the ink kept. A hot glow sits on the duvet and heat wisps leak out. The lamp is hot. |
| 14 | 260–280 | 28 | herbergi | evening | Sóley (pained, sweat drops) under a pile of 3–4 duvet tiers in different covers. Kári (laugh) holds another folded bundle. |

**World contract** (pure `geo.ts`, re-exported from `story.ts`):

- **Ok:** `okHeight` / `okProfile` give a shield with a steeper scree ring, creased radial gullies, crown mounds, the crater with its lake, and the hikers' spur.
- **Ice cap:** `iceThick(x, z, k)` is monotone in k: a thick cap at 1, patches in `HOLLOWS` at ≈ 0.05, nothing at 0. `ICE` sets the cap; the arrows come from `arrowAt`.
- **Hikers:** `hikePath` / `hikerAt` give single file on the ground, the leader highest, walking uphill.
- **Ceremony:**
  - `STONE`, `STONE_FACE` and `PLAQUE` place the stone and its plaque.
  - `RING` / `crowd()` give 100 people, 14 of them children.
  - `kidsAt(walk, press)` gives the kids either side of the plaque, its middle, and the way its face points. It faces the way they walk, then turns to the stone's face as they press.
- **Plaque text:** `PLAQUE_LINES` and `LAST_SENTENCE`. The text is "Bréf til framtíðarinnar", with the date and 415 ppm CO₂ on lines of their own.
- **Places and faces:** `EDGE`, `LANGJOKULL` and `HERB_AT`; `FACES(row, k)` for the room.
- **ShotDef state:** `ice`, `arrows`, `walk`, `press`, `lit`, `words`, `duvets`, `thermal`, `mist`, `clear`.

**Cast** (`cast.ts`, shared cards):
- Sóley and Kári use `whistle`, `grin`, `smile_closed`, `relief`, `pained` and `laugh`, and the room's warm lamp and fairy-light glows.
- Ten adult outfits (2019 anoraks, lopapeysur, beanies) and four child outfits fill the ring and the line. In the ring they face the stone and share canvases by outfit, expression and facing.
- The two plaque kids are teens in their own outfits.

## Shared moves and additions

**Moves** (commit `dfcd5bf`, pure; Kafli 02 imports them):
- `noise`: `shared/kit/terrain.ts` → `shared/math.ts`. terrain.ts re-exports it, so pure `geo.ts` can use it without three.js.
- `withMacro`: `shared/kit/sandur.ts` sandMat's world-position macro shader → `shared/look/macro.ts`. It generates the identical GLSL string and the identical program cache key `|sandMacro2` for sandur. Ok's ground is its second user.
- `placeClouds`: the heading cloud placement in `kafli02/world.ts` → `shared/look/rig.ts`, with `{dist, elev}`. Kafli 02 passes `{2.2, 0.3}` and `{1, 1}`, which give identical floating-point math.
- `crevasseTex`: now exported from `shared/kit/jokull.ts`, as a new export.
- **Verified:** Kafli 02 stills at frames 10, 50, 150 and 210, rendered from a worktree of HEAD and from the new tree, are byte-identical (cmp).

**Additions** (commit `67ff7f3`, all opt-in):
- **`src/shared/sets/herbergi.ts` and `herbergi-paint.ts`:** `buildHerbergi({ seed?, season: "haust" | "vetur", city: "akureyri", lamp, radiator, torch })`.
  - Named parts: bed, duvet, window, view, curtains, door, handle, switch, ceilingLamp, fairy, and the opt-in lamp, radiator and torch.
  - Layout constants for later chapters: `ROOM`, `BED`, `BEDSIDE`, `LAMP`, `WINDOW`, `RADIATOR`, `DOOR`, `HANDLE`, `SWITCH`, `DESK`, `TORCH`, `CEIL_LAMP`.
  - `duvetMat(v)` provides four covers.
  - `setHerbergi(room, { lamp, ceiling, fairy })` sets the room's lights per room: each emissive part reads its own room's state in `onBeforeRender`, so the two layers of a crossfade keep theirs.
  - The shell (floor, ceiling, walls, trim) receives shadows but never casts them, so a camera-relative key lights the interior.
  - The season changes only the painted view (autumn dusk or winter snow); a test pins this.
  - The radiator sits under the window, with the floor in front of it clear for Kafli 10, row 13.
- **Light presets `goldenday` and `evening`:** added to `lights.ts` LIGHTS/LOOK and `grade.ts` GRADES/strength. The finished presets' sha256 fingerprint test still passes.
- **`toon.ts`:** an opt-in prop `"tablet"` (both hands at the chest, as with `photo`) plus `FrontOpts.screen(p, box)` to paint the screen. With neither set, every drawing is unchanged.
- **`shared/kit/batch.ts`:** `roundBox(sx, sy, sz, r, seg, puff)`, with analytic shell normals.
- Registered `Kafli03` in `src/Root.tsx` and `src/kaflar/registry.ts` (the sampler, with `CUES: []`).

## Tests (TDD)

New tests:
- **`tests/kafli03.world.test.ts`** (17 tests):
  - the sampler is contiguous with 20-frame shots;
  - every 3D Skotlisti scene is present and 3D (the Skotlisti has 31 rows; the scenes are bord, herbergi, ok, skjoldur);
  - the required rows exist, with their states;
  - the lights;
  - the key table;
  - the 8 builders (ok, ice, stone, edge, far, cocoon, bundle, herbergi) are deterministic, and the seeded ones change with the seed;
  - the cocoon grows with n;
  - the shield's shape;
  - the ice cap's cover and monotonicity;
  - the arrows lie above the ice and creep outward;
  - the hikers' file;
  - the ring of ~100;
  - the kids' walk and press;
  - the plaque's lines;
  - the room faces;
  - stateOf.
- **`tests/herbergi.test.ts`** (9 tests): determinism; each option's part is present exactly when asked for; every room's parts; an option only adds its own part; the season changes only the view; the layout agrees with itself (bed, radiator, window, door, handle, switch); `setHerbergi` is per room.
- **`tests/lights.test.ts`** (+2 tests): golden day lies between day and sunset; interior evening is lamp-warm, dusk-cool, with shadows from the cast and a grade.

RED, run before implementing (`npx vitest run tests/kafli03.world.test.ts tests/herbergi.test.ts tests/lights.test.ts`): Test Files 3 failed. The failures were:
- `Cannot find module '../src/kaflar/kafli03/story'`
- `Cannot find module '/src/shared/sets/herbergi'`
- `goldenday preset: expected undefined to be defined`
- `evening preset: expected undefined to be defined`

GREEN, on the final tree:
- `npx vitest run`: 16 files, **143 passed**.
- `npx tsc --noEmit` and `npx tsc --noEmit -p tests`: clean.
- `python3 -m pytest -q`: 129 passed, 2 skipped, 1 xfailed. No Python changed.
- `python3 tools/still_check.py out/k3w/*.jpg`: exit 0. Lumas range 0.39–0.63.

## Regress

I ran `tools/regress.sh` on the final commit `67ff7f3`: **all 11 stills byte-identical** (GeysirShort 100/800/1500; Kafli01 50/360/623/905/1376/1797/2147/2470). The outputs are kept in `natturufraedi/out/regress/`.

## Stills (scale 0.5) and the sheet

All 14 were rendered from the committed tree:
- `natturufraedi/out/k3w/s_10.jpg` (row 1)
- `s_30` (row 3)
- `s_50` (row 4)
- `s_70` (row 7)
- `s_90` (row 9)
- `s_110` (row 29)
- `s_130` (row 5)
- `s_150` (row 6)
- `s_170` (row 31)
- `s_190` (row 12)
- `s_210` (row 16)
- `s_230` (row 21)
- `s_250` (row 22)
- `s_270` (row 28)

The sheet with the pilot row (Kafli01 regress refs) is **`natturufraedi/out/k3w/sheet.jpg`**.

## Self-scores (conservative, /10 against the pilot)

| still | row | score | the main weakness |
|---|---|---|---|
| s_10 | 1 hikers in fog | 5.0 | The faces and line read, but the slope's steepness doesn't, and the top ~45 % is empty fog. |
| s_30 | 3 summit wide | 4.5 | The ground is busy and blotchy; the haze band is pale; the 2019 crater patch reads as a white lake; there is no clear Ok silhouette. |
| s_50 | 4 ceremony | 6.0 | It reads well (kids, plaque, crowd). The stone's lichen is crude, its shade side navy, and the ground busy. |
| s_70 | 7 ice cap before | 5.0 | The cap and arrows read. The flanks are flat and a large pale haze sits above them. |
| s_90 | 9 last patches | 4.5 | The patches are small and white rather than grey; the dome is dull. |
| s_110 | 29 melting edge | 4.5 | It reads as a slab of ice with drips. The trickle is a stiff blue ribbon and the far background is a pale lined field. |
| s_130 | 5 over the stone | 5.0 | The plaque is small at the bottom; the rubble beyond reads, but flat. |
| s_150 | 6 plaque 415 | 5.5 | The glow reads. The copper is flat orange and the stone below is a grey blur. |
| s_170 | 31 last sentence | 5.5 | The words light correctly. It is a flat board at phone size. |
| s_190 | 12 Sóley + tablet | 6.0 | The face, tablet and dusk window read. The light is fairly even, the evening only moderate. |
| s_210 | 16 Kári points up | 6.0 | Big and expressive, but the raised arm reads as a wave rather than a point. |
| s_230 | 21 cocoon | 6.5 | Strong read and face. The wall behind is flat. |
| s_250 | 22 thermal | 6.0 | Reads as thermal. The face is more yellow than white-hot, and there is no thermal UI yet. |
| s_270 | 28 duvet pile | 6.0 | It reads. Sóley is small behind the pile. |

**Mean ≈ 5.4.** The room shots are close to the bar; the Ok landscapes are not.

## Files changed

- **New:**
  - `natturufraedi/src/kaflar/kafli03/{Kafli03.tsx, geo.ts, story.ts, world.ts, build.ts, paint.ts, props.ts, cast.ts, fx.ts}`
  - `natturufraedi/src/shared/sets/{herbergi.ts, herbergi-paint.ts}`
  - `natturufraedi/src/shared/look/macro.ts`
  - `natturufraedi/tests/{kafli03.world.test.ts, herbergi.test.ts}`
- **Modified:**
  - `src/Root.tsx`
  - `src/kaflar/registry.ts`
  - `src/kaflar/kafli02/world.ts` (it only imports the moved `placeClouds`)
  - `src/shared/math.ts`
  - `src/shared/kit/{terrain.ts, sandur.ts, jokull.ts, batch.ts}`
  - `src/shared/look/{rig.ts, lights.ts, grade.ts, toon.ts}`
  - `tests/lights.test.ts`
- Every file is under 300 lines.

## Concerns

1. **Look: no still reaches 7 by my reading, and the Ok exteriors are weakest (mean ≈ 4.9 for rows 1, 3, 7, 9, 29, 5).**
   - Ok's real top is a broad, flat gravel plateau. In a 9:16 frame it tends to fill with ground or haze.
   - The painted rubble (rubble texture + macro + vertex patches) still reads busy at distance.
   - Row 3 needs a composition with a readable summit silhouette.
   - Rows 7/9 need livelier flanks.
   - Row 29 needs a better trickle (a ribbon with glints and foam) and a background.
   - The room shots (≈ 6–6.5) are nearer the bar; their evening light is still fairly even.
2. **Ink in the mist (row 1).** The shared ink pass keeps lines dark on fogged terrain (fogInk 0.3), and its fade is per film, not per shot. I hid the far slope behind a fog-coloured plane that writes depth, so the ink skips it. A per-shot ink fade would need a `shared/film.tsx` change; I did not make one.
3. **Stylisations to confirm:**
   - The cap is the 1980s Okjökull (R ≈ 1 km, thickness scale 58 m, steep margins), not the early-1900s cap.
   - Langjökull is brought in to ~14 km and scaled down so the haze leaves it white.
   - The 2019 remnants (k = 0.05) include a patch in the crater.
   - The hikers climb toward the lens in front view (the Skotlisti gives them a face, `neutral`), not in profile.
   - The plaque is Icelandic only (the real one also has English), with manual line breaks in the DejaVu Serif system font, so it never waits on a web font.
4. **Row 16:** "Kári bendir upp" uses the existing `wave` arm (a raised hand). A true pointing hand would be a new opt-in pose in `toon.ts`.
5. **Row 4's plaque turn:** the plaque faces the way the kids walk and turns to the stone during `press`. Task 3.2 should time the turn to the words.
6. **Thermal (row 22)** is an override in world.ts of the evening preset (cold violet two-tone, grey-scale albedo) plus a canvas "color" recolour of Sóley's card. It is not a shared preset. `fxThermalBar`, a scale bar, is drawn in fx.ts for Task 3.2's overlay but is not used yet.
7. **herbergi in later chapters:** Kafli 5's door handle, switch and window and Kafli 10's radiator and torch are all in the set. `setHerbergi`'s `ceiling` drives the paper lamp; Kafli 3 uses 0.55.

## Fix round 1 (look round 1)

This round is built on da9e218 (Task 0.3's daylight pack). It works through every item on the updated must-fix list from `task-3.1-review-1.md` and `task-0.3-review-1.md`. Per-shot framing is left to 3.2; I moved sampler cameras only where the new work had to show (rows 3, 29 and the new press shot).

### What changed

**Hygiene**
- `goldenday` is gone from `lights.ts` (Light, LIGHTS, LOOK), from `grade.ts` (GRADE_GOLDENDAY, GRADES, GRADE_STRENGTH) and from CONTACT; it now falls back to `warmday`.
- `grep -rn goldenday src tests` returns nothing.

**Shared minors**
- `macro.ts` exports `DAYLIGHT_FADE` ({micro [25, 60], macro [600, 2000]}). It replaces `OK_FADE` and Kafli 2's `SAND_FADE`; the values are the same, and so is Kafli 2's material key.
- `tests/helpers/daylight.ts` holds `describeDaylightChapter()`. Kafli 2 and Kafli 3 each call it from their own world test, and `tests/daylight.test.ts` keeps only the pack's own checks.
- `shared/math.ts` gains `vnoise`, a non-periodic hashed value noise with two rotated octaves. `groundCol` thresholds `vnoise`, never `noise`, so its patches no longer sit on a lattice.

**Cast** (`toon.ts`; opt-in only, so the existing drawings are unchanged and regress stays byte-identical)
- `FrontOpts.point` gives a pointing arm with an index finger. Kári points up in row 16 (I3), and `pointTip()` exposes the finger's tip.
- `FrontOpts.reach` takes `[{side, to}]` and bends the elbow outward so the hand lands exactly on a card-space point.
  - In row 4 the kids each put a hand on one of the plaque's side edges (I4). `kidsAt` returns `hands`, and `cast.ts` projects them into card space with `onCard`.
  - Kári's two hands hold the ends of the duvet bundle (`BUNDLE_AT`).
- In the sitting pose, the tablet is gripped at its bezel; the hands no longer sit over the screen.
- Sóley's row-12 face is now `curious` (open eyes, small "o"), replacing the sleepy `whistle`.
- `plaquePhoto` is redesigned.

**Palette (I5)**
- Cool-grey scree `#9c9fa3`, a paler crown `#b9bbbd` and darker flanks `#5d5f66`. The flanks darken with distance, slope and the gullies' creases.
- The far land is `#8a8d90` and the highland is grey with no map.
- Moss is a true green `#6f9a4e`, as sparse accents between 950 m and 4.5 km, and none on the crown.
- Lichen on the boulders is muted (10 low-contrast rosettes, "boulder2").

**Ok**
- The rubble is repainted ("rubble2": angular shards, a gravel layer, rims only on big stones). The melting edge has its own fine wet-pebble ground.
- **Langjökull now sits on the land.**
  - Its foot is 30 m below the lowest point of the far land on its rim, and its top is 820 m above the land.
  - It is a lobed dome with nunataks (R 6.2 km), grey-blue ice, no map.
  - It casts no shadow.
- **The ice cap lies on `okBed`.** That is the shield, mounds and crater with no gullies or rubble, so the cap is a smooth convex dome (exponent 0.55).
  - The crevasse map is gone (it streaked on the flanks).
  - Blue ice shows only on the thin, steep margin.
  - The 2019 patches are grey and grimy (`#686b71` / `#46474d`) and lie in north-facing hollows outside the crater, so the lake shows.
- **Ok from the air**
  - V-shaped radial gullies that the ink takes; darker flanks.
  - A raised crater rim (+9 m Gaussian).
  - A darker lake material ("lake3").
  - The scattered far boulders cast no shadow; their long low-sun shadows had made parallel dashes.
- **New this round (late):**
  - The rubble's lumps now fade out between 220 and 420 m from the top, and the finer 10–25 m sine term is gone. Both aliased on the polar grid's rings into fine radial moiré stripes across the flanks in rows 7–9 and into dotted lines in row 3.
- **Row 1's spur** now climbs at a steady 16–19° along the path: the slope ring is 0.29, the rubble and gullies are damped on the spur, and a rounded crest runs along it.
- **The melting edge (row 29):**
  - The ice has a top, lip, face, runnels and an undercut.
  - A five-column trickle in a darker wet margin, using `trickleTex`.
  - The pebble ground, and drips.
  - The camera was moved closer and lower so all of this shows.
- **Two extra stills:**
  - **Row 8 (mid-thaw):** ice [0.45 to 0.35], arrows fading.
  - **Row 4 press:** walk [1, 1], press [0.45, 0.62], on its own camera (key 40) from the stone's south-east.

**Plaque**
- The copper is a metal: "plaqueFace2" has oxidised edges, verdigris in the engraving and a deeper engraving. The world adds a sheen after the emissive map.
- The edge bar is dark copper `#5a3422`, and the rim width is 0.011.
- The stone has a close-up face texture ("stone2", planar UVs) and a soft contact halo behind the plaque.

**Room**
- The evening shade is cooler and darker: `[0.26, 0.26, 0.48]`, lit `[1.46, 1.12, 0.74]`. The wall is `#6a82a0`.
- **Thermal (row 22):**
  - The palette is deep violet: lit `[0.16, 0.12, 0.42]`, shade `[0.07, 0.05, 0.2]`, view `#1c1240`.
  - The room's and the cocoon's maps swap to white while it is on, so the textures don't fight the false colour.
  - Sóley's card uses a colour ramp layer plus a "screen" white-hot core.
  - `fxHeatRim` adds a heat rim, with 7 heat wisps.

**Minors**
- Whether the ceremony's people are there is now an explicit `ShotDef.crowd` flag, not `ice < 0.1`.
- Stale comments are fixed, including cast.ts's header.

### TDD

The RED run was saved before any implementation: `scratchpad/k3/red-r1.txt`, 12 failed / 64 passed. It covered:
- DAYLIGHT_FADE;
- `pointTip` (finger above the crown) and `reachArm` (the hand lands on its target, the other is unchanged);
- the three `vnoise` checks (deterministic and smooth, non-periodic, thresholded hits not in rows);
- the sampler rows (press and row 8);
- the crowd flag;
- the spur at 15–19°;
- the kids' hands on the edges within arm's reach;
- Langjökull's foot sunk into the land, with R 5–6.5 km;
- the crater rim more than 4 m up and no hollow in the crater.

The lights test also asserts that `goldenday` is gone.

The moiré fix has its own RED and GREEN:
- With the old rubble terms, the ring-midpoint test fails: RMS 0.184 m against a 0.15 m limit at 450–900 m (`scratchpad/k3/red-moire.txt`). After the fix it is about 0.01 m (450–900) and 0.115 m (900–3000; that is the gullies' V-kinks).

The palette test asserts:
- crown luma minus flank luma ≥ 0.15;
- no moss on the crown;
- moss on 0–30 % of the flank;
- no warm cast.

It was written *after* `groundCol` was reworked (it passes; it locks the palette in). I did not see it fail first.

**GREEN:** `npx vitest run` passes 181/181 in 19 files (with the moiré and palette tests). `tsc --noEmit` and `tsc --noEmit -p tests` are both clean. `pytest -q` gives 129 passed, 2 skipped, 1 xfailed.

### Regress

`tools/regress.sh` reports all 11 stills (Kafli01 ×8, GeysirShort ×3) **byte-identical**, and the outputs are kept in `out/regress/`. Kafli 2 renders with the same fade values and the same material key, so it is unchanged by construction; I did not re-render it.

### Stills and the sheet

There are 16 stills at 0.5: `natturufraedi/out/k3w/s_{10..310 step 20}.jpg`. In order:

| still | row |
|---|---|
| s_10 | 1 |
| s_30 | 3 |
| s_50 | 4 |
| s_70 | 4-press |
| s_90 | 7 |
| s_110 | 8 |
| s_130 | 9 |
| s_150 | 29 |
| s_170 | 5 |
| s_190 | 6 |
| s_210 | 31 |
| s_230 | 12 |
| s_250 | 16 |
| s_270 | 21 |
| s_290 | 22 |
| s_310 | 28 |

The sheet, with the pilot row under it, is `natturufraedi/out/k3w/sheet.jpg`. `tools/still_check.py` flags none.

Measurements (`k3rev/stats.py` / `haze.py`):

| still | row | lumaStd | massStd | busy | sat | paleHaze | top/bottom luma |
|---|---|---|---|---|---|---|---|
| s_10 | 1 mist | .219 | .206 | .010 | .17 | .53 | .72/.31 |
| s_30 | 3 summit | .170 | .154 | .016 | .10 | .11 | .61/.39 |
| s_50 | 4 ceremony | .149 | .084 | .053 | .18 | .00 | .37/.48 |
| s_70 | 4 press | .211 | .143 | .055 | .33 | .02 | .58/.40 |
| s_90 | 7 cap | .274 | .253 | .016 | .13 | .34 | .69/.33 |
| s_110 | 8 thaw | .210 | .193 | .012 | .15 | .20 | .70/.31 |
| s_130 | 9 patches | .197 | .187 | .008 | .14 | .14 | .69/.30 |
| s_150 | 29 edge | .304 | .290 | .033 | .40 | .13 | .78/.18 |
| s_170 | 5 stone | .128 | .110 | .035 | .21 | .02 | .66/.48 |
| s_190 | 6 plaque | .147 | .076 | .083 | .55 | .00 | .44/.49 |
| s_210 | 31 sentence | .163 | .096 | .117 | .61 | .00 | .51/.42 |
| s_230 | 12 Sóley | .220 | .159 | .058 | .54 | .01 | .35/.50 |
| s_250 | 16 Kári | .206 | .150 | .038 | .43 | .02 | .52/.32 |
| s_270 | 21 cocoon | .198 | .149 | .049 | .59 | .00 | .34/.42 |
| s_290 | 22 thermal | .228 | .211 | .023 | .61 | .00 | .39/.50 |
| s_310 | 28 pile | .205 | .142 | .066 | .58 | .01 | .34/.29 |

brownMud is ≤ 0.08 everywhere; the Ok stills are 0.00–0.02.

### Self-scores (conservative, /10 against the pilot)

| still | row | score | the main weakness left |
|---|---|---|---|
| s_10 | 1 mist | 5.0 | Unchanged: half the frame is empty mist (framing is 3.2's). |
| s_30 | 3 summit | 5.0 | The rim, lake and ring read. The foreground is still a big pale rubble field, Langjökull's dome sits high and heavy, and the boulders' shade dots tint the crater bowl violet. |
| s_50 | 4 ceremony | 6.0 | The kids carry the plaque between them, hands on its edges. The stone is a grey mass at lower left. |
| s_70 | 4 press | 6.5 | Both hands are on the plaque against the stone, which reads. The two kids' heads crowd the frame's top. |
| s_90 | 7 cap | 5.5 | A clean convex white dome with arrows on a dark mountain. The flanks are plain grey; the far land and Langjökull are pale bands. |
| s_110 | 8 thaw | 5.5 | It reads as shrinking: an irregular edge and patches. There is a violet shade smear on the west flank. |
| s_130 | 9 patches | 5.0 | Grey patches round the crater and the lake read. The crown is still dull, with faint fine stripes left near the top. |
| s_150 | 29 edge | 5.0 | It reads as ice and pebbles with drips. The trickle is a glossy blue tube and the ice face too saturated. |
| s_170 | 5 stone | 5.0 | The stone's top and the plaque are low. The rubble beyond is flat; the sky is a cartoon blue. |
| s_190 | 6 plaque | 6.0 | Copper now reads as metal, with an edge bar and engraving. The stone below is still soft. |
| s_210 | 31 sentence | 6.0 | The sentence glows. It is a flat board. |
| s_230 | 12 Sóley | 6.5 | Curious face, tablet held by the bezel, a cooler evening. |
| s_250 | 16 Kári | 6.5 | A clear index-finger point up, and a big grin. |
| s_270 | 21 cocoon | 6.5 | Unchanged; the wall behind is flat. |
| s_290 | 22 thermal | 6.0 | A dark violet room, a white-hot head and a magenta body. The face is yellow-white rather than white, and there is no thermal UI yet. |
| s_310 | 28 pile | 6.0 | Kári carries the bundle by its ends. Sóley is small behind the pile. |

**Mean ≈ 5.75** (round 0: about 5.4). The room shots and the ceremony are near the bar. Ok's exteriors (rows 1, 3, 7–9, 29, 5) are still the weakest, at about 5.1.

### Concerns

1. **Sóley in row 12** is `curious`, not the handrit's `whistle`, because the review asked for less sleepy eyes. The FACES test asserts `curious`.
2. **`toon.ts` is 1286 lines.** It was already far over 500 before this round, and the new code (`point`/`reach`, about 40 lines) adds to it. Splitting it (for example the arms and hands into `shared/look/arms.ts`) is a shared refactor that touches regress, so I left it for a dedicated task.
3. **Langjökull is stylised:** it sits at about 19 km, not its real 25+ km, and its dome is exaggerated so it reads over the haze.
4. **The thermal map swap is per World:** `thermalMaps(on)` mutates the room's and cocoon's shared materials. A crossfade from row 22 into another room shot with both Worlds alive would show the swap in both. Task 3.2 should either avoid that cut or clone the materials.
5. **The Ok mesh's detail limit:** the rubble's lumps now exist only within about 420 m of the top. Beyond that, relief comes from the gullies, the vertex tint and the macro. Any future close-up beyond 420 m (row 29's edge is at 580 m) needs its own local ground, as row 29 already has.
6. **Row 1 is still mostly mist;** its framing is 3.2's.
7. **Row 29's trickle** still reads more as a blue ribbon than as water. A lower-saturation, broken, glinting stream would read better and is a candidate for round 2.

## Fix round 2 (look round 2)

This round is built on dd6f760 (Task 4.1's three commits). I read 9076727 first: `onCard`, `handOn` and `facingTo` now live in `shared/cast/cards.ts`, and nothing there touches what I changed. It works through the review-2 must-fix list (ledger Ruling 19).

### What changed

**1. The thermal swap is per draw (Important).**
- `world.ts` `thermalPerDraw()` runs once at construction. It chains `onBeforeRender`/`onAfterRender` onto every room or cocoon mesh whose two-tone (Lambert) material has a print map, plus the window's `view`:
  - **before the draw**, if this World's `thermalOn` is set: map to `WHITE`, and the view's colour to the thermal violet;
  - **after the draw**: put both back.
- `update()` now only sets `this.thermalOn`.
- The old `thermalMaps` and its `saved` map are gone, and so is the per-frame `view.material.color.set(...)`, which had the same page-wide fault.
- There are no clones, so the two-tone `onBeforeCompile` stays. `map` stays non-null, so nothing recompiles.
- The lamp's new pool (an additive `MeshBasicMaterial`) is left out of the swap on purpose: it is light, not a print.

**2. V1.**
- `warmday`'s shade is now `[0.46, 0.46, 0.50]` (was `[0.44, 0.44, 0.54]`) and its lift `[0.04, 0.04, 0.06]` (was `[0.05, 0.05, 0.10]`). b/r is 1.09 and it is still at or above the pack floor.
- Only Kafli 3 uses `warmday`; Kafli 4's `fortid` is its own preset.
- The violet smears are gone. Sampled at about the review's spots, the s_130 west flank is now (47, 57, 60), a dark grey-green moss shade (it was (71, 73, 112)), and the s_30 crater ring and the s_50 cast shadow read grey.

**3. V2.**
- `groundCol` adds a green-grey moss band (`MOSSG #647856`, weight 0.5–0.72) from about 1 km out. The true-green `MOSS` accents are lighter (0.3), and the crown has none.
- The far land is a new `farCol()`: olive `#5f6650`, dark olive `#474c3e` lava patches and moss. Its albedo luma is about 0.38 (sRGB); on screen it renders at about 0.5 under Langjökull.
- Skjaldbreiður and the fell inherit the olive.
- **Measured:**

  | Measure | Before | Now |
  |---|---|---|
  | Green share of the frame, aerials s_30/90/110/130 | 1.5–1.7 % | 15–20 % |
  | Mean saturation, those stills | 0.10–0.18 | 0.13–0.17 |

  The saturation is **still short of Geysir's 0.27–0.42**, because the subject is Ok's grey crown and the lower half of these frames is the crown at r < 1 km. Making the crown colourful would go against Ok's real look. The band shows clearly as the dark green-grey ring behind the cap, under Langjökull's olive foreground.

**4. Row 29.**
- **The trickle** is rebuilt:
  - 0.06–0.15 m across;
  - transparent (opacity 0.75, `depthWrite: false`);
  - its colours are the texture's (`trickle3`: a dark sky-grey film in long runs with short slips between them, a lighter mid-thread, and white glints);
  - on NOINK, so it has no ink outline.
- The ground's wet band under it is narrowed from 0.45 to 0.16 m, so the dark wet stones show through.
- The ice top has fewer, smaller dark dots (`dirtyIce2`: 50 dots of 0.6–1.8 px instead of 260 of 1–4 px; grit 900 at α 0.3).
- The ice face's blues are less saturated (`edgeIce5`).

**5. Kári's hands.**
- The bundle is now just behind his card's plane (`BUNDLE_AT [0.07, 0.74, -1.18]`), squared to it (`BUNDLE_ROT [0, -0.16, 0.06]`).
- It is 0.9 m wide and 0.3 deep, so its ends show past his body, and his hands (`reach` at ±0.42 m) are drawn on its ends.
- I moved row 28's sampler camera 0.17 m right so he and both ends are in frame.

**6. The artefacts.**
- **The dashes in s_110** were not stair-stepping. They were real slivers of ice: `iceThick`'s two `noise` terms (sums of sines) left rows of small islands at the thaw margin. They are now `vnoise`, and the dome weight is 0.78 so the cap stays more than 40 m thick at the top. The margin now has one island and no slivers.
- **The fine grid near the crater in s_130** was not shadow acne. I rendered it with the ice hidden and with no sun shadows, and the grid stayed. The cause was the crown's rubble-lump term, `2.2 * noise(0.9x)`: its 27 m diagonal sine striped the slope-driven vertex tint. It is now `2.4 * vnoise(x, z, 1/40)`, and the grid is gone.
- **Also:**
  - Row 8 had been staged as `ok`, not `air`. That gave it a 0.2 m near plane against 45 km of depth, and the `ok` fog. Row 8 is now `air`, like rows 3, 7 and 9.
  - The aerials take three times the shadow depth bias, which is safe for 0.16 m texels under a 16° sun.

**7. Evening.**
- The wall is darker: `#4c5e7c`, sRGB luma 0.36 (was `#6a82a0`, 0.50).
- The lamp has a warm pool on the back wall in the shared set: `lampPool`, a 1.5 × 1.3 m additive radial plane on NOINK. Its opacity is 0.32 × the lamp's glow, set per draw like the other glows.
- I moved row 12's sampler camera to the room's front, so Sóley, the lamp and its pool share the frame (s_230).
- The `evening` preset values themselves are unchanged from round 1. **They are now final and frozen:** `tests/lights.test.ts` has an `EVENING` sha256 over `LIGHTS`/`LOOK`/`GRADES`/`GRADE_STRENGTH.evening` (`a8a6451e…`). Kafli 4's hall and chapters 5 and 10 can rely on them.

**8. Nits.**
- The far land's doc comment (it named Þórisjökull) is rewritten and back on `buildFar`.
- Langjökull's comment now says about 19.4 km.
- The verdigris blobs on the plaque's rim are smaller (`plaqueFace3`).

### TDD

**RED, before the fixes:**
- `scratchpad/k3/red-r2-thermal.txt`: the new `tests/kafli03.thermal.test.ts` fails 3/3. The other World's maps were the `WHITE` DataTexture instead of their canvas textures.
- `scratchpad/k3/red-r2-full.txt`: 9 failed, all for the expected reasons:

  | Test | Why it failed |
  |---|---|
  | Wall luma | 0.498 > 0.38 |
  | Lamp pool | missing |
  | V1 bias | 1.227 > 1.1 |
  | Moss band | 0.04 < 0.6 |
  | `farCol` | missing |
  | Trickle | not on NOINK |
  | Ice margin slivers | islands of 704 and 640 m² |
  | Bundle | `BUNDLE_ROT` missing |
  | Palette | updated: flank moss ≥ 0.5 |

**Notes:**
- I rewrote the bundle test once to measure against the billboard's actual vertical, lens-facing plane, using the exact vertices instead of an AABB.
- `iceThick`'s change broke the existing "thick at k = 1" test (39.5 < 40), so I raised the dome weight rather than the test.
- **No test for the crown grid fix:** I verified it visually. The same goes for the air shadow bias, which is a render parameter, not a contract.

**GREEN:**
- `npx vitest run`: 223/223 in 24 files.
- `tsc --noEmit` and `tsc --noEmit -p tests` are clean.
- `pytest -q`: 129 passed, 2 skipped, 1 xfailed.

### Safety checks

- `tools/regress.sh`: **all 11 stills byte-identical**, with the outputs kept in `out/regress/`.
- **Kafli 02:** I re-rendered `s_10`, `s_90`, `s_170` and `s_250` at 0.5 into the scratchpad, and `cmp` against `out/k2w/` says **same** for all four.

### Stills and the sheet

The 16 stills are in `natturufraedi/out/k3w/s_{10..310 step 20}.jpg` (same row order as round 1). The sheet is `natturufraedi/out/k3w/sheet.jpg`, and `still_check` flags none.

| still | row | lumaStd | massStd | busy | sat | paleHaze | top/bot | green |
|---|---|---|---|---|---|---|---|---|
| s_10 | 1 mist | .219 | .206 | .010 | .17 | .53 | .72/.31 | .00 |
| s_30 | 3 summit | .170 | .157 | .015 | .13 | .07 | .54/.39 | .16 |
| s_50 | 4 ceremony | .155 | .086 | .056 | .18 | .00 | .38/.50 | .02 |
| s_70 | 4 press | .206 | .140 | .051 | .31 | .02 | .59/.39 | .04 |
| s_90 | 7 cap | .293 | .272 | .016 | .15 | .28 | .63/.30 | .19 |
| s_110 | 8 thaw | .226 | .204 | .013 | .17 | .11 | .63/.27 | .20 |
| s_130 | 9 patches | .202 | .193 | .008 | .17 | .07 | .63/.27 | .20 |
| s_150 | 29 edge | .328 | .316 | .036 | .35 | .22 | .80/.12 | .00 |
| s_170 | 5 stone | .127 | .109 | .034 | .20 | .02 | .65/.48 | .00 |
| s_190 | 6 plaque | .147 | .077 | .082 | .55 | .00 | .44/.49 | .00 |
| s_210 | 31 sentence | .164 | .097 | .117 | .61 | .00 | .51/.42 | .00 |
| s_230 | 12 Sóley | .236 | .188 | .052 | .49 | .01 | .30/.44 | .01 |
| s_250 | 16 Kári | .214 | .161 | .038 | .45 | .02 | .52/.32 | .03 |
| s_270 | 21 cocoon | .205 | .157 | .048 | .60 | .00 | .32/.42 | .01 |
| s_290 | 22 thermal | .230 | .213 | .022 | .61 | .00 | .38/.50 | .00 |
| s_310 | 28 pile | .205 | .134 | .062 | .60 | .01 | .28/.29 | .04 |

### Self-scores and world readiness (conservative)

| still | row | score | world ready? | what is left (3.2 framing unless marked world) |
|---|---|---|---|---|
| s_10 | 1 mist | 5.5 | YES WITH | 3/4 from below and to the side of the line; the empty top half used for the line fading up |
| s_30 | 3 summit | 5.5 | YES WITH | No violet; an olive land under Langjökull; the green-grey band. A lower camera from the crown's edge, crater mid-frame. The near rubble field is still big and pale (framing) |
| s_50 | 4 ceremony | 6.0 | YES WITH | A high 3/4 from outside the ring; the navy band is now a grey shadow |
| s_70 | 4 press | 6.5 | YES WITH | Pull back so the heads don't crowd the top |
| s_90 | 7 cap | 6.0 | YES WITH | A white cap on a grey crown inside a green-grey ring, olive land, Langjökull. It still competes with Langjökull: tilt down, or a per-shot hide flag (3.2) |
| s_110 | 8 thaw | 5.5 | YES WITH | Clean margin, no slivers, no violet. Framing as s_90 |
| s_130 | 9 patches | 5.5 | YES WITH | No grid, no violet; grey patches and the lake. Framing as s_90 |
| s_150 | 29 edge | 5.0 | YES WITH (borderline) | The trickle is now thin, see-through and glinting with no outline. It is still a fairly straight diagonal line and reads small. The lens wants to be lower and along it (3.2). The ice wall's lower half is still a strong blue |
| s_170 | 5 stone | 5.5 | YES WITH | The crane-up framing |
| s_190 | 6 plaque | 6.0 | YES WITH | The whole width of the plaque in frame, DOF on the stone; smaller verdigris |
| s_210 | 31 sentence | 6.0 | YES WITH | The slide down to "eitthvað." |
| s_230 | 12 Sóley | 6.5 | YES WITH | A dark dusk wall, the lamp and its warm pool by her. She is cut at the frame's left edge; tighter on her and the tablet |
| s_250 | 16 Kári | 6.5 | YES WITH | The lamp globe as the point's target |
| s_270 | 21 cocoon | 6.5 | YES WITH | Tighter; the lamp-side key (the pool is off-frame in this close-up) |
| s_290 | 22 thermal | 6.5 | YES WITH | The thermal UI overlay (3.2). The per-draw fix is in and tested |
| s_310 | 28 pile | 6.0 | YES WITH | The bundle's ends show past him with his hands on them. It reads as held at his chest, a little behind him. Sóley is small and cut at the left edge (framing) |

**Mean ≈ 5.9.** All 16 are YES WITH. s_150 is the weakest and most borderline: its world is there, but the trickle reads small. If 3.2's framing doesn't sell it, a wider stream (up to 0.25 m) with a visible foamy head under the lip is the next world step.

### Concerns

1. **V2 saturation** is 0.13–0.17 on the aerials, short of Geysir's 0.27–0.42. The crown is grey by design, and the colour lives in the band and the far land. If the target is binding, the alternative is a cooler blue-grey or warm-grey tint on the crown scree, which would trade against V1 (no violet) and against Ok's real look.
2. **Row 28's bundle is behind Kári's card.** His body covers its middle. That is the reviewer's proposal and it reads, but it is "a bundle hugged at the chest" more than "carried in front". A true front grip would need a hands-only front card.
3. **The far land's colour change also reaches Skjaldbreiður and the fell** (they mix in `FAR`). They are olive-dark now, not grey.
4. **Changes to shared code:**
   - `shared/sets/herbergi.ts`: the wall colour and `lampPool`. The pool is part of the opt-in `lamp`, and only Kafli 3 uses the set.
   - `shared/look/lights.ts`: `warmday`.
   - `tests/lights.test.ts`: the new `EVENING` fingerprint.

   The finished presets are untouched, and Kafli 1, Geysir and Kafli 2 are byte-identical.
5. **The `curious` deviation** for Sóley in row 12 still needs its ledger note. That is the coordinator's ledger, so I didn't edit it.
