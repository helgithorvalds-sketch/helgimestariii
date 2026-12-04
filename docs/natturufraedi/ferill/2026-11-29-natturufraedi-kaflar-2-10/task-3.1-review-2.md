# Task 3.1 re-review: fix round 1 / look round 1 (da9e218..0e5e1de)

**Verdict: Task quality Needs fixes (one Important, small). The world is close: 11 of 16 stills are ready for 3.2 with named framing, and 5 still need a world change.**

The mean is about **5.75** (round 0: about 5.1; after Task 0.3: about 5.4). No still is at 7 yet.

**What this round fixed:**
- Every cast item works: Kári points, the kids hold the plaque and press it on, the tablet reads, Sóley is curious.
- The copper reads as metal, and the thermal shot reads as a thermal camera.
- Langjökull now sits on the land.
- The mist line reads.

**What remains:**
- The Ok exteriors went from khaki to **monochrome grey** (saturation 0.10–0.18), and the warm day's blue shade now shows as **violet smears** on that grey.
- The melting edge's trickle still reads as a plastic tube.
- The thermal map swap is **not crossfade-safe**, and the fault is worse than the report says.

Method:
- `cmp` for regress;
- file mtimes against the still and regress times;
- the diff read once;
- all 16 stills at full size, with crops of the hands and the tablet;
- `stats.py`/`haze.py`, plus mean-colour samples of the smears.

---

## 1. Items (the updated must-fix list in task-0.3-review-1.md, plus the 0.3 hygiene and minors)

### 0. Hygiene and shared minors

| Item | Status | Where |
|---|---|---|
| Delete `goldenday` | ADDRESSED | `lights.ts` (`Light`, `LIGHTS`, `LOOK`), `grade.ts` (`GRADE_GOLDENDAY`, `GRADES`, `GRADE_STRENGTH`), `kafli03/world.ts:39` (`CONTACT`; the fallback is now `warmday`), `tests/lights.test.ts`, `tests/kafli03.world.test.ts`. `grep -rn goldenday src tests` finds nothing. |
| `DAYLIGHT_FADE` shared | ADDRESSED | `shared/look/macro.ts:31`. Kafli 02 (`kafli02/build.ts`, `plainOpts`) gets the same values, so the material key `kit:sandurDay|25,60|600,2000` is unchanged. Kafli 03 uses it in `okGround`. |
| `tests/helpers/daylight.ts` | ADDRESSED | `describeDaylightChapter` (`helpers/daylight.ts:23`), called from `kafli02.world.test.ts` and `kafli03.world.test.ts`. `daylight.test.ts` keeps only the pack's own checks. |
| `vnoise` | ADDRESSED | `shared/math.ts:29`, tested in `tests/math.test.ts` (deterministic, smooth, not periodic, thresholded hits not in rows). `groundCol` (`build.ts:29-35`) and `buildFar` threshold `vnoise`. The remaining `noise` uses (relief, ice thickness) are linear, not thresholds, so they're fine. |

### 1. Cast

| Item | Status | Where / still |
|---|---|---|
| I3: Kári points up | ADDRESSED | `toon.ts:593` (`point`), `:624` (`pointTip`), finger in `drawArm`; `cast.ts:177`; `tests/poses.test.ts`. `s_250`: a clear index finger straight up. |
| I4: hands on the plaque | ADDRESSED | `toon.ts:595,609` (`reach`/`reachArm`); `geo.ts` `kidsAt` returns `hands` on the plaque's side edges; `cast.ts:75` (`handOn`/`onCard`). `s_50`: the yellow kid's hand is on the left edge, the green kid's on the right (subtle). `s_70`: both hands on the plaque against the stone; clear. |
| Press sampler still | ADDRESSED | `story.ts:38` (row 4, walk 1, press 0.45–0.62) with camera 40 (`story.ts:89`). |
| Tablet grip and photo | ADDRESSED | `toon.ts:704` (bezel grip), `cast.ts:136` (`plaquePhoto`). `s_230`: grip dots on the bezel; the screen reads as a photo of a stone with a copper plaque and its bright foot line. No robot face. |
| Sóley's eyes | ADDRESSED | `geo.ts:198`: `curious`, `soleyY` 0.5. This is a **Skotlisti deviation** (`whistle` → `curious`), the same call as Kafli 02 row 17; log it in the ledger. |
| Kári's hands on the bundle | **NOT ADDRESSED in the still** | The code passes `reach` (`cast.ts:177`), but `BUNDLE_AT` (`cast.ts:130`) is about 0.24 m in front of his card, so the 3D bundle hides the hands (`s_310`, crop checked). **Fix:** put the bundle a few cm *behind* his card's plane (around `kariPile.z − 0.05`), so the card's hands overlap its ends, or draw the two hands as a small front card. |

