# Task 0.3 report: the daylight pack (shared, opt-in)

**Status: DONE_WITH_CONCERNS**

- **Commit:** `da9e218` "Dagsbirtupakki: einföldun í dagsljósi (sameiginlegt, val)".
- **Base:** `785f092`.
- **Push:** pushed to `origin/claude/amazing-gauss-pxcxzh`.

**Results:**
- **Regress:** 11/11 byte-identical, with the outputs kept.
- **Tests:** vitest 164, both tsc runs clean, pytest 129 passed / 2 skipped / 1 xfailed.
- **Kafli 03's Ok exteriors:**
  - warmth (R − B) is down to a third or less (for example `s_30` +0.24 → +0.07);
  - the pale-haze share is cut by half to three-quarters;
  - busyness is down 30–75 %;
  - the mist wall is gone, with no shelf and no ink on the brow.
- **Kafli 02:**
  - the pale bands behind the glacier and the mountains are gone;
  - busyness is down 25–45 % on the open-land shots.
- **What remains below 7 is chapter-specific.** It needs Kafli 03's palette, terrain and props (I3–I5, rows 3/7/9/29) and 2.2/3.2 framing. Conservative self-scores are about 6.0 for Kafli 02 and about 5.2 for Kafli 03's exteriors.

---

## 1. The pack's API (`natturufraedi/src/shared/look/`)

Everything is opt-in. Kafli 1 and Geysir never call or set any of it, and regress proves their pixels.

### `macro.ts`: ground detail fade and the texture budget

- **`withMacro(m, tex, tag, tile = 300, tile2 = 83, { fade? })`.** This is the existing function with a new optional sixth argument.
  - `fade: MacroFade = { micro: [near, far], macro: [near, far] }`.
  - **The micro texture** is the material's own map (rubble, sand grain). It is mixed with its mean colour by `1 − smoothstep(micro)`, so it is gone by the micro band's far end.
  - **Both macro octaves** go the same way by `1 − smoothstep(macro)`.
  - **The means are each texture's last mip level**, `textureLod(…, 16.0)`, which is its 1×1 average. Nothing is measured on the CPU.
  - **One uniform** carries the bands: `macroFade` (vec4). The view distance comes from a varying, `vMacroD`.
  - **The program cache key gains `|fade`**, so a faded material never shares a program with an unfaded one.
  - **Without `fade`**, the GLSL and the cache key are line-for-line the old ones. This is tested.
- **`detailK(d, band)` and `fadedGround(d, fade, samples)`** are the shader's JS twins. They are used by the tests.
- **`budgetMacroTex(key, base, shapes, speckle = 0.08)` and `MACRO_ALPHA = 0.15`.**
  - It paints a macro texture inside the texture budget: soft lumpy shapes with no rim strokes, tiling at 1024².
  - The alpha of every shape and of the speckle is clamped to ≤ 0.15.
  - A `shapes` entry is `{ n, rx, ry, rgb, alpha, turn? }`.

### `ink.ts`: ink fog per frame

- **`InkFrame = { fog?, fadeNear?, fadeFar?, fogStart? }`.** A world puts it on `scene.userData.ink`.
- **`InkPass.render` reads it every frame:**
  - `fogInk = fog ?? INK_FOG`, where `INK_FOG` = 0.3;
  - `fogStart = fogStart ?? INK_FOG_START`, where `INK_FOG_START` = 60;
  - the fades are `fadeNear/fadeFar ?? the film's own`. These are the constructor's values, or `set()`'s, which now updates them.
- **Without `userData.ink`**, every uniform takes its old value. This is tested.
- **`InkPass.frameState`** (a getter) returns what the last frame used.
- **`fogStart` is an addition to the brief.** The pilot's ink stays pure black up to 60 m. With the mist's fog at [4, 90] m, that kept a black line along the mist's brow at about 45 m. The pack fogs ink from the fog's own near, as the land does. For daylight fogs, whose near is ≥ 300 m, this changes nothing.

