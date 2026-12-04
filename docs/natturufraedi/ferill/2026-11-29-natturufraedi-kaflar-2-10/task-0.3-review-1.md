# Task 0.3 review, round 1: the daylight pack. Task quality Approved; the pack is EFFECTIVE for its scope, but on its own it doesn't reach 7

**Package:** 785f092..da9e218 (1 commit, `da9e218`, 21:40:52). Read-only review.
- I compared regress with `cmp`.
- I re-measured with my `stats.py` and `haze.py` over `out/k{2,3}w/s_*.jpg` and `out/k{2,3}w/before/`.
- I viewed every changed still at full size, both `before-after.jpg` sheets, and the pilot and Geysir refs from review-1.

**Bottom line**
- **What it removed:** every systemic defect it targeted, measurably and regress-safe:
  - the pale haze bands (Kafli 03 `s_30` pale share 0.23 → 0.07, `s_90` 0.32 → 0.06);
  - the mist shelf;
  - ink hatching over the haze;
  - warm-on-warm light (R − B +0.24 → +0.07);
  - texture noise (busyness −30 to −75 %).
- **What moved:** the scores moved modestly. Kafli 02 went from about 5.85 to **6.0**, and Kafli 03 from about 5.1 to **5.4**. No still is at 7.
- **What stands between the stills and 7:** mostly (a) per-shot framing and (b) chapter-specific world work. There are two small shared refinements (fade scale for aerials, a non-periodic noise); neither blocks.

---

## 1. Spec and quality

### Opt-in and regress