### 2. Palette (I5, albedo half)

| Item | Status | Where / effect |
|---|---|---|
| Cool-grey hexes | ADDRESSED | `build.ts:22` (`SCREE #9c9fa3`, `PALE #b9bbbd`, `DARK #5d5f66`, `FAR #8a8d90`). Warmth on the Ok stills is now −0.04 to −0.08 (it was +0.03 to +0.13). |
| True-green sparse moss, none on the crown | ADDRESSED in code; **too faint to read** | `build.ts:29-35` (`MOSS #6f9a4e`, 950 m–4.5 km). Measured green share of the aerials' frame: 1.5–1.7 %. |
| Value separation ≥ 0.15 | ADDRESSED | Locked by a test (written after the change; the report says so). massStd on the aerials is 0.19–0.25, up from 0.14. The masses read: dark flanks under a white cap. |
| No rust lattice | ADDRESSED | No `RUST`; `vnoise` thresholds. |
| Muted lichen | ADDRESSED | `paint.ts:82` (`boulder2`); `stoneFaceTex` (`paint.ts:94`). The stones in `s_50`, `s_70` and `s_170` are calm grey. |
| **New, from this palette** | **NEW ISSUE** | See section 3 (V1, V2): mean saturation on the Ok exteriors is **0.10–0.18** (Geysir 0.27–0.42, pilot 0.5–0.7), and the warm day's shade tint shows as **violet** on neutral grey. |

### 3. Ok's ground and elements

| Item | Status | Where / still |
|---|---|---|
| Rubble repaint | ADDRESSED | `paint.ts:30` (`rubble2`: angular shards, a gravel layer, rims at 0.12 on big stones only). Near the lens it reads as grey gravel, no longer as paving (`s_50`, `s_70`). |
| Wet-pebble ground at the edge | ADDRESSED | `paint.ts:49`, `build.ts:274`. `s_150` reads as wet river pebbles. |
| Langjökull | ADDRESSED | `geo.ts:180` (foot sunk into `farHeight`, R 6.2 km, top +820 m); `build.ts:341` (lobed dome, nunataks, rock foot); inked through the per-frame `FAR_INK` (`world.ts:49,170`), which is a good use of the pack's API. It reads as a glacier on the land, not a disc. **Remaining:** in rows 7–9 it is as big and as white as the subject (Okjökull), so the two compete. This is a framing or per-shot visibility matter. |
| Ice-cap streak fans | ADDRESSED for the cap itself | `build.ts:114` `iceCapMat` (an `iceT` attribute; discard where there is no ice), no crevasse map, no shadow cast. **But** the violet smears in `s_110` and `s_130` remain. They are on bare ground, from the shade tint (section 3, V1), not from the cap. |
| Convex dome | ADDRESSED | `geo.ts` `iceThick` exponent 0.55 on `okBed` (`geo.ts:30`). `s_90` reads as a convex white cap. |
| Grey patches | ADDRESSED | `build.ts` (`GREY #686b71` / `GRIME #46474d`, with a dark rim). `s_130` shows light grey patches with dark rims and the lake. |
| Ok reads as a mountain | Mostly ADDRESSED | 22 m V-gullies, darker flanks, the rim +9 m (`geo.ts`), `lake3` (`build.ts:67`), `HOLLOWS[0]` off the crater (`geo.ts:64`). The rim, lake and dark flanks read (`s_30`, `s_90`). The mountain's silhouette is a 3.2 framing matter. |
| Row-1 spur at a constant gradient | ADDRESSED | `geo.ts:20,46` (slope ring 0.29, spur smoothing); test 15–19°. `s_10`: six or more hikers recede and fade into the mist, with no shelf. |
| Melting edge | PARTLY ADDRESSED | Top, lip, face, runnels, undercut and drips are in (`build.ts`). **The trickle is NOT addressed in effect:** `trickle4` (`build.ts:289`) is a glossy, saturated, inked blue ribbon that reads as a tube or slide (`s_150`). The ice top's dark `dirtyIceTex` dots read as leopard spots. |
| Extra sampler stills | ADDRESSED | Row 8 (`story.ts:42`, `s_110`: an irregular shrinking edge with fading arrows) and the row-4 press (`s_70`). |