### `lights.ts` and `grade.ts`: the daylight presets

- **`LightPreset.inkFog?`** is a new optional field. The four finished presets don't have it, and the fingerprint is unchanged.
- **`DAYLIGHT = ["clearday", "warmday", "mist"]`.** These are three new presets, each with its LOOK, grade and strength.

| preset | key `lit` (r−b) | shade | fog = sky.c[0] | inkFog | grade highlights |
|---|---|---|---|---|---|
| `clearday` (Kafli 02 sandur) | [1.50, 1.48, 1.44] (0.06) | [0.43, 0.44, 0.55] | `#9fb4d4` (luma 0.70, sat 0.25) | 0.85 | a touch warm; cool shadows |
| `warmday` (Kafli 03 Ok, August) | [1.53, 1.49, 1.46] (0.07) | [0.44, 0.44, 0.54] | `#a0b3d2` (sat 0.24) | 0.85 | gold, `tintH` (−0.016, 0.012); cool shadows |
| `mist` (Kafli 03 row 1) | [1.15, 1.13, 1.10] | [0.78, 0.78, 0.82] | `#a3afc2` (sat 0.16; the sky = the mist) | 1.0 | neutral; soft curve |

- **Albedo saturation (`LOOK.sat`)** is 1.04, 1.0 and 0.95, so there is no boost that turns warm grey to brown.
- **The existing presets `day`, `golden`, `night`, `eruption`, `overcast`, `cabin`, `goldenday` and `evening`** keep their values.

### `rig.ts`

- **`applyLook(L, K, { …, scene?, ink? })`.** When a world passes its `scene`:
  - it writes `scene.userData.ink = { fog: L.inkFog, fogStart: 0, …ink }`;
  - for a light without `inkFog` and with no `ink`, it writes `undefined`, which clears the previous shot's frame.
- **Without `scene`**, nothing changes. Kafli 1 passes no `scene`.
- **`DAYLIGHT_DOF = { ground: 8, aerial: 6 }`** and **`daylightDof(f, focus, kind = "ground", cInf?)`** return a timeline `Dof` key for an outdoor shot.

### Shared kit: `src/shared/kit/sandur.ts`

- **`SandurOpts.daylight?: MacroFade`** (opt-in) gives a separate cached material:
  - the grain plus a new `sandMacroSoft()` budget macro, which has no rims and alpha ≤ 0.15, in broad soft tones: gravel bars, damp hollows and moss;
  - the fade.
- **Without the option**, the old `sandMat()` is unchanged.

---

## 2. What each chapter opted into

### Kafli 02 (`src/kaflar/kafli02/`)

- **Lights.** Every sunlit outdoor shot goes `day` → `clearday`. That is rows 1, 2, 3, 5, 18, 26, 27, 7, 20 and 21.
  - The skafl shot keeps `overcast`; see Concern 3.
  - The cabin rows (12, 17) keep `cabin`.
- **Lens.** Every outdoor shot gets `daylightDof` focused on its subject.
  - Ground shots use 8, or 7 for the cutaways (sneid, log, botn), the cliff and the yard.
  - Row 7 uses 6: its near flood fills half the frame and turned to mush at 8.
  - The aerials (rows 3 and 20) use 6.
  - The cabin keeps its 9.
- **Low key.** Rows 3 and 20 have `sunEl: 16`. The azimuth comes from the scene table (110 / −115).
- **Haze rule (`world.ts`).**
  - `FOG` per set has its far at the horizon: plain [500, 12000], air [2500, 18000], sneid [900, 7000], berg [200, 4000], log [300, 6000], botn [500, 12000].
  - skafl keeps its weather white-out and bill is indoor.
  - `HORIZON`, `WEATHER`, `INDOOR`, `FOG` and `CLIP` are exported for the test.
  - The rows' `clear` factors (0.6, 0.7) are removed.
