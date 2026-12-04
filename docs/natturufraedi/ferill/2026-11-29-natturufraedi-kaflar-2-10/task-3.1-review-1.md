# Task 3.1 review, round 1: Needs fixes, and a world round is needed (mean about 5.1, no still ≥ 7)

**Package:** 4114c0e..67ff7f3 (dfcd5bf pure moves; 67ff7f3 Kafli 03 world). Read-only review; stills from
`out/k3w/` (rendered 20:41–20:43, after the 20:39:38 commit; tree clean).

**In one paragraph.** The structure is right and the shared work is clean:
- the moves are pure, regress is byte-identical (cmp), and the new presets and the `tablet` prop are opt-in;
- `herbergi` is a real shared set that chapters 5 and 10 can use without edits.

The world is not at the bar:
- The room shots are close (5.5–6.5). They need cast poses (pointing, a tablet that doesn't read as a robot face) and a darker evening.
- The Ok exteriors are 3.5–6. They are warm-brown, busy and hazy.
- The new `goldenday` preset has a fog colour that doesn't match its own horizon. This puts a hard line and a pale band across every aerial.
- The row-1 mist wall works mechanically, but it reads as a stage edge.

The daylight plateau has a systemic cause, set out in "Daylight pattern" below. It needs one shared, opt-in fix pack. Chapters 4–10 will hit the same problem.

---

## Spec Compliance

### Recipe W

| Check | | Where / evidence |
|---|---|---|
| Tests come first | ⚠️ | Can't be checked from git: the tests and the code land in one commit (67ff7f3). The report quotes a plausible RED (missing modules and presets). |
| Sampler contiguous, 20 frames each | ✅ | `story.ts:57-58`; `tests/kafli03.world.test.ts:26-35` |
| Every 3D Skotlisti scene in SHOTS and `is3D` | ✅ | `story.ts:119`. The test parses `handrit/kafli-03.md`, 31 rows, scenes {bord, herbergi, ok, skjoldur} (`kafli03.world.test.ts:17-24, 36-45`). |
| Builders deterministic | ✅ | 8 builders, same seed gives the same digest; 4 seeded builders change with the seed (`kafli03.world.test.ts:89-98`); `tests/herbergi.test.ts` |
| `Kafli03` registered | ✅ | `src/Root.tsx:6,15`; `src/kaflar/registry.ts:25` (sampler, `CUES: []`) |
| Shared base | ✅ | `ChapterFilm` (`Kafli03.tsx:20`); `applyLook`/`shotSun`/`lightRig`/`aimSun`/`skyDome`/`cloudCard`/`placeClouds` (`world.ts:12`); `shared/camera` and `shared/timeline` (`story.ts:7-8`); `key("03", …)` (`build.ts:16`, `paint.ts:8`); `polarHill`, `crevasseTex`, `noise`, `withMacro` |
| Shared kit for Ok "before" | ✅ (deviation accepted) | The brief pointed at `jokull.ts`, but that kit is a glacier tongue with a snout and portal (`jokull.ts:1-7`), not a summit dome that thins with k. A custom `buildIceCap`/`setIceCap` reusing the exported `crevasseTex` is the right call, and nothing is copied. |
| Regress byte-identical | ✅ | `cmp` of `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/*`: **11/11 identical**. The outputs were written 20:39:59–20:40:48, after the commit. |
| Kafli 02 unchanged by the moves | ✅ | Static check: `noise` is identical, `withMacro` produces the identical GLSL (`300.0`/`83.0`) and key `…|sandMacro2`, and `placeClouds` with `{2.2,0.3}`/`{1,1}` has identical math. Also checked with `cmp` on the implementer's `scratchpad/k2cmp/{base,new}_{10,50,150,210}.jpg`: identical. |

### `herbergi` (`src/shared/sets/herbergi.ts`)

| Check | | Where |
|---|---|---|
| Real shared set, option object | ✅ | `HerbergiOpts` {seed?, season "haust"/"vetur", city "akureyri", lamp, radiator, torch} (`herbergi.ts:18-30`); no chapter imports; cache keys `set:herbergi:` |
| Opt-in parts exactly when asked | ✅ | Named `lamp`/`radiator`/`torch`; tests show presence and that an option only adds its own part (`herbergi.test.ts`). `lamp:false` swaps in a book and clock, which is documented. |
| Season changes only the view | ✅ | Tested |
| Lights per room (crossfade-safe) | ✅ | `setHerbergi` → `userData.glow`, read in each emissive part's `onBeforeRender` (`herbergi.ts:278`) |
| Usable by Kafli 5 without edits | ✅ | Row 6: metal handle `HANDLE`/"handle". Row 7: `SWITCH`; `setHerbergi({lamp:0, ceiling:0, fairy:0})` turns the lights off. Row 4: the bed. Row 10: the window is a real hole in the back wall, and the `view` plane is per instance (`herbergi.ts:118`), so Kafli 5 can hide it and put `himinn` behind. Kafli 5 can add its own pane (noses on the glass) at the exported `WINDOW` without editing the set. |
| Usable by Kafli 10 without edits | ✅ | Row 13: `radiator` under the window, with the floor in front clear (tested). Rows 19–20: `torch` at `TORCH`; the beam ellipse is Kafli 10's own effect. December: `season: "vetur"`. |

### Skotlisti world elements

| Row | Element | | Note |
|---|---|---|---|
| 1 | People in dark coats climbing a grey stony slope in fog | ❌ partly | Dark anoraks and neutral faces are present. The slope isn't **grey** (it renders tan/ochre) and doesn't read as a slope: the line stops at a hard shelf, and only about 6 of 16 hikers are visible (`s_10`). |
| 2 | Camera rises: rubble and small snow drifts | ✅ contract | The REMNANT patches (`world.ts`, k = 0.05). No still, which is fine: it's camera work for 3.2. |
| 3 | Wide over Ok's top; Langjökull white far off | ❌ look | Both are present in the contract. The dome reads as a floating pale ellipse, and Ok's top reads as a plain (`s_30`). |
| 4 | ~100 in a ring round a big stone; two kids carry the plaque and press it on | ⚠️ | The ring (100 people, 14 children), the stone, `walk`/`press` and the turning plaque are all there (`geo.ts kidsAt`). **The kids' hands are not on the plaque**: it floats between them (`s_50`). The press and turn aren't sampled. |
| 5 | Over the stone: grey rubble behind it | ⚠️ | It reads, but the rubble is tan and olive, not grey (`s_130`). |
| 6 | Plaque close-up; the bottom line lights | ✅ | HDR emissive mask (`s_150`) |
| 7 | Ok before: thick white cap, arrows creeping outward | ✅ / look | The cap and arrows read. Ok doesn't read as a mountain under it (`s_70`). |
| 8 | Ice thins fast; arrows fade | ⚠️ | The contract supports it (`ice`/`arrows` ramps, monotone tested), but no still shows an intermediate k. |
| 9 | A few **grey** patches left | ❌ look | The patches render white and silver, with blue streak artefacts (`s_90`). |
| 12 | Sóley on the bed with a tablet and the plaque photo (`whistle`) | ⚠️ | All present. The screen reads as a robot face, because the hands are drawn inside the screen (`s_190`). |
| 16 | Kári points up at the ceiling (`grin`) | ❌ | It uses the `wave` arm (`cast.ts:157`) and reads as waving. The report says so. |
| 21 / 27 | Under the thick duvet, head poking out | ✅ | `s_230` |
| 22 | Thermal: Sóley glows red under the duvet, the heat leaking out slowly | ⚠️ | It reads as "glow", only weakly as a thermal camera. The wisps don't show (`s_250`). |
| 28 | Kári piles duvets round her; she is sweaty | ✅ | The cocoon tiers, Kári's bundle and sweat are present (`s_270`). Kári's hands don't show on the bundle. |
| 29 | A melting ice edge; water drips and runs away | ❌ look | All the parts are present. It reads as a cream cushion with a plastic strip (`s_110`). |
| 30 / 31 | Plaque: the last sentence lights word by word | ✅ | `s_170`; `LAST_SENTENCE` is tested |

### Stylisations

| Stylisation | Verdict |
|---|---|
| **1980s Okjökull** (R ≈ 1 km, ~3 km², H scale 58 m, about 43 m at the centre, steep margins) | **Acceptable.** It matches the book's 1986 image (Náttúrulega 3, p. 103), and ≥ 40 m sits on the "40–50 m to creep" fact. The steep margin is a fair readability choice, but it currently reads as a flat pancake: see `s_70`. |
| **Langjökull pulled in** to ~14 km, R 3.2 km | **Acceptable** in principle: from Ok's top, Þórisjökull and Langjökull really do fill the north-east horizon, and "hvítur í fjarska" is the brief. As built it fails to read: see `s_30` and `s_70`. Note `geo.ts:156-157` says "~11 km"; it is `hypot(8600, 11400)` ≈ 14.3 km. |
| **Hikers facing the lens** | **Acceptable, with a condition.** The row asks for a face (`neutral`). The slope must still read: 3.2 should frame it 3/4 from below and to the side, so the line climbs diagonally into the fog, not head-on down the line. |
| **Plaque in Icelandic only** (DejaVu Serif, manual breaks) | **Acceptable.** The audience is Icelandic and the narration quotes the Icelandic text, and it is a diegetic object, so the "only spoken terms on screen" rule doesn't apply. The text, the date and "415 ppm CO₂" match the script's sources. |

---

## Strengths

- **Clean shared moves.** `noise` → `math.ts` (re-exported), `withMacro` → `look/macro.ts` with the same GLSL and key, and `placeClouds` → `rig.ts` with identical math. Each moved on its first reuse, per the plan. Kafli 02 is pixel-identical.
- **A solid pure contract** (`geo.ts`), tested on behaviour, not only existence:
  - the ice is monotone in k, and cover falls from > 90 % to under 8 % patches;
  - the arrows lie above the ice and creep outward;
  - the hikers are in single file on the ground, going uphill;
  - the ring of 90–110 people stands off the stone;
  - the kids carry the plaque monotonically to the face, and press it within 2 cm.
- **The `herbergi` set is well designed:** layout constants for later chapters; per-room light state that is safe in a crossfade; a no-cast shell so a camera-relative key lights the interior; a radiator that leaves the floor clear for Kafli 10. Tests pin its options.
- **The plaque's lit-word mask** shares its layout with the engraved face, so the light falls exactly on the letters. Its state is set per draw. The bloom catches it, and it reads at phone size.
- **The cast work reads.** The cocoon (`s_230`) and the duvet pile (`s_270`) are funny and clear. The ceremony (`s_50`) has the right ingredients: stern kids, a plaque and a crowd.
- **Honest self-assessment.** The report's own weak list matches mine almost item for item.

---

## Issues

### Critical
None.

### Important

**I1. `goldenday` fog doesn't match its own horizon** (`shared/look/lights.ts:92` `fog: "#a9b7c8"` vs `lights.ts:172` `sky.c[0] "#e2d6c6"`)
- **What's wrong:** `applyLook` sets the fog from `L.fog` and the sky from `K.sky` independently (`rig.ts:47-53`). Every other daylight preset matches (`day` and `cabin` are both `#b8d0ec`); `goldenday` puts a cool blue-grey fog under a cream sky.
- **Why it matters:** in `s_30`, `s_70` and `s_90` the fogged far land is a pale blue-grey band, 20–35 % of the frame, with a hard horizontal line where it meets the cream sky. Langjökull floats in that band as a disc. The preset is new and shared, so every later user would inherit it.
- **Fix:**
  - Set `fog` equal to `sky.c[0]`. Pick a mid-saturated haze blue (around `#9fb4d4` on screen) for both, not cream; cream reads as smog.
  - Add a test in `tests/lights.test.ts`: for every preset outside the fingerprinted four, `fog == LOOK[l].sky.c[0]`.

**I2. Ink on fogged ground: the row-1 mist wall works, but it is a local patch for a shared problem** (`world.ts:52, 138-142`; `shared/look/ink.ts:291` `fogInk: 0.3`)
- **Mechanism: sound.**
  - The plane is on `NOINK`, and three.js materials write depth by default, transparent ones included.
  - The ink mask already drops ink wherever the main depth buffer is nearer than the world (`ink.ts:150-154`). That is the same contract that keeps lines off ground behind character cards.
  - No shared file changes, and regress can't move.
- **Problems:**
  - **(a) A hard shelf.** At 72 m the ground is only about 44 % fogged (fog [10, 150]). Behind the wall it is 94 % fog colour. Together with the terrain brow, this draws a horizontal table edge across `s_10` at about 55 % height.
  - **(b) The line is cut.** A line of 16 at a 5.6 m gap is ~90 m long; the wall cuts it at 72 m, and the brow hides more.
  - **(c) The root cause is untouched.** Fully fogged geometry keeps 70 %-black ink (`fogInk` 0.3, tuned on the pilot's dark night fog). The same hatching shows over the haze behind `s_110`, where there is no wall. Kafli 02's hazed shots and chapters 4–10 will all meet it.
- **Fix: yes, add a shared opt-in ink-fog control now.** It belongs in `look/ink.ts`, not `film.tsx`, because `film.tsx` only passes `inkFade` at construction.
  - In `InkPass.render`, read `const o = scene.userData.ink as {fog?: number; fadeNear?: number; fadeFar?: number} | undefined`.
  - Set `compMat.fogInk = o?.fog ?? 0.3`, and override `fadeNear`/`fadeFar` per frame when they are given.
  - `applyLook` (or the chapter's world) writes `scene.userData.ink` from an optional `LightPreset.inkFog`: daylight about 0.85, mist 1.0.
  - Kafli01 and Geysir never set it, so their output is byte-identical. Prove it with `tools/regress.sh`.
  - Then delete the mist wall and tighten the mist fog to about [4, 90]. The ground and the tail of the line then dissolve continuously.

**I3. Row 16: "Kári bendir upp" isn't met** (`cast.ts:157` `wave: 0.2`)
- **What's wrong:** the bent raised arm with a fist reads as "hi!" at phone size (`s_210`).
- **Why it matters:** the misconception beat ("isn't this the ozone hole?") needs the gesture.
- **Fix:** an opt-in `point?: number` arm in `toon.ts` `FrontOpts`: a straight arm up and slightly forward, with a drawn index finger and an ink outline. Nothing changes when it isn't set. Prove it with regress.

**I4. Row 4: the kids don't hold the plaque** (`cast.ts:61-69`; `geo.ts kidsAt`)
- **What's wrong:** both kids stand with their arms hanging, and the plaque floats between them at waist height (`s_50`).
- **Why it matters:** "ganga fram með koparskjöld og þrýsta honum upp að steininum" is a carry and a press.
- **Fix:** an opt-in arm target, e.g. `reach?: { side: -1 | 1; to: [x, y] }` in canvas units, so each kid's inner hand sits on the plaque's near edge. `kidsAt` already gives the plaque's middle, and the cards can map its edge into each card's canvas. Also add a sampler still at `press` 0.6, which shows both the turn and the press.

**I5. "Grey" rubble renders ochre/brown** (`lights.ts:89` `lit [1.62, 1.38, 1.06]`, `lights.ts:176` `sat 1.14`, `build.ts:18` `SCREE #aba497`, `MOSS`)
- **What's wrong:** a warm key times a warm-grey albedo, with saturation boosted, gives ochre, olive and tan.
  - Measured mean (R − B) on screen: `s_30` +0.24, `s_50` +0.29, `s_130` +0.19.
  - The daylight references: Kafli01/2470 −0.07, Geysir 100/800 −0.05/−0.13.
- **Why it matters:** the Skotlisti says "gráa fjallshlíð" (row 1) and "grátt grjót" (row 5). The brown also kills the cool/warm split that makes daylight read: everything is mid-brown.
- **Fix:**
  - Move the warmth out of the albedo multiply: `goldenday.lit` ≈ [1.55, 1.46, 1.30] and `sat` 1.0, with the gold in `GRADE_GOLDENDAY.tintH`.
  - Use cool-grey scree: `SCREE #9c9fa3`, `PALE #b9bbbd`, `DARK #5d5f66`.
  - Moss only as sparse accents below r 800 m, none on the crown. `groundCol`'s `0.4·sm(2000,4000)` floor puts olive everywhere mid-distance.

### Minor

1. **A near-copied helper.** `okMacroTex`'s `shape()` (`kafli03/paint.ts:48-58`) is `sandur.ts:100-113`'s `shape()` with different constants. Move it to `shared/look/paint.ts` as `paintShape(g, r, …, {kMin, kSpan, lw, tile})`. Sandur's pixels must stay identical; check with Kafli 02 stills. The two `wrap` helpers (`kafli03/paint.ts:9`, `herbergi-paint.ts:8`) are trivial nits.
2. **The ceremony is gated on `st.ice < 0.1`** (`cast.ts:187`). So the 2019 crowd appears in any low-ice `ok` shot, including row 9 ("2014"), and in 3.2's row-2 crane. Use an explicit `ShotDef.crowd?: boolean`.
3. **Stale comments:**
   - `cast.ts:2` says the hikers are "side view, marching"; they are front-view `stroll`.
   - `geo.ts:156-157` says "~11 km"; it is ~14.3 km.
   - `build.ts:254-255` names Þórisjökull, which isn't built.
4. **`toon.ts` is 1248 lines.** It was already over before this task (+3 net here). The report's "every file is under 300 lines" holds only for new files. Split `toon.ts` (props / bodies / faces) the next time it is touched.
5. **The fingerprint covers day/golden/night/eruption** (`tests/lights.test.ts:10-19`). That is correct today. Extend `FINISHED` to `overcast`/`cabin` when Kafli 02 ships (2.4), and to `goldenday`/`evening` at 3.4. Chapters 5 and 10 reuse `evening`, so freeze it before they start.
6. **The sampler misses two world behaviours a camera can't fix:**
   - row 8 at an intermediate k (e.g. ice 0.4, arrows 0.5): does the cap thin plausibly from its edge?
   - row 4 at `press` 0.6: the turn and the press.

   Add both stills in the look round.

---

## Look scores

Judged on the world, not on sampler framing. The bar: Kafli01 refs 50, 360, 623, 2147 and 2470; Geysir 100 and 800; `look-reference.webp`. **Mean ≈ 5.1** (the implementer's self-score was 5.4).

| still | scene (row) | score | (a)/(b) | must-fixes (b) or 3.2 framing (a) |
|---|---|---|---|---|
| s_10 | ok, hikers in fog (1) | 4 | (b) | 1. **Soft mist light**, not the goldenday sun: a `mist` variant with lit ≈ [1.15,1.13,1.10], shade ≈ [0.78,0.78,0.82], no actor shadows. Fog flattens light; today the warm key turns the scree tan.<br>2. **Cool grey scree** (I5). Near the lens, rubble rims at α ≤ 0.2 (`paint.ts:36` is 0.42), so the ground isn't crazy paving.<br>3. **Drop the mist wall** for I2's ink fog (mist 1.0) and fog about [4, 90], so the ground and the tail of the line dissolve with no shelf. If a wall stays, put it where the fog is ≥ 0.9 and feather its bottom.<br>4. **A steady 15–19° gradient** along `hikePath` s 180–290 (the spur in `okHeight`), so no convex brow hides the line.<br>5. Then 3.2: 3/4 from below and to the side, the line climbing diagonally into the fog, dark anoraks against pale mist. |
| s_30 | ok, summit wide (3) | 3.5 | (b) | 1. **I1**: no pale band and no horizon line.<br>2. **Ground macro**: shapes at α ≤ 0.15 with no rim strokes, and a distance fade (see the daylight pack). It now reads as camouflage and flagstones, with orange and green confetti.<br>3. **Langjökull as a glacier**: R 5–6 km and a higher top; white with a blue-grey shade side; a dark rock and moraine band at its foot; an inked silhouette, inside the ink fade or as a painted backdrop card with its own ink. Today it is a soft ellipse floating in fog.<br>4. **A readable summit**: a crater rim raised to about 8 m with ink, a blue lake visible (move `HOLLOWS[0]` off the crater's middle; the white patch reads as a silver puddle), and the shield's brow falling away.<br>5. **Low aerial key**: a per-shot `sunEl` 14–18 at az ±100 for rows 3/7/9. Aerials have no lens-facing faces, so X1's reason for el 22–32 doesn't apply, and a low sun models the gullies and the brow. |
| s_50 | ok, ceremony (4) | 6 | (b) small | 1. **I4**: hands on the plaque.<br>2. **Ok's crown is barren**: no olive band behind the crowd (`groundCol` moss to ~0 for r < 800); grey rubble.<br>3. **Stone lichen**: 8–12 muted rosettes (desaturated rust, ochre and grey-green, α .5) and fine cracks, instead of yellow, orange and white confetti (`boulderTex`).<br>4. **Shade lift**: `goldenday.shade` [0.27,0.28,0.43] → about [0.42,0.42,0.52], so the stone's side and the cast shadow at the left read as shadow, not navy paint.<br>5. Then 3.2: a high 3/4 from outside the ring, so ~100 people read as a ring, with the kids and plaque in the middle third. |
| s_70 | ok, cap before (7) | 4.5 | (b) | 1. **I1**; haze ≤ 10 % of the frame.<br>2. **Ok as a mountain under the cap**:<br>   - a low aerial key (as `s_30`);<br>   - vertex tint darker with r and in the gully creases, the creases inked;<br>   - the cap's margin a clean inked line against darker ground.<br>   Today it is a white pancake on a plain.<br>3. **Cap form**: a convex dome (exponent 0.35 → 0.5–0.6, keeping a low margin wall); a lit warm-white side and a blue-grey shade side; `BLUEI` only on the margin wall, so the blue smear bands on the left flank go.<br>4. Langjökull as `s_30`. The arrows are good. |
| s_90 | ok, last patches (9) | 4 | (b) | 1. **Grey patches**: GREY/GRIME dominate at k ≤ 0.1, and white only as small highlights. The Skotlisti says "gráir ísflekkir"; these render white and silver.<br>2. **Remove the blue ribbed streaks** at the left (x 0–130, y 470–560). Suspects: `setIceCap`'s sunk vertices (`build.ts:134`, base − 25 m) or the `BLUEI` steep-face tint at the patch rims. Verify on a still.<br>3. **Patches that read from the air**: 3–5 patches of 80–150 m with inked rims. A pond is fine if it is drawn as one: inked, darker blue.<br>4. The ground, haze and palette fixes above. |
| s_110 | ok/jadar, melting edge (29) | 3.5 | (b) | 1. **Ice that reads as ice**:<br>   - a cool white top `#e9f1f6` with grit bands;<br>   - a translucent blue front face with vertical runnels and a bright lit lip;<br>   - wet highlights (glint cards ×3);<br>   - no cream cast (cooler key for `jadar`, or white albedo compensation).<br>   Now it is a cream cushion with stains.<br>2. **The trickle**: a meandering shallow sheet 0.15–0.4 m wide, with dark wet margins, sky reflection, foam flecks and glints, following the ground. Now it is a stiff, constant-width blue strip.<br>3. **Close-range ground**: a fine wet pebble texture (0.5–1 m tile, rounded stones, a dark wet zone) for `edgeGround`. The 7 m rubble seen at 1 m reads as hexagon paving.<br>4. **Background**: I2's ink fog (no hatching over the haze); a darker mid-ground of rubble.<br>5. The shade lift, for the navy wedge at the lower left. |
| s_130 | skjoldur, over the stone (5) | 5 | (b) small | 1. **Grey rubble** (I5); fewer lime moss patches.<br>2. **Stone lichen** as `s_50`.<br>3. Then 3.2: the crane-up with the plaque and the stone top in the lower third, and sky ≤ 25 %. With these, 7 is reachable. |
| s_150 | skjoldur, 415 (6) | 5.5 | (b) | 1. **Copper as metal**:<br>   - a brushed sheen band that shifts with the view (a view-angle term on the emissive, or a matcap);<br>   - oxidised darker edges, and verdigris visible in the field;<br>   - letters with relief (inner shadow and lit lip at about 3–4 px on the 880 px face, roughly double today).<br>   It now reads as a printed orange card.<br>2. **The slab's lower edge**: the copper edge and rim boxes render as a flat orange bar with a black line under it. Show a thin lit bevel, and a contact shadow on the stone.<br>3. **The stone under it**: a close-up detail texture (≥ 1024 px over about 0.5 m, basalt grain). `boulderTex` magnified at 0.6 m shows stair-stepped blob edges. |
| s_170 | skjoldur, last sentence (31) | 5.5 | (b) | The same items as `s_150`. The word-by-word light reads well; keep it. |
| s_190 | herbergi, tablet (12) | 5.5 | (b) | 1. **Tablet**:<br>   - the grip dots on the bezel sides (`toon.ts:809` draws the hands inside the screen's lower corners, which with the photo's grey ellipse reads as a robot face or a car);<br>   - redesign `plaquePhoto` (`cast.ts:124`): sky band, grey rubble, the stone in the lower half, and the copper plaque ≥ 40 % of the screen with its bright foot line.<br>2. **Sóley's eyes**: `whistle` with `lookY 1.2` reads sleepy. Use `lookY` ≤ 0.6 and keep the `whistle` mouth.<br>3. **Evening**: walls at about 0.3 luma outside the lamp's pool (the `#86a0bd` plaster sits mid-value now); a warm key from the bedside side across her face; a cool window rim.<br>4. Then 3.2 framing. |
| s_210 | herbergi, Kári points (16) | 6 | (b) | 1. **I3**: the pointing pose.<br>2. Then 3.2: less ceiling (45 % of the frame now), with the lamp globe as the point's target. |
| s_230 | herbergi, cocoon (21) | 6.5 | (a) | **3.2:** tighter, with the head and collar about 55 % of the frame, and the lamp's warm side light on her face.<br>Optional world tweak: a lumpy top edge and a corner flap on the cocoon, so it reads as a duvet, not a bell dress. |
| s_250 | herbergi, thermal (22) | 5.5 | (b) | 1. **Darker room**: `THERMAL.lit` → about [0.16,0.12,0.42] and shade about [0.07,0.05,0.20], so the room is near-black indigo, not lavender.<br>2. **No prints in thermal**: lerp the map toward 1 for the room and the cocoon in row 22. The duvet dots and the poster show now.<br>3. **A heat gradient over the cocoon**: red-orange by her body, magenta-violet at the edges (a world-space radial ramp for row 22).<br>4. **A white-hot face core** `#fff6c0` and cooler hair. The "color" composite keeps her pale skin luminance.<br>5. **Visible wisps**: w 0.35, h 0.6, opacity 0.8, from the collar and the duvet's edges. Then 3.2's scale-bar overlay. |
| s_270 | herbergi, duvet pile (28) | 6 | (a) | **3.2:** tighter on the pile, with Sóley's face ≥ 15 % of the frame height.<br>Small cast tweak: Kári's hands visible at the bundle's sides. Now his body is hidden and the bundle floats on his legs. |

**The room shots are close** (5.5–6.5): two are (a), and three need cast poses or a darker evening. **The Ok exteriors and the plaque are not** (3.5–6). Their must-fixes are mostly shared causes, set out in the next section.

---

## Daylight pattern

**The systemic cause: the daylight worlds have no simplification layer.**

Both approved looks remove detail everywhere except the subject:
- **The pilot does it with darkness.** Mean luma is 0.21–0.37 on the night and eruption refs. The ground falls to near-black, and light lands only on the subjects: lava, windows, jets.
- **Geysir does it with blur and flat fields.**
  - `cInf` is 10–13 on most shots (`geysir/story.ts:204-209`), and the pilot's aerial 2147 is tilt-shift soft.
  - The ground is a smooth, low-frequency field: grey stone, flat green grass, a cyan pool.
  - The subject is big.

Kafli 02 and Kafli 03 daylight frames do the opposite:
1. **Detail everywhere.**
   - The ground is painted with ink-rimmed shapes at three scales: 7 m rubble, an 83 m and a 300 m macro.
   - It is in focus everywhere (`cInf` 0 on most outdoor sampler shots: `kafli03/story.ts:99-103`; Kafli 02 has 2 of 5 DOF keys at 9).
   - It sits at the same mid value as the subjects. Ok outdoor stills have mean luma 0.42–0.63.
   - So the frame has texture everywhere and mass nowhere. It reads as a map or a diagram.
2. **Pale, empty haze.**
   - Review 2.1-1's G2 ("tighter fog toward the pale day fog") turns every distance past a few km into a washed band: 23–53 % of the frame is pale and desaturated in `s_10`, `s_30`, `s_70`, `s_90` and `s_110`.
   - In `goldenday` the band doesn't even match the sky (I1).
   - Geysir's hills stay saturated because they are near and blurred, not fogged.
3. **Ink that ignores daylight fog.**
   - Fully fogged ground keeps 70 %-black lines (`fogInk` 0.3, tuned on dark night fog), which hatches the haze (`s_110`).
   - The workaround was a wall (I2).
4. **Flat land under a mid-high key.**
   - Sandur and Ok's shield are near-horizontal, so `sunEl` 22–32 lights all of it the same.
   - The land has no light and shade masses, so it leans on texture for interest, which makes cause 1 worse.
5. **Kafli 03 only: warm on warm** (I5), which turns grey to brown.

The candidates the brief named:

| Candidate | Verdict | Why |
|---|---|---|
| Flat key | Partly the cause | It is cause 4: flat forms, not the preset. |
| Busy ground textures | The main cause | Cause 1 |
| Pale haze | The main cause | Cause 2. The look-lesson "tight fog and haze for depth" should be rewritten. |
| Ink weight | Contributes | Not the weight but the fog tint: cause 3 |
| Small subjects | A real cause, but a framing rule | Recipe T: the subject ≥ 25–30 % of the frame height in every non-aerial outdoor shot |

**The shared fix: a "daylight pack"**, all opt-in, with regress byte-identical. It is one small shared task, done first in Kafli 03's world round, so Kafli 02's 2.2 and chapters 4–10 inherit it:

1. **Ground detail falls off with distance** (`shared/look/macro.ts`, an opt-in `fade?: { micro: [near, far]; macro: [near, far] }`).
   - Beyond the micro band (e.g. 25 → 60 m) the 7 m map lerps to its mean colour.
   - Beyond the macro band (e.g. 600 m → 2 km) the macro multiply lerps to its mean.
   - Distant ground becomes smooth tone, as in Geysir.
   - Add the **texture budget** as a written rule in the recipe's look notes:
     - macro shapes α ≤ 0.15 and no rim strokes;
     - painted ink rims only on near-lens detail;
     - ground = 2–3 broad tones plus sparse accents.
2. **Ink fog per light** (I2): `LightPreset.inkFog?` (daylight about 0.85, mist 1.0), plus a per-frame `fadeNear`/`fadeFar` override through `scene.userData.ink`. `InkPass` reads it per frame; the default is 0.3.
3. **The haze rule**:
   - fog = the horizon sky stop, tested;
   - a mid-saturated haze blue that never reaches white;
   - full fog only at the horizon (fog far ≥ the far land's distance outside mist shots);
   - the haze band ≤ 10 % of the frame.
   - Replace the brief's "tight fog and haze for depth" with "simplify with DOF, not with fog".
4. **DOF as the default outdoor grammar** (a Recipe T rule, and sampler stills rendered with it):
   - every non-aerial outdoor shot gets `cInf` 6–10, focused on the subject;
   - aerials get a tilt-shift `cInf` of about 6, as pilot 2147.
5. **A daylight palette rule**:
   - a near-neutral key (warmth in the grade highlights, not in the albedo multiply);
   - cool-grey and true-green albedos;
   - shade lifted to about [0.42,0.42,0.52], so shadows on warm ground read as shadow, not navy paint;
   - for aerials over flat land, a per-shot low key (el 14–18) to model relief. X1's el 22–32 is about lens-facing faces up close.

The expected effect:
- Items 1, 2 and 4 remove most of what makes these frames look diagrammatic.
- Item 3 removes the pale bands.
- Item 5 restores the warm/cool split.

None of this touches Kafli01 or Geysir, which never opt in; prove it with `tools/regress.sh`.

---

## Assessment

**Task quality: Needs fixes.**
- The code structure, the shared moves, the opt-in discipline, the tests and regress are all good.
- Five Important items are open:
  - I1: the goldenday fog doesn't match its horizon;
  - I2: the ink-fog control should be shared;
  - I3: Kári's pointing pose;
  - I4: the kids' hands on the plaque;
  - I5: the grey palette.
- All five can ride in the look round.
- Minor 1–6 can go along, or be logged.

**Look: a world round is needed** (round 1 of 3). No still is at 7; the mean is about 5.1.

Recommended order:
1. The daylight pack: macro fade, ink fog, the haze rule plus I1, and the palette (I5).
2. The cast poses: I3 pointing, I4 carrying, the tablet hands.
3. The Ok elements: Langjökull, the summit, the cap form, the grey patches, the melting edge.
4. The plaque material.
5. The thermal and evening values.
6. Two extra sampler stills: the row 8 intermediate k, and the row 4 press.

After that round:
- **ready with 3.2 framing:** `s_230` and `s_270` now, and plausibly `s_50`, `s_130`, `s_190` and `s_210`;
- **need the full list:** the Ok aerials and the edge.

Reviewer's evidence (scratchpad, read-only analysis):
- `…/scratchpad/k3rev/stats.py` and `haze.py`: luma, warmth, pale-area and brown-area measures over k3w, k2w, Kafli01 and Geysir;
- `…/scratchpad/k2cmp/`: the Kafli 02 base/new stills, `cmp`-identical.