### 4. Plaque

| Item | Status | Where / still |
|---|---|---|
| Copper as metal | ADDRESSED | `paint.ts:141` (`plaqueFace2`: brushed lines, an oxidised rim, verdigris, a deeper cut), `world.ts:53` (a view-dependent sheen in the plaque's own program). `s_190` and `s_210` read as brushed metal. |
| The slab's edge bar | ADDRESSED | `build.ts:203-215` (`copperEdge2 #5a3422`, rim 0.011, `plaqueShadow` halo). It now reads as a bevel. Nit: the verdigris blobs on the bottom rim read as green paint dots; make them smaller. |
| A close-up stone texture | ADDRESSED | `paint.ts:94` with planar UVs (`build.ts`). There are no stair-steps under the plaque. |

### 5. Room

| Item | Status | Where / still |
|---|---|---|
| Evening values | PARTLY | `lights.ts:101` (`evening.shade [0.26,0.26,0.48]`), `herbergi.ts:80` (wall `#6a82a0`). In `s_230` the wall still sits at about 0.45 luma, and the lamp's pool isn't in frame. The rest is framing (see section 3). |
| Thermal | ADDRESSED in look; **crossfade defect** | `world.ts:45` (deep violet), `world.ts:117,162` (`thermalMaps`), `cast.ts:148` (ramp plus a "screen" core), `fx.ts` `fxHeatRim`, 7 wisps. `s_290` reads as a thermal camera: dark violet room, white-hot face, magenta body, no prints. See section 2 for the defect. |

### 6. Review-1 minors

| Item | Status | Where |
|---|---|---|
| Crowd flag | ADDRESSED | `geo.ts:221` (`ShotDef.crowd`), `cast.ts:211`, `story.ts`; tested |
| Stale comments | PARTLY | `cast.ts`'s header is fixed. **`build.ts:304` still names Þórisjökull** (none is built). `geo.ts`'s Langjökull comment says "~18 km", but `hypot(11800, 15400)` ≈ 19.4 km. Nits. |

### The extra fix: rubble bumps fading beyond 420 m. Sound; accept it

- **What it does:** `geo.ts:49` multiplies the lumps by `1 − sm(220, 420, r)` and drops the finer 10–25 m term.
- **Why it's right:** beyond about 420 m, `buildOk`'s polar grid samples every 4–10 m, both radially (≈ 1 % of r) and around (2πr / 640). A finer sine can't be represented and aliases into radial moiré. Removing detail above the mesh's Nyquist is the correct fix, short of a denser mesh.
- **The test is apt:** RMS error at ring midpoints < 0.15 m over 450–900 m and 900–3000 m (`kafli03.world.test.ts`).
- **The cost is stated honestly:** there is no rubble relief beyond 420 m from the top. The ceremony at r ≈ 166 m keeps its lumps, row 29 has its own mesh, and row 1's spur is smoothed on purpose.
- **Its RED came after the fix:**
  - The scratch log shows the fixed `geo.ts` saved as `geo.keep` (22:39:55).
  - It was then reverted to the old terms for `red-moire.txt` (22:40:43), and restored at 22:41.
  - The stills (22:33–22:36) already had the fix. I `diff`ed `geo.keep` against the committed `geo.ts`: only a comment differs, so the stills match the commit.
  - Fine as evidence the test discriminates, but it was not test-first. Note it.

A small leftover to check in 3.2: `s_130` still shows a faint fine grid near the crater, at about x 300–400, y 480–540. It is inside the crown radius, where the lumps remain.

---

## 2. Regressions

**Regress is byte-identical.**
- `cmp` of `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/*`: **11/11 identical**.
- The outputs were written 22:38:12–22:38:56, before the 22:42:33 commit. Every shared file was last edited by 22:10 (`toon.ts` 22:03, `math.ts` 22:02, `lights.ts`/`herbergi.ts` 22:10), and only Kafli 03 files and tests changed after that. So the outputs reflect the committed shared code.

**`point` and `reach` are opt-in.**
- Both are new optional `FrontOpts` fields (`toon.ts:593,595`).
- `point` replaces the last arm only when it is set (`point !== undefined && mode !== "sit"`), and `reach` only when given.
- The `finger` flag draws only on the pointing arm.
- The tablet branch was split from `photo` (`toon.ts:704`); the `photo` branch keeps its old code, character for character.
- Kafli 01 and Geysir never pass these options, and regress confirms their pixels.
- **Kafli 02 wasn't re-rendered.** It is unchanged by construction: the same fade values and material key, and no use of `tablet`, `point`, `reach` or `herbergi`. That is consistent with what I read, but not proven by `cmp`.

**Finished presets: none changed.**
- `tests/lights.test.ts` `FINISHED` (`2e4f5c66…`) is unchanged and passing; `day`/`golden`/`night`/`eruption` are untouched.
- `evening` changed and `goldenday` was deleted. Both are Kafli 03's own and not finished.
- Freeze `evening` in the fingerprint at 3.4, before chapters 5 and 10 reuse it. The `herbergi` wall colour change is the same case.

### The thermal map swap: a real defect, worse than the report says

**What happens:**
1. `ChapterFilm` (`shared/film.tsx`) mounts each layer of a crossfade as its own `ShotView` → `ThreeCanvas` → `Inner`, keyed `"base"` / `"over"`, and each `Inner` makes **its own World** (`useMemo(makeWorld)`).
2. The material caches are **page-wide**: `kmat` keeps one `MeshLambertMaterial` per key (`shared/kit/batch.ts:24`). So both Worlds' rooms share the same material objects: `set:herbergi:*` and the duvet covers.
3. `World.thermalMaps(true)` (`world.ts:117`) writes `m.map = WHITE` onto those shared materials.

**Fault 1: both layers lose their textures during a crossfade.** The other World (row 21, 27 or 28) has `thermalOn = false`, so it never restores anything. During a crossfade into or out of row 22, both layers draw the room untextured.

**Fault 2: the maps can be lost for good.** This is the part the report misses. Take a crossfade from row 21 (base) into row 22 (over):
- When it ends, the `"over"` `Inner` unmounts with its swap still on, so it never restores.
- The `"base"` `Inner` now shows row 22 and calls `thermalMaps(true)`. It **saves the maps it finds, which are already `WHITE`**.
- On leaving row 22 it "restores" `WHITE`.

From then on, every room shot (rows 27 and 28) renders without textures for the rest of that render process. Remotion renders a chunk's frames in one page, so this lasts the whole chunk. The sampler has no crossfades (`XFADE {}`), which is why no still shows it.

**Is it a ChapterFilm defect? No.**
- Two Worlds sharing page-wide caches is the established contract.
- The established crossfade-safe pattern is **per-draw state**:
  - the plaque's emissive is set in `onBeforeRender` (`world.ts`);
  - `setHerbergi` keeps each room's glow in `room.userData`, read in each part's `onBeforeRender`.
- `thermalMaps` breaks that convention by mutating shared materials once per World-frame.

**Minimal fix (about 10 lines, in `kafli03/world.ts`), making the swap per draw:**
- At construction, chain `onBeforeRender`/`onAfterRender` onto every `herb` mesh whose material has a `map`:
  - **before:** `if (this.thermalOn) { m.userData.mapKeep = m.map; m.map = WHITE; }`
  - **after:** restore it.
- Keep `thermalOn` as this World's flag, and delete the `saved` map.

**Why it's safe:**
- three.js calls `onBeforeRender` before it sets up the program and uniforms for that object. `renderObject` runs `onBeforeRender` and then `renderBufferDirect`/`setProgram`, and `_currentMaterialId` resets on every `render()` call, so the first draw of each material refreshes its `map` uniform.
- `map` stays non-null, so `USE_MAP` doesn't change and nothing recompiles.
- The swap brackets each draw, so the other canvas never sees it.

**Don't clone the materials:**
- `Material.copy` doesn't carry `onBeforeCompile` or `customProgramCacheKey`, so clones would lose the two-tone (toon) shading.
- "No crossfade near row 22" is a fragile rule; prefer the code fix.

**Add a test:** build two Worlds, pose one on row 22 and the other on row 21, and assert that the shared room material's `map` is not `WHITE` outside a draw.

---

## 3. World readiness per scene (scores for the record)

**Two world issues cut across the Ok stills. Fix them first:**

- **V1. Violet shade on grey ground.**
  - Measured smear against the ground beside it:
    - `s_130` west flank: RGB (71, 73, 112) against (101, 101, 108);
    - `s_110` west flank: (88, 87, 114) against (92, 95, 103);
    - `s_30`'s crater-rim ring: (99, 100, 114) against (103, 103, 110).
  - **Cause:** `warmday.shade [0.44,0.44,0.54]` + `lift [0.05,0.05,0.10]` has b/r ≈ 1.23. On the old warm ground that blue neutralised. On neutral grey ground it is the only colour, so every surface in shade turns violet. Under the aerials' low sun (el 16) that means the west flank, the crater's inner rim, the stone's and boulders' shade sides, and the cast shadow at the left of `s_50`.
  - **Fix (a preset edit, opt-in; `warmday` is used only by Kafli 03):** shade ≈ `[0.46, 0.46, 0.50]`, lift ≈ `[0.04, 0.04, 0.06]`. This still passes the pack's floor `[0.40, 0.40, 0.48]`.
  - **Shared note for the plan's Daylight look rules:** on neutral-grey ground, keep the shade's blue bias ≤ about 10 %.
- **V2. Monochrome grey.**
  - The Ok exteriors' saturation is 0.10–0.18, and green is under 2 % of the frame. Only the yellow arrows, the blue lake and the people carry colour.
  - The far land band behind Ok (`FAR #8a8d90` and the highland vertex tint) renders pale, about 0.75–0.8 luma. In rows 3 and 7–9 it reads as a snowfield or haze band right under Langjökull, so the white dome has nothing dark to sit against.
  - **Fix:**
    - **A moss band you can see:** a green-grey lower-flank band from about 1.5 km out, at about 40–60 % weight between the vnoise accents. This is Ok's real look: mossy lower slopes, grey scree crown.
    - **A darker far land:** a mid-value, slightly green-olive highland (luma about 0.45–0.55), so both the cap and Langjökull pop.

    It is still the "2–3 broad tones" rule, just with colour in one of the tones.

| still | row | score | world ready? | 3.2 framing, or what is still missing |
|---|---|---|---|---|
| s_10 | 1 mist | 5.5 | **YES WITH** | 3/4 from below and to the side of the line, so the 16–19° slope and the line climbing into the mist read; the empty top half used for the line fading up the slope |
| s_30 | 3 summit | 5 | **NO** | V1 (the violet ring round the crater rim); V2 (the pale far band under Langjökull; colour on the flanks). Then 3.2: lower, from the crown's edge, crater mid-frame, Langjökull across the top third. |
| s_50 | 4 ceremony | 6 | **YES WITH** | A high 3/4 from outside the ring (so about 100 people read as a ring), the kids and plaque in the middle third, closer so the hands read. V1 removes the navy shadow band at the left. |
| s_70 | 4 press | 6.5 | **YES WITH** | Pull back or lower so the two heads don't crowd the top; the plaque, the hands and the stone's face at the frame's middle |
| s_90 | 7 cap before | 5.5 | **YES WITH** (after V2) | Tilt down to the cap on Ok's dark flanks, with Langjökull out of frame or small. It competes with Okjökull as a second white dome; alternatively add a per-shot `ShotDef` flag to hide it in rows 7–9. |
| s_110 | 8 thaw | 5 | **NO** | V1 (the violet smear on the west flank). Check the short white dashes along the patch's lower edge (y ≈ 540–560): they look like the `iceT` discard stair-stepping on the grid rows. If confirmed, soften it, e.g. with an alpha fade over vIceT 0.15–0.6 instead of a hard discard, or a finer ring step near the margin. Then the same framing as `s_90`. |
| s_130 | 9 patches | 5 | **NO** | V1 (the violet west flank); the faint fine grid near the crater (verify). Then the `s_90` framing. |
| s_150 | 29 edge | 4.5 | **NO** | **The trickle as water:** thin (0.05–0.15 m), low-saturation, mostly transparent (sky reflection and dark wet stones showing through), broken into glinting segments, with no ink outline (put the mesh on `NOINK`, or keep it flush to the ground). Smaller and fewer dark `dirtyIceTex` dots on the ice's top, so it isn't leopard-spotted. V1 for the violet boulder at the left. |
| s_170 | 5 stone | 5.5 | **YES WITH** | The crane-up: the stone's top and the plaque in the lower third, grey rubble beyond, sky ≤ 25 %. V1 will grey the stone's violet facet. |
| s_190 | 6 plaque | 6 | **YES WITH** | Hold on the foot line and frame the whole plaque width (the text runs off the frame's edges now), DOF on the stone. Nit: smaller verdigris blobs on the rim. |
| s_210 | 31 sentence | 6 | **YES WITH** | As `s_190`: a slow slide down to the last sentence, ending on "eitthvað." |
| s_230 | 12 Sóley | 6 | **YES WITH** | Frame the bedside lamp and its warm pool on her face, with the dusk window as a cool rim; tighter on her and the tablet |
| s_250 | 16 Kári | 6.5 | **YES WITH** | The lamp globe as the point's target in frame, less flat ceiling |
| s_270 | 21 cocoon | 6.5 | **YES WITH** | Tighter (head and collar about 55 %), the lamp-side key |
| s_290 | 22 thermal | 6.5 | **YES WITH** | The thermal UI overlay (`fxThermalBar` and a viewfinder) in 3.2. **The section-2 code fix comes first.** |
| s_310 | 28 pile | 6 | **YES WITH** + small cast | Kári's hands in front of the bundle (section 1). Tighter on the pile so Sóley's face is ≥ 15 % of the frame height. |

**Mean ≈ 5.75.** That is 11 YES WITH and 5 NO (`s_30`, `s_110`, `s_130`, `s_150`, and `s_90` conditional on V2).

---

## 4. Verdict

**Task quality: Needs fixes (one Important, small).**
- **The Important:** the thermal map swap mutates page-wide materials (section 2). It breaks rooms during a crossfade and can wipe the room's maps for the rest of a render chunk. Fix it per draw.
- **Everything else is clean:**
  - the hygiene and shared minors are all in;
  - the opt-in poses are proven by regress (11/11 by `cmp`);
  - the finished presets are untouched;
  - the extra moiré fix is sound;
  - the tests are good (the moiré RED came after the fix; the palette test was written after).
- **Nits:** `build.ts:304` (Þórisjökull), `geo.ts` "~18 km" (≈ 19.4 km), and logging the `curious` deviation in the ledger.

**World: one more short world round is recommended (round 2 of 3).** The must-fix list is small and mostly parameters:

1. **The thermal per-draw swap**, with its two-World test (code; section 2).
2. **V1:** `warmday` shade ≈ `[0.46,0.46,0.50]`, lift ≈ `[0.04,0.04,0.06]`. Verify that the violet is gone in `s_30`, `s_50`, `s_110`, `s_130` and `s_150`.
3. **V2:** a visible green-grey moss band on the lower flanks, and a darker, slightly olive far land (luma about 0.45–0.55), so the cap and Langjökull separate.
4. **The row-29 trickle as water**, and fewer, smaller dark dots on the ice top.
5. **Kári's hands** in front of the bundle (`BUNDLE_AT` behind his card plane).
6. **Check two small artefacts** and fix them if confirmed: the `iceT` stair-step dashes at the patch edge (`s_110`), and the fine grid near the crater (`s_130`).
7. **Nits:** the two comments and the ledger note.

**Could these instead be the first steps of 3.2, as with Kafli 02?** Yes:
- They are all small, and none needs a new design.
- But items 2 and 3 change the colour of every Ok still. It is cheaper to verify them once on the sampler sheet than inside 3.2's per-shot look gates.
- So: if 3.2 is still waiting on Kafli 03's voice (gate c2), spend the short world round now. If 3.2 can start, put items 1–6 first in 3.2, before any per-shot look gate.
- Either way, **item 1 must land before any crossfade touching row 22 is rendered.**

Evidence (scratchpad `…/k3rev/`):
- `r2_310hands.png` (Kári's hands hidden by the bundle);
- `r2_50hands.png` (the kids' hands on the plaque);
- `r2_230tablet.png` (the bezel grip and the photo);
- `stats.py` and `haze.py` over the 16 stills.