- **Ink fog.** `scene` is passed to `applyLook`.
- **Ground.** `plainOpts` passes `daylight: SAND_FADE` ({micro [25, 60], macro [600, 2000]}). This covers the plain, the log and botn lids, and the plain seen from the car.

### Kafli 03 (`src/kaflar/kafli03/`)

- **Lights.** Ok and the plaque go `goldenday` → `warmday`. Row 1 → `mist`.
- **Lens.**
  - The ceremony and the stone use 8.
  - The mist, the edge and the plaque close-ups use 7.
  - The aerials (rows 3, 7 and 9) use 6, focused on their subjects.
  - The room keys are unchanged.
- **Low key.** Rows 3, 7 and 9 have `sunEl: 16`, with az 118 from the table. Their `clear` factors are removed.
- **Haze rule (`world.ts`).**
  - `FOG` is: ok [700, 40000], air [3000, 60000], skjoldur [500, 40000], jadar [300, 20000], mist [4, 90].
  - `HORIZON` is 40000, the far highland's outer ring.
  - The tables are exported.
- **The mist wall is deleted**, along with the world's mist fog/sky override. The mist light supplies both. The ink dissolves through `inkFog` 1.0 and `fogStart` 0.
- **The cast's mist wisps are re-tinted** from cream [1, 0.97, 0.92] to the mist's blue-grey [0.94, 0.97, 1.0] in `cast.ts`. This is one line. Left cream, they drew a pale band hugging the brow.
- **Ground: the texture budget.**
  - **`okMacroTex`** is now `budgetMacroTex`, on a neutral-cool base `#c4c5c8`. Before, it had hard shapes at alpha 0.2–0.42 with rim strokes. Now it has pale scree, dark basalt, a little moss and sparse scoria, all at alpha ≤ 0.15 with no rims.
  - **`rubbleTex`** (7 m, near-lens only) has its rims at alpha 0.42/0.7 → 0.2.
  - **`okGround`** uses `withMacro(…, { fade: OK_FADE })`, with micro [25, 60] and macro [600, 2000].
  - **`groundCol`** keeps the same hexes. Its structure is now broad tones: each knife-edge threshold, such as `sm(0.35, 0.5, n)`, is widened to a soft blend. On the polar grid those knife edges read as camouflage from the air. Rust is now a sparse accent (`sm(1.05, 1.35, n2)`), and the basalt noise patches are weaker.
  - Read Concern 1 on this.

---

## 3. Tests, TDD evidence

- **New: `tests/daylight.test.ts`** has 21 tests.
- **New: `tests/helpers/canvas.ts` `recordCanvas()` and `cssAlpha()`.** This is a recording canvas: it logs every fill and stroke, with its style, so the texture budget can be tested in node.