| Check | | Evidence |
|---|---|---|
| Kafli01 and Geysir byte-identical | ✅ | `cmp` of `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/*`: **11/11 identical**. The outputs were written 21:41:12–21:41:58, after the 21:40:52 commit; the tree is clean. |
| Existing presets unchanged | ✅ | `lights.ts` and `grade.ts` gain only additions (the `inkFog?` type field and three new presets). `tests/lights.test.ts` is untouched and `FINISHED` (`2e4f5c66…`) still passes: an absent optional field doesn't change the JSON. |
| Ink defaults unchanged | ✅ | `InkPass.render` now writes `fadeNear`/`fadeFar`/`fogInk`/`fogStart` every frame from `scene.userData.ink ?? defaults`. The defaults are the old constants (`INK_FOG` 0.3, `INK_FOG_START` 60, and the constructor's fades), and `set()` now updates `this.fades`, so live tuning still sticks. |
| `applyLook` without `scene` | ✅ | It does nothing new (`rig.ts`, the `if (to.scene)` branch). Kafli 01 passes no scene. |
| Not-opted-in stills unchanged | ✅ | `cmp` against `out/k{2,3}w/before/`: Kafli 03 `s_190`–`s_270` (the room) and Kafli 02 `s_90` (the cabin) are identical. |
| TDD | ✅ | `scratchpad/t03/red-1.txt` (21:08, before any after-still): "21 tests, 20 failed, 1 passed". The pass is the no-fade guard. |

### Do the tests assert what they claim?

Mostly yes:
- **The ink test** drives the real `InkPass.render` through a stub renderer and reads back the uniforms. This is the right level.
- **The texture-budget tests** use a recording canvas: they find no strokes, and every fill after the base is at α ≤ 0.15. This also covers Kafli 02's `sandMacroSoft` and Kafli 03's `okMacroTex` and rubble rims.
- **The preset tests** (fog = `sky.c[0]`, luma ≤ 0.8, saturation ≥ 0.15, |r − b| ≤ 0.08, shade floor, `inkFog` values, grade warm/cool) are exact.
- **The chapter tests** (DAYLIGHT lights, `cInf` checked at three frames, the aerial key, fog far ≥ horizon) are exact for what they name.

Gaps, all **Nits**:
- "Without fade, the program is the one before the pack, **line for line**" (`daylight.test.ts:26-34`) checks containment of the key line, plus the absence of `macroFade`/`vMacroD` and the key suffix. It is not a full-text equality. No film uses the unfaded path any more (Kafli 02 opted in), so regress doesn't cover it either. Either compare the whole generated `fragmentShader`/`vertexShader` against a stored string, or rename the test.
- "cInf 6–10 **on their subject**": the test can only check that a focus exists. That is fine, but the name overclaims slightly.
- The "haze ≤ 10 % of the frame" rule has no test, only still measurements. That is acceptable: it's a frame property.

The runtime assumption behind the fade, that `textureLod(…, 16.0)` is the mean, needs mipmaps. I checked: `ctex` makes `CanvasTexture`s (mipmaps and `LinearMipmapLinear` by default), and all the faded maps are 1024² powers of two. The stills confirm it: Kafli 03 aerial busyness fell from 0.036–0.048 to 0.010–0.013.

### Is the API right for chapters 4–10?

| Piece | Verdict | Note |
|---|---|---|
| `withMacro(m, tex, tag, tile, tile2, { fade })` | ✅ | It is opt-in. A separate `|fade` program key keeps faded and unfaded programs apart, and the shader's JS twin (`detailK`/`fadedGround`) is tested. |
| `budgetMacroTex(key, base, shapes, speckle)` + `MACRO_ALPHA` | ✅ | It replaces the hand-rolled `shape()` painters: Kafli 03's near-copy is gone, which closes review-1 Minor 1. |
| `InkFrame` via `scene.userData.ink`; `applyLook({ scene, ink })` | ✅ | It is per frame, crossfade-safe (each layer's scene), and clears itself for lights without `inkFog`. |
| DAYLIGHT presets `clearday` / `warmday` / `mist` | ✅ | They are clean and tested. |
| `daylightDof` / `DAYLIGHT_DOF` | ✅ | Trivial, but it names the rule. |
| `sandur` `daylight?: MacroFade` | ✅ | A separate cached material, keyed by the bands |
| **Fade constants** | ⚠️ Minor | `OK_FADE` (`kafli03/build.ts:88`) and `SAND_FADE` (`kafli02/build.ts:35`) are the same literal. Export one `DAYLIGHT_FADE` from `macro.ts`, or chapters 4–10 will copy it a third, fourth and fifth time. |
| **Haze-rule tables** | ⚠️ Minor | Each world hand-writes and exports `FOG`/`HORIZON`/`WEATHER`/`INDOOR`/`CLIP`, and `daylight.test.ts:188-196` hard-codes chapters 02 and 03. Move the "a chapter opts in" block into a `tests/helpers/daylight.ts` assertion, e.g. `assertDaylightChapter({ SHOTS, dofAt, keyOf, indoor, weather, aerial, world })`, which each chapter's world test calls. That matches `tests/helpers/chapter.ts`, so the test code isn't copied seven times. |
| **Fade per material, not per shot** | ⚠️ Minor | A ground-level shot and an aerial share one band. On Kafli 02's aerial (`s_50`) the sand beyond 2 km is now one flat near-black mass. It reads cleanly, but review-3's "painted black sand from the air" is gone. An optional per-shot `macroFade` scale (a uniform the world sets, e.g. ×4 on aerials, default 1) would give aerials their texture back. Not blocking. |
| **Winter / overcast daylight** | ℹ️ | The pack has no overcast preset: `overcast` fails the saturation rule, and Kafli 02's skafl is handled as weather. Kafli 10's December noon and the snow scenes will want one. Add it inside the pack's rules when the first chapter needs it. Nothing to do now. |

### `fogStart`, which went beyond the brief: accept it

- **Why it's sound:** the mask computes `f0 = max(fogRange.x, fogStart)`. With the pilot's 60 m, ink stayed pure black up to 60 m. The mist fog is [4, 90], so the brow at about 45 m kept a black line on ground that was already 45 % fogged. The fix is the minimal one: lights with `inkFog` set `fogStart` 0, so ink fogs exactly as the land does.
- **Why it's safe:**
  - For the daylight fogs (near ≥ 300 m), `max` makes it inert.
  - The default stays 60, which is why regress is identical.
  - A world can still override it through `ink`.
- **Its contract is tested** (`daylight.test.ts:96-108`). It also matches the type comment "never before the fog's own near". No change needed.

### `goldenday`: delete it

- It is unused: Kafli 03 moved to `warmday`.
- It still carries review-1's I1 (fog `#a9b7c8` vs horizon `#e2d6c6`).
- It breaks the new Daylight look rules: a warm key `[1.62,1.38,1.06]`, `sat` 1.14, and navy shade.
- It isn't fingerprinted, and no finished film uses it.
- Keeping it invites a later chapter to pick a preset whose name sounds right and whose values are the old defect.

Remove it from:
- `Light`, `LIGHTS`, `LOOK`, `GRADES` (`GRADE_GOLDENDAY`) and `GRADE_STRENGTH`;
- `tests/lights.test.ts:49-60`;
- `kafli03/world.ts:41,147`: the `CONTACT` entry, and the fallback becomes `CONTACT.warmday`;
- the two `ShotDef` literals in `tests/kafli03.world.test.ts:197,201`, which should use `warmday`.

If a lower, warmer sun is ever needed (late afternoon), make it a fourth DAYLIGHT preset that passes the pack's tests.

---

## 2. Did it work? Re-scores

The baseline for Kafli 02 is review 2.1-3; for Kafli 03 it is my review 3.1-1. The bar is the same.

**Classes:**
- **(a)** 2.2/3.2 framing;
- **(b)** chapter-specific world work;
- **(c)** a gap that is still systemic.

### Kafli 02: mean ≈ 6.0 (from ≈ 5.85)

| still | row | before → now | pack moved it? | what stands between it and 7 | class |
|---|---|---|---|---|---|
| s_10 | hook (1) | 5.5 → 5.5 | A little: the glacier is crisp against blue, and the sand is softer. | The flood is a thin band. The near sand fills 40 % with soft camouflage blotches. | (a) a low frontal 3/4 on the flood's axis |
| s_30 | bridge (2) | 5.5 → **6** | Yes: Lómagnúpur is a mountain, not a pale card. | Sky about 45 %; the truss is small and at the edge. | (a) |
| s_50 | aerial (3) | 6 → **6.5** | Yes: no haze; the glacier, braids, road and Öræfajökull are crisp. | The sand beyond 2 km is a flat black void (the macro fade). The lobe shows regular ring bands. | (a) fly lower; (c-minor) aerial fade scale |
| s_70 | sneid (5) | 6.5 → 6.5 | Neutral | A diagram set | (a) |
| s_90 | cabin (12) | 6.5 | Identical | | (a) |
| s_110 | berg (18) | 5 → 5 | Slightly: the navy facets are now soft blue-grey. | Frost confetti, lime grass | (b), carried into 2.2 |
| s_130 | skafl (24) | 6 → 6 | DOF only | No kóf, streak flakes or plumes; 40 % empty snow | (b), carried into 2.2 |
| s_150 | car (26) | 5.5 → **6** | Yes: the far mountain and glacier read, and the frame is clean. | It reads "car on a road", not the wide black sand. | (a) a high 3/4 chase |
| s_170 | log (27) | 6 → 6 | Lighter wedge | The wall's cast-shadow wedge is still there (blue now) | (b) no-cast walls |
| s_190 | wall (7) | 6 → 6 | The glacier is crisp. | The near flood is a soft streaked mass (cInf 6 on a near-field shot). | (a) lower and closer, with focus on the lip |
| s_210 | slowing (20) | 6 → **6.5** | Yes: the fan reads as water on sand, with a clean glacier band. | The bergs are small. | (a) |
| s_230 | botn (21) | 5.5 → 5.5 | Neutral | The silt is one flat slab | (b) silt gradient; (a) |
| s_250 | window (17) | 6 → 6 | Neutral | The window share and the glacier band | (a) |

### Kafli 03: mean ≈ 5.4 (from ≈ 5.1); exteriors ≈ 5.1 (from ≈ 4.6); rooms identical

My measures, before → after:

| still | warmth (R − B) | busy | massStd | pale share |
|---|---|---|---|---|
| `s_10` | +0.10 → −0.04 | 0.031 → 0.011 | | |
| `s_30` | +0.24 → +0.07 | 0.048 → 0.013 | 0.186 → 0.142 | 0.23 → 0.07 |
| `s_70` | +0.13 → +0.05 | | | 0.53 → 0.27 (the cap) |
| `s_90` | +0.17 → +0.07 | 0.036 → 0.010 | | 0.32 → 0.06 |
| `s_130` | +0.19 → +0.03 | 0.062 → 0.035 | | |

| still | row | before → now | pack moved it? | what stands between it and 7 | class |
|---|---|---|---|---|---|
| s_10 | mist (1) | 4 → **5** | Yes, a lot: no shelf, no brow ink, grey ground, a real blue-grey mist, ink dissolving into it. | The convex brow still cuts the ground off in a soft horizontal edge, so only 3 hikers show. The top 55 % is empty mist. | (b) a constant 15–19° gradient on the spur; (a) 3/4 from below |
| s_30 | summit (3) | 3.5 → **4.5** | Yes: no pale band, no camouflage. | See the note below the table. | (b); (a) focus |
| s_50 | ceremony (4) | 6 → 6 | Greyer, with a soft background | The ground now reads as **grey paving** (near-lens rubble, full detail under 25 m). The plaque floats (I4). Lichen confetti. The navy band at the left remains. | (b) |
| s_70 | cap (7) | 4.5 → **5** | Yes: no haze, the cap is clean. | The Langjökull disc. Ok is still a plain with radial streaks. Rows of rust dots. Violet smears on the cap's left flank. | (b); (a) focus |
| s_90 | patches (9) | 4 → **4.5** | Yes: no haze. | A **larger, more visible** violet smear fan on the left flank. The patches are white, not grey. The rust-dot lattice. The Langjökull disc. | (b) |
| s_110 | edge (29) | 3.5 → **4** | Yes: the background is readable land, with no hatching. | The lip is a cream cushion with stains, the trickle a plastic strip, and the ground hexagon paving. | (b) |
| s_130 | stone (5) | 5 → **5.5** | Yes: a clean blue sky, no haze, greyer. | Khaki rubble paving and the stone's lichen confetti | (b); (a) crane-up, sky ≤ 25 % |
| s_150 | 415 (6) | 5.5 → 5.5 | Background only | The copper material, the slab-edge bar, the close-up stone texture | (b) |
| s_170 | sentence (31) | 5.5 → 5.5 | Background only | As `s_150` | (b) |
| s_190 | tablet (12) | 5.5 | Identical | Tablet hands and photo; sleepy eyes; evening value | (b) |
| s_210 | Kári (16) | 6 | Identical | The point pose (I3) | (b) |
| s_230 | cocoon (21) | 6.5 | Identical | Framing | (a) |
| s_250 | thermal (22) | 5.5 | Identical | Thermal values | (b) |
| s_270 | pile (28) | 6 | Identical | Framing; Kári's hands | (a) + a small cast tweak |

What stands between `s_30` (summit, row 3) and 7:
- Langjökull is now a **crisper** floating white disc, because there is less fog, so it reads even more as a saucer.
- The ground is a featureless khaki field, with blue-violet dashed streaks running radially from the crater.
- The crater's white patch reads as a puddle.
- The near ground is tilt-shift mush, from the sampler camera's focus.

### The controller's question: "the Ok ground still reads as a busy patterned map"

**I partly agree, and the remaining problem is (b), not (c).** It is two different things, and neither is the texture budget's macro:

1. **Near-lens shots** (`s_10`, `s_50`, `s_110`, `s_130`) read as **grey paving or flagstones.**
   - Under 25 m the pack deliberately keeps full detail (the micro band).
   - What shows there is `rubbleTex` itself (`kafli03/paint.ts:22-45`): every stone is a lumpy disc of 0.23–0.41 m on a 7 m tile, with an outline and a white lit-top ellipse at α 0.28.
   - It is the per-stone highlight plus the uniform outline that make cobbles. The rim α 0.42 → 0.2 change left that alone.
   - **Fix (chapter): repaint the rubble.**
     - Angular, frost-shattered shards of very mixed size, packed edge to edge, with low value contrast.
     - Drop the lit-top ellipse, or keep it on 1 stone in 8.
     - Rims at α ≤ 0.12, on the big stones only.
     - A second, finer gravel layer between them, so the ground reads as scree, not paving.
2. **Aerials** (`s_30`, `s_70`, `s_90`) are no longer busy; busyness is 0.010–0.017, the lowest of any still. They read as a **flat khaki field marked by artefacts:**
   - **A rust-dot lattice.** `groundCol`'s `0.32·sm(1.05, 1.35, n2)` (`kafli03/build.ts:28`) thresholds the shared `noise()` close to its maximum. Since `noise` is a sum of sines, its peaks form a regular lattice, so the rust lands in rows (`s_70`, `s_90`).
   - **Violet/blue streak fans** from the ice cap (`setIceCap`'s sunk vertices or the `BLUEI` steep tint, `build.ts:134`). The lifted shade made them more visible.
   - **Radial gully stripes**, which the tilt-shift turns into streaks.
   - **Khaki colour, one value.** My "brown-mud" share (warm, sat 0.2–0.55, mid luma) went from 0.03 to **0.72** on `s_30` and from 0.14 to **0.68** on `s_90`. The saturated ochre camouflage became one low-saturation khaki tone.

   The budget was applied to `groundCol`'s **edges** (soft blends) but not its **content**. The 2–3 broad tones are too close in value and too warm to separate.

**The one systemic note (c, small):** the shared `noise()` is a sine lattice, so any chapter that thresholds it near ±1.0 or more gets rows. Add a non-periodic value noise to `shared/math.ts`, e.g. `vnoise(x, z)`: a hash-based smooth value noise, two octaves at incommensurate rotations. Add a one-line rule as well: "threshold `vnoise`, never `noise`". It is cheap, and chapters 4–10 build terrain the same way.

---

## 3. Kafli 03's colour split: confirmed, and it was the right split

**What the implementer did in the light half:**
- a near-neutral key (`warmday.lit [1.53,1.49,1.46]`);
- `LOOK.sat` 1.0;
- the gold moved into `GRADE_WARMDAY.tintH`;
- lifted shade;
- `groundCol` edges widened, and rust made rarer.

The measures show it worked: warmth fell from +0.19–0.29 to +0.03–0.13, and the mist row is cool (−0.04).

**What the 3.1 fix round must still do (I5, the albedo half):**
1. **Cool-grey scree hexes** (`build.ts:18`): `SCREE #aba497 → ~#9c9fa3`, `PALE #c6bfb1 → ~#b9bbbd`, `DARK #66615f → ~#5d5f66`. The far land `FAR #8f8a7c → ~#8a8d90`, and `highlandTex`'s warm grey base `#bdb8ae` cooled to match. Today these give the khaki (R > B) in every aerial.
2. **True-green moss** as sparse accents: `MOSS #8a9a5c → ~#6f9a4e`, none on the crown (r < 800 m), and patches on the lower flanks only.
3. **Value separation** between the broad tones: a pale crown, darker basalt flanks and the steep ring, and moss below. Aim for at least 0.15 on-screen luma between the crown and the flanks, so the aerials have masses (s_30's massStd 0.142 is the flattest of the outdoor set). This is the "2–3 broad tones" rule applied to content, not just to edges.
4. **The rust lattice** (`build.ts:28`): remove it from the vertex colour (the macro already has sparse scoria), or switch to the non-periodic noise.
5. **Stone lichen** (`boulderTex`): 8–12 muted rosettes instead of confetti (review-1 `s_50`, `s_130`).

---

## 4. Verdict

**Task quality: Approved.**
- Opt-in throughout; regress 11/11 byte-identical by `cmp`; the fingerprint unchanged; TDD evidenced; tests honest apart from two nits.
- Minors (none blocking; they can ride in the 3.1 round or in 2.2):
  - delete `goldenday`;
  - a shared `DAYLIGHT_FADE`;
  - a `tests/helpers/daylight.ts` opt-in assertion;
  - the optional per-shot aerial fade scale;
  - a non-periodic `vnoise`;
  - the "line for line" test that only checks containment.

**Pack: EFFECTIVE.**
- It removed what it was built to remove: pale haze, the mist shelf, ink hatching on fog, warm-on-warm light and ground noise. The numbers and the stills agree, and regress is untouched.
- What it doesn't do, and wasn't designed to do, is lay in value masses and colour fields. That now falls to each chapter's world: terrain relief, the palette, readable landmarks. The shared layer is no longer the bottleneck.

### Updated must-fix list for the 3.1 fix round

The order is shared hygiene first, then cast, palette, Ok elements, the plaque and the room. ✅ marks items already closed by Task 0.3.

**Closed by Task 0.3:**
- ✅ I1 (fog ≠ horizon: `warmday` matches; `goldenday` is to be deleted below).
- ✅ I2 (mist wall: deleted; ink fog and `fogStart` 0).
- ✅ review-1 Minor 1 (near-copied `shape()`: replaced by `budgetMacroTex`).

**0. Hygiene**
- Delete `goldenday` (section 1).
- Optional shared minors: `DAYLIGHT_FADE`, `vnoise`, `tests/helpers/daylight.ts`.

**1. Cast**
- **I3:** an opt-in `point` arm in `toon.ts` for Kári in row 16.
- **I4:** an opt-in reach so the kids' inner hands sit on the plaque's edges in row 4. Add a sampler still at `press` 0.6.
- **Tablet (`s_190`):** grip dots on the bezel sides, not inside the screen (`toon.ts:809`). Redesign `plaquePhoto` (`cast.ts:124`): sky band, grey rubble, stone, and the plaque ≥ 40 % of the screen.
- **Sóley's eyes:** `lookY` ≤ 0.6.
- **Kári's hands** visible on the bundle (`s_270`).

**2. Palette (I5, albedo half)**
- Section 3, items 1–5: cool-grey hexes, true-green sparse moss, value separation, no rust lattice, muted lichen.

**3. Ok's ground and elements**
- **Rubble repaint** (section 2, point 1): angular shards, no per-stone lit ellipse, rims ≤ 0.12, a gravel layer.
- **The close-range ground at the melting edge (`s_110`):** a fine wet-pebble texture on a 0.5–1 m tile.
- **Langjökull**, now the most visible defect in every aerial:
  - make it read as a glacier, not a disc: R 5–6 km and a higher, convex top;
  - a dark rock and moraine band at its foot, and a blue-grey shade side;
  - an inked silhouette, either inside the ink fade (a per-shot `ink.fadeFar` through `applyLook`) or as a painted backdrop card with its own ink.
- **Ice cap (`setIceCap`, `build.ts:134`):**
  - remove the violet/blue streak fans on the flank (`s_70`, `s_90`); verify on stills;
  - a convex dome (exponent 0.35 → 0.5–0.6) with a lit side and a shade side;
  - `BLUEI` only on the low margin wall.
- **Grey patches at k ≤ 0.1:** GREY/GRIME dominate and white only as highlights. 3–5 patches of 80–150 m with inked rims.
- **Ok as a mountain in the aerials:** deeper, inked gully creases, darker lower flanks (value), and the crater rim raised to about 8 m and inked, with a visible blue lake (move `HOLLOWS[0]` off the crater's middle).
- **Row 1 spur:** a constant 15–19° gradient along `hikePath` s 180–290, so no brow hides the line.
- **Melting edge (`s_110`):** cool white top, a translucent blue front face with runnels and a lit lip, wet glints ×3, and a meandering trickle sheet (0.15–0.4 m) with dark wet margins.
- **Two sampler stills to add:** row 8 at ice ≈ 0.4 with arrows 0.5, and row 4 at `press` 0.6.

**4. Plaque (`s_150`, `s_170`)**
- **Copper as metal:** a view-dependent sheen band, darker oxidised edges, visible verdigris, and engraving relief doubled.
- **The slab's lower edge:** a thin lit bevel and a contact shadow, instead of the orange bar with a black line.
- **The stone under it:** a close-up detail texture (≥ 1024 px over about 0.5 m), so its edges aren't stair-stepped.

**5. Room**
- **Evening values (`s_190`):** walls at about 0.3 luma outside the lamp's pool; a warm bedside key on faces and a cool window rim.
- **Thermal (`s_250`):**
  - a near-black indigo room (`THERMAL.lit` ≈ [0.16,0.12,0.42], shade ≈ [0.07,0.05,0.20]);
  - no prints (lerp the maps toward 1 in row 22);
  - a heat ramp over the cocoon, red near her and magenta at the edges;
  - a white-hot face core;
  - visible wisps (w 0.35, h 0.6, opacity 0.8).

**6. Review-1 minors still open**
- The ceremony crowd gated on an explicit flag, not `ice < 0.1` (`cast.ts:187`).
- Stale comments: `cast.ts:2`, `geo.ts:156-157` (≈14.3 km, not 11), `build.ts:254-255` (Þórisjökull).

**Left to 3.2 framing (a):**
- the aerials' focus (no near mush);
- sky ≤ 25 %;
- the subject at ≥ 25–30 % of the frame height;
- row 1 from below at 3/4;
- the cocoon and the pile tighter.

Evidence:
- the measures: `…/scratchpad/k3rev/stats.py` and `haze.py`, run on `out/k3w/{s_*,before/s_*}.jpg`;
- the implementer's RED log: `…/scratchpad/t03/red-1.txt`.