What the tests cover:
- **withMacro without fade:** the old program, line for line, and the old key.
- **withMacro with fade:** the uniforms, the varying, the micro/macro mixes to `textureLod(…, MACRO_MEAN_LOD)`, `map_fragment` replaced and not doubled, and a separate cache key.
- **The JS twin:** full detail ≤ near; the means only ≥ far; monotone between.
- **`budgetMacroTex`:** no stroke ops, and every fill after the base at alpha ≤ 0.15, even when 0.4 is asked for.
- **InkPass defaults:** 0.3, 60 m, and the film's fades; the pilot's constructor gives 150/450.
- **Per frame:** the InkPass reads it, and the defaults come back when `userData.ink` is deleted. A stub renderer drives the real `render()`.
- **`applyLook`:** it writes `{fog, fogStart: 0}`, merges `ink`, and clears the frame for `day`.
- **Presets:** exactly the three are DAYLIGHT; the four finished presets have no `inkFog`; fog == sky.c[0], with luma ≤ 0.8 and saturation ≥ 0.15; the key |r−b| ≤ 0.08; shade ≥ [0.40, 0.40, 0.48]; inkFog 0.85 / 0.85 / 1.0; warm highlights and cool shadows in the warmday grade; the mist is soft.
- **`daylightDof` / `DAYLIGHT_DOF`.**
- **Kafli 02/03:**
  - outdoor sunlit shots ∈ DAYLIGHT;
  - row 1 is `mist`;
  - every outdoor sampler shot has a focus and cInf 6–10, with aerials at 5.5–6.5, checked at the shot's first, middle and last frames;
  - the aerials' key has el 14–18 and |az| 100–130;
  - fog far ≥ min(HORIZON, the set's clip) outside weather and indoor sets, and the mist far ≤ 120;
  - `sandMacroSoft` and `okMacroTex` have no strokes and alpha ≤ 0.15;
  - the rubble rims are ≤ 0.2.

### RED

- **First run** (`scratchpad/t03/red-1.txt`): **20 failed, 1 passed.** The pass was the "no fade = old program" guard, as it should be.
  - The reasons were the missing APIs: `detailK is not a function`, `budgetMacroTex is not a function`, `DAYLIGHT is not iterable`, `Cannot read … 'lit'` (no `clearday`), `macroFade` undefined, `sandMacroSoft`/`FOG` missing, the old strokes in `okMacroTex`, and so on.
- **Second RED:** I extended the ink tests for `fogStart` after the mist still showed. That gave 3 failed, then GREEN.

### Edited tests

These pinned the old design:
- `kafli02.world.test.ts`: lights `day` → `clearday`, with berg added;
- `kafli02.round2.test.ts`: the sampler keys allow only the aerials' el 16;
- `kafli03.world.test.ts`: `warmday`/`mist`, and the aerials' el 16.

### GREEN, on the committed tree

- `npx vitest run`: 17 files, **164 passed**.
- `npx tsc --noEmit` and `npx tsc --noEmit -p tests`: clean.
- `python3 -m pytest -q`: **129 passed, 2 skipped, 1 xfailed**.
- `python3 tools/still_check.py out/k2w/s_*.jpg out/k3w/s_*.jpg`: exit 0.
- **Not run:** the shell tests (`test_render_chunks.sh`, `test_render_frozen.sh`, `test_regress.sh`). No tool or pipeline file changed.

---

## 4. Regress

- **After the shared pack, before the chapter opt-ins:** `tools/regress.sh` → all 11 byte-identical.
- **On the committed tree `da9e218`:** `tools/regress.sh` → **"all 11 stills byte-identical"**.
  - I also ran `cmp` of every `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/`: 11 the same.
  - The outputs are kept in `natturufraedi/out/regress/`, written 21:41, after the commit's 21:40:52.
- **Rooms and cabin.** Kafli 03's five room stills (`s_190`–`s_270`) and Kafli 02's cabin `s_90` are byte-identical to before. They are not opted in.
- **Kafli 02 `s_250` changed**, though it is not opted in: the plain seen through the car window now uses the opted-in sand.

---

## 5. Before and after, per still

**Measures:**
- The reviewer's `stats.py`/`haze.py` maths, in `scratchpad/t03/measure.py`.
- The haze columns:
  - **pale-haze share:** pixels with Y > 0.62 and HSV sat < 0.16;
  - **haze rows:** the share of the frame height whose rows are ≥ 60 % pale-haze.
- **Caveat:** "pale haze" also counts white glacier, snow, the mist and the sky. Kafli 02's pale share is mostly its glacier, so I also measured a stricter **grey haze**: 0.62 < Y < 0.86, sat < 0.16, excluding near-white.

**Before** is the stills at HEAD `785f092`. Re-rendering one gave cmp-identical bytes. They are kept in `out/k2w/before/` and `out/k3w/before/`.

### Kafli 02

| still | scene (row) | luma | warmth (R−B) | pale-haze share | haze rows | busy | sat |
|---|---|---|---|---|---|---|---|
| s_10 | hook (1) | 0.44 → 0.45 | −0.069 → −0.069 | 0.26 → 0.26 | 0.19 → 0.19 | 0.047 → 0.035 | 0.31 → 0.26 |
| s_30 | bridge (2) | 0.47 → 0.43 | −0.089 → −0.082 | 0.06 → 0.12 | 0.00 → 0.05 | 0.039 → 0.023 | 0.52 → 0.51 |
| s_50 | aerial (3) | 0.52 → 0.48 | −0.123 → −0.093 | 0.21 → 0.20 | 0.13 → 0.13 | 0.056 → 0.036 | 0.25 → 0.17 |
| s_70 | sneid (5) | 0.59 → 0.57 | −0.091 → −0.099 | 0.21 → 0.20 | 0.12 → 0.12 | 0.067 → 0.066 | 0.39 → 0.36 |
| s_90 | cabin (12), not opted in | identical | | | | | |
| s_110 | berg (18) | 0.29 → 0.29 | −0.067 → −0.095 | 0.02 → 0.02 | 0.00 → 0.00 | 0.058 → 0.059 | 0.30 → 0.38 |
| s_130 | skafl (24), overcast | 0.72 → 0.72 | −0.043 → −0.043 | 0.66 → 0.67 (snow) | 0.62 → 0.62 | 0.047 → 0.038 | 0.13 → 0.12 |
| s_150 | car (26) | 0.54 → 0.51 | −0.069 → −0.080 | 0.06 → 0.05 | 0.00 → 0.00 | 0.049 → 0.030 | 0.26 → 0.25 |
| s_170 | log (27) | 0.43 → 0.41 | −0.011 → −0.034 | 0.06 → 0.07 | 0.05 → 0.05 | 0.072 → 0.070 | 0.32 → 0.26 |
| s_190 | wall (7) | 0.60 → 0.59 | −0.056 → −0.054 | 0.33 → 0.33 (glacier) | 0.22 → 0.21 | 0.052 → 0.033 | 0.29 → 0.28 |
| s_210 | slowing (20) | 0.41 → 0.39 | −0.042 → −0.035 | 0.07 → 0.07 | 0.05 → 0.05 | 0.033 → 0.020 | 0.31 → 0.28 |
| s_230 | botn (21) | 0.37 → 0.36 | +0.091 → +0.072 | 0.02 → 0.02 | 0.01 → 0.00 | 0.048 → 0.040 | 0.30 → 0.25 |
| s_250 | window (17) | 0.49 → 0.49 | +0.096 → +0.098 | 0.30 → 0.30 | 0.21 → 0.21 | 0.041 → 0.041 | 0.31 → 0.31 |

**Grey haze (excluding near-white):**
- s_10 0.09 → 0.09.
- s_30 0.01 → 0.08, band rows 0.07. Lómagnúpur is now a mountain at about 30 % fog rather than a pale-blue silhouette; warm cliffs mixed with blue read grey.
- s_50 0.05 → 0.05.
- s_190 0.10 → 0.10.
- s_210 0.01 → 0.02.

**On the stills,** the change Kafli 02 needed was visual, not in the haze numbers:
- the pale fog wash over the glacier, Öræfajökull and Lómagnúpur is gone (s_30, s_50, s_150, s_190, s_210);
- the ice and the mountains stand against a mid-blue horizon;
- the sand is a smooth charcoal field, not ink-rimmed camouflage;
- the subjects are sharp, and the rest is soft.

### Kafli 03

| still | scene (row) | luma | warmth (R−B) | pale-haze share | haze rows | busy | sat |
|---|---|---|---|---|---|---|---|
| s_10 | mist (1), weather | 0.56 → 0.57 | +0.103 → −0.044 | 0.51 → 0.51 (the mist) | 0.54 → 0.56 | 0.031 → 0.011 | 0.33 → 0.12 |
| s_30 | summit (3) | 0.48 → 0.48 | **+0.241 → +0.068** | **0.23 → 0.07** | 0.23 → 0.05 | 0.048 → 0.013 | 0.51 → 0.26 |
| s_50 | ceremony (4) | 0.42 → 0.45 | **+0.288 → +0.134** | 0.00 → 0.01 | 0.00 → 0.00 | 0.080 → 0.061 | 0.60 → 0.32 |
| s_70 | cap (7) | 0.63 → 0.57 | +0.134 → +0.049 | 0.52 → 0.27 (cap ≈ 0.2) | 0.53 → 0.26 | 0.033 → 0.017 | 0.31 → 0.22 |
| s_90 | patches (9) | 0.52 → 0.47 | +0.171 → +0.065 | **0.32 → 0.06** | 0.33 → 0.05 | 0.036 → 0.010 | 0.40 → 0.26 |
| s_110 | edge (29) | 0.57 → 0.52 | +0.085 → +0.005 | 0.37 → 0.33 (the ice lip) | 0.31 → 0.34 | 0.030 → 0.026 | 0.36 → 0.21 |
| s_130 | stone (5) | 0.57 → 0.54 | **+0.188 → +0.031** | 0.14 → 0.02 | 0.13 → 0.00 | 0.062 → 0.035 | 0.43 → 0.31 |
| s_150 | 415 (6) | 0.43 → 0.44 | +0.502 → +0.381 (copper) | 0.00 → 0.02 | 0.00 → 0.00 | 0.054 → 0.058 | 0.76 → 0.60 |
| s_170 | sentence (31) | 0.47 → 0.48 | +0.548 → +0.415 (copper) | 0.00 → 0.02 | 0.00 → 0.00 | 0.087 → 0.094 | 0.77 → 0.62 |
| s_190–s_270 | room, not opted in | identical | | | | | |

**Grey haze:**
- s_30 0.17 → 0.10;
- s_70 0.31 → 0.16;
- s_90 0.29 → 0.13;
- s_130 0.08 → 0.04;
- s_110 0.36 → 0.25 (most of this is the dirty-ice lip itself).

In s_70 and s_90, the grey band left after the first pass was the sky just above the horizon. The warm day's horizon stop was too pale after the grade (screen sat 0.13). I raised it to `#a0b3d2`, which took s_90 from 0.16 to 0.06 pale.

**References, for scale:**

| still | warmth (R−B) | pale-haze share |
|---|---|---|
| Geysir 100 | −0.05 | 0.32 |
| Geysir 800 | −0.13 | 0.31 |
| Kafli01 2470 | −0.07 | 0.27 |

Geysir's pale share is its white sky, clouds and geyser column.

**Saturation dropped in Kafli 03** (for example s_50 0.60 → 0.32). The old saturation was the ochre and brown of warm-on-warm. The grey rubble is now grey. True-green moss, which would bring saturation back, is the 3.1 palette's job; see Concern 1.

---

## 6. Self-scores (conservative, /10 against the pilot and Geysir refs)

Baselines are the latest reviews: task-2.1-review-3 for Kafli 02 and task-3.1-review-1 for Kafli 03.

### Kafli 02, mean ≈ 6.0 (from ≈ 5.85)

| still | before → now | note |
|---|---|---|
| s_10 hook | 5.5 → 6 | The sand is a soft field and the arch is sharp. The sand is very dark in the glacier's shadow; the framing is 2.2's. |
| s_30 bridge | 5.5 → 6 | Lómagnúpur now reads as a mountain (talus, cliff, snow), not a pale card. The foreground flood is soft. |
| s_50 aerial | 6 → 6.5 | No haze. The glacier, the braids, the road and Öræfajökull are crisp against blue. The sand is a flat charcoal; the low key models little on dead-flat sand. |
| s_70 sneid | 6.5 → 6.5 | Little change. It is a diagram set. |
| s_90 cabin | 6.5 | Unchanged. |
| s_110 berg | 5 → 5.5 | The navy facets are lifted to blue-grey. The rime and grass items (2.2) remain. |
| s_130 skafl | 6 → 6 | DOF only. The kóf items (2.2) remain. |
| s_150 car | 5.5 → 6 | The far glacier and the mountain read; the car is sharp. |
| s_170 log | 6 → 6 | The wedge is lighter, but it is still there (2.2). |
| s_190 wall | 6 → 6 | The glacier is crisp. The near flood is soft at cInf 6. |
| s_210 slowing | 6 → 6.5 | A clean glacier band. The flood fan reads on the sand. |
| s_230 botn | 5.5 → 5.5 | |
| s_250 window | 6 → 6 | |

### Kafli 03 exteriors, mean ≈ 5.2 (from ≈ 4.5); rooms unchanged (5.5–6.5)

| still | before → now | note |
|---|---|---|
| s_10 mist | 4 → 5 | No shelf and no ink on the brow; the slope is grey; the slope and the line dissolve into a blue-grey mist. Only 3 hikers show (the convex brow, review s_10 #4), and the top 45 % is empty (3.2 framing). |
| s_30 summit | 3.5 → 4.5 | The confetti, the camouflage and the pale band are gone. Still a khaki field: the warm scree (I5) and blue streaks (s_90 #2). Langjökull is a floating disc. The near foreground is heavily blurred because the sampler camera puts the subject at the top edge. |
| s_50 ceremony | 6 → 6.5 | Greyer ground, a soft background, the subject sharp. Remaining: the hands (I4), the stone lichen confetti, and near rubble that reads as paving. |
| s_70 cap | 4.5 → 5 | No haze; the cap is clean against Ok. Ok still reads as a plain with radial gully stripes under the low key. Langjökull is a disc. |
| s_90 patches | 4 → 4.5 | The haze is gone (0.32 → 0.06). The patches are still white, and the blue streaks remain (3.1). |
| s_110 edge | 3.5 → 4 | The background is now readable green-grey land, not a hatched pale band. The lip and the trickle are unchanged (row 29, 3.1). |
| s_130 stone | 5 → 5.5 | No haze, a blue sky, grey rubble beyond. The stone lichen remains. |
| s_150 415 | 5.5 → 5.5 | Background blur only. The plaque material is 3.1's. |
| s_170 sentence | 5.5 → 5.5 | |

---

## 7. Sheets

- **`natturufraedi/out/k2w/sheet.jpg`:** 13 sampler stills over the pilot and Geysir refs (Kafli01 50/360/623/1797/2147/2470, Geysir 100/800).
- **`natturufraedi/out/k3w/sheet.jpg`:** 14 sampler stills over the same refs.
- **Before/after:** `natturufraedi/out/k2w/before-after.jpg` and `natturufraedi/out/k3w/before-after.jpg` (top row after, bottom row before).
- **Stills:** `out/k2w/s_*.jpg` and `out/k3w/s_*.jpg`, rendered from the committed tree at scale 0.5.
- **Before stills:** `out/k2w/before/`, `out/k3w/before/`.
- **Measures:** `scratchpad/t03/measure.py`, `k2-measure.md` and `k3-measure.md`, all under `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t03/`.

---

## 8. Files changed

**Shared:**
- `natturufraedi/src/shared/look/macro.ts`
- `natturufraedi/src/shared/look/ink.ts`
- `natturufraedi/src/shared/look/lights.ts`
- `natturufraedi/src/shared/look/grade.ts`
- `natturufraedi/src/shared/look/rig.ts`
- `natturufraedi/src/shared/kit/sandur.ts`

**Kafli 02:**
- `natturufraedi/src/kaflar/kafli02/story.ts`
- `natturufraedi/src/kaflar/kafli02/world.ts`
- `natturufraedi/src/kaflar/kafli02/build.ts`

**Kafli 03:**
- `natturufraedi/src/kaflar/kafli03/story.ts`
- `natturufraedi/src/kaflar/kafli03/world.ts`
- `natturufraedi/src/kaflar/kafli03/build.ts`
- `natturufraedi/src/kaflar/kafli03/paint.ts`
- `natturufraedi/src/kaflar/kafli03/cast.ts` (one line: the mist wisps' tint)

**Tests:**
- `natturufraedi/tests/daylight.test.ts` (new)
- `natturufraedi/tests/helpers/canvas.ts`
- `natturufraedi/tests/kafli02.world.test.ts`
- `natturufraedi/tests/kafli02.round2.test.ts`
- `natturufraedi/tests/kafli03.world.test.ts`

**Plan:** `docs/superpowers/plans/2026-11-29-natturufraedi-kaflar-2-10.md`. The Daylight look rules gain the aerial el 14–18 and a "how to opt in" bullet naming the API.

---

## 9. Concerns

1. **The Kafli 03 palette is only half done, by design.**
   - **Done:** the light half of "warm on warm" (a neutral key, sat 1.0, the gold in the grade). This took warmth from +0.19–0.29 to +0.03–0.13.
   - **Left alone:** the albedo hexes (`SCREE #aba497`, `MOSS #8a9a5c`, `RUST`) and the moss rules. You assigned "rubble and patch colours" to the 3.1 round (I5).
   - **Where I touched `groundCol`'s structure:** wide blends instead of knife edges, and rust as a sparse accent. That is the "broad tones" part of the texture budget, and without it the faded aerials read as camouflage.
   - **What remains:** Ok reads khaki-grey rather than cool grey with true-green moss. That is I5's work, and it is what will bring back a "saturated field".
   - Please check that this split matches your intent.
2. **`goldenday` is now unused, and still has I1's fog/horizon mismatch.** I kept it unchanged under the "existing presets keep their values" invariant. Either delete it or fix it in the 3.1 round; nothing reads it now.
3. **Kafli 02's skafl (overcast winter) is only partly in the pack: DOF only.**
   - The `overcast` fog (`#c1c8d1`, sat 0.08) fails the pack's saturation rule.
   - A blowing-snow white-out is weather, so I listed it as `WEATHER` and didn't invent an overcast pack preset.
   - If 2.2 wants ink fog there, it can pass `ink` through `applyLook`, or a later task can add a pack overcast preset.
4. **`InkFrame.fogStart` is beyond the brief's three fields.**
   - It was needed because the pilot's 60 m pure-black zone kept the mist's brow inked.
   - It is set to 0 only by `applyLook` for lights with `inkFog`.
   - For daylight fogs, whose near is ≥ 300 m, it has no effect.
5. **The mean colour comes from the last mip, through `textureLod`.**
   - It relies on mipmaps, which every `ctex` texture has by default.
   - Node can't run GLSL. The tests check the generated shader text and a JS twin; the stills are the runtime evidence.
6. **The aerials' tilt-shift on the throwaway sampler cameras is strong.** Kafli 03 s_30 and Kafli 02 s_190 have near ground at a fraction of the focus distance, so the near CoC reaches the 24 px clamp. On 2.2/3.2's real cameras, choose the focus per shot; the `cInf` argument of `daylightDof` covers it.
7. **No world uses per-shot ink fades yet.** DOF plus the ink fog removed the far hatching on these stills. The API, `applyLook(…, { ink: { fadeNear, fadeFar } })`, is there and tested.
8. **The pale-haze measure is confounded on Kafli 02** by white ice and snow. Its haze-band share barely moves, although the fog wash is visibly gone. The grey-haze and visual evidence above are the better guide.
9. **Remaining Kafli 03 world items are out of scope** and listed for 3.1:
   - the convex brow hiding the line (s_10);
   - Langjökull as a floating disc;
   - the radial gully stripes and the periodic blob rows on the aerials (`noise` is a sine sum);
   - the blue ribbed streaks (s_30, s_90);
   - the white patches;
   - the stone lichen;
   - the near rubble that reads as paving (s_50, s_110).
