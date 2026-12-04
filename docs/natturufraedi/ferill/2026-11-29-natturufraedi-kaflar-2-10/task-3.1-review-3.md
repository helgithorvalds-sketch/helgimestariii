# Task 3.1 re-review 3: fix round 2 / world round 2 (dd6f760..54a849f)

**Verdict:**
- **Task quality: Approved.**
- **World:** 15 of 16 scenes are ready for 3.2. One scene is NO: `s_150`, row 29, because its trickle doesn't flow. The fix is two small items, and they can be 3.2's first steps; no third world round is needed.

**Mean score ≈ 6.0** (round 1: 5.75). The Important thermal defect is fixed per draw and has a real two-World test.

**Method:**
- I judged against `git show 54a849f:…`. The working tree currently equals the commit (`git diff 54a849f` is empty).
- Regress by `cmp`.
- File mtimes checked against the still and regress times.
- The diff, read once.
- All 16 stills at full size, plus crops (the flank, the crater rim, the `s_90` blob, the trickle).
- `stats.py`, plus mean-colour samples at round 2's spots.

---

## 1. Items (the review-2 must-fix list)

| # | Item | Status | Where / evidence |
|---|---|---|---|
| 1 | **Thermal per draw, with a two-World test** | ADDRESSED | `kafli03/world.ts` `thermalPerDraw()` (installed at construction, after the cocoons and the bundle). It chains `onBeforeRender`/`onAfterRender` onto every `herb` mesh with a mapped Lambert material, plus `view`. `update()` only sets `this.thermalOn`. The `saved` map and the per-frame `view.color.set` are gone. **Test:** `tests/kafli03.thermal.test.ts` builds **two real Worlds**, poses one on row 22 and one on row 21 in both orders, simulates draws, and checks the "layer dropped mid-swap" case. It is the right test. The lamp pool is a `MeshBasicMaterial` and is rightly left out (it is light). |
| 1a | **The window-view colour write** | Moved per draw (harmless), but **the stated fault wasn't real** | `view` is created per room (`new THREE.MeshBasicMaterial` in `buildHerbergi`), not through `kmat`. So the old per-frame `color.set` was already per World and crossfade-safe. The move is consistent and costs nothing. One side effect: the thermal view now also swaps the view's map to `WHITE`, so the window is flat violet. That is fine. |
| 2 | **V1** (violet shade) | ADDRESSED, with a mild leftover | `shared/look/lights.ts` `warmday`: shade `[0.46,0.46,0.50]`, lift `[0.04,0.04,0.06]` (b/r 1.09). Locked by `tests/kafli03.look.test.ts`. See below for the samples and the leftover. |
| 3 | **V2** (colour) | ADDRESSED | `build.ts` `groundCol` (a `MOSSG #647856` band at 0.5–0.72 from about 1 km; `MOSS` accents at 0.3; none on the crown) and `farCol` (olive `#5f6650` / `#474c3e`). Tested: the band ≥ 60 % of the ring at 2–4 km, the far land's luma 0.32–0.44 and olive, darker than the scree by > 0.15. **Stills:** the green-grey ring and olive land now separate the white cap and Langjökull (`s_30`, `s_90`, `s_110`, `s_130`). The crown stays grey, per Ruling 22, and reads as scree. |
| 4 | **The trickle** | **PARTLY** | `build.ts` `buildEdge`: `trickle6` is 0.06–0.15 m wide, transparent at 0.75, `depthWrite: false`, on **NOINK**; the wet band is 0.16 m; `paint.ts` `trickleTex` (`trickle3`) draws runs and glints. The ice top's dots are fewer and smaller (`dirtyIce2`), and the face is less saturated (`edgeIce5`). **But:** (a) the runs are drawn as tapered ellipses, so the trickle reads as a **chain of glass beads** (crop checked); (b) **the trickle is static.** Nothing scrolls it. I searched `world.ts`, `cast.ts` and `build.ts` at the commit for any use of the trickle; there is none. So "vatn … rennur burt" ("water … runs away") can't read in motion. See `s_150` in section 3. |
| 5 | **Kári's hands** | ADDRESSED | `cast.ts` `BUNDLE_AT [0.07,0.74,-1.18]`, `BUNDLE_ROT`; reach ±0.42 m; `props.ts` bundle 0.9 × 0.3. A test checks every bundle vertex lies behind his card plane at three frames. **`s_310`:** his hands are on both ends of the bundle. It reads as hugged at the chest rather than carried in front (the report says so), and that is acceptable. |
| 6a | **The `s_110` dashes** | ADDRESSED; **their diagnosis accepted** | `geo.ts` `iceThick`: the `noise` terms are now `vnoise`, and the dome weight is 0.78. The report's cause, real ice islands from the sine lattice, is more plausible than my stair-step guess. The new island test (≥ 1500 m² at k 0.35–0.45) is a good guard, and `s_110` shows a clean margin. **Leftover:** at **k = 1**, a stray ice island remains outside the margin (`s_90`, lower left, ≈ 35 px, crop checked). It comes from the vnoise term being non-zero at r 1.0–1.3 where the dome is 0. **Fix:** run the same island test at k = 1 (and 0.07), and fade the noise term to 0 beyond r ≈ 1.02. |
| 6b | **The `s_130` grid** | ADDRESSED; **their diagnosis accepted** | `geo.ts:49`: the crown's lumps are now `2.4·vnoise(…, 1/40)`. Their isolation renders (`scratchpad/k3/noice_130.jpg` without ice, `nosh_130.jpg` without shadows) support "periodic relief striping the slope tint", not acne. No grid shows in `s_130`. No test, which is acceptable: it is a render property. |
| 7 | **Evening values** | ADDRESSED | `shared/sets/herbergi.ts`: the wall is `#4c5e7c`, and a `lampPool` (an additive plane on NOINK, opacity 0.32 × the lamp's glow, set per draw). Tested in `herbergi.test.ts` (wall luma ≤ 0.38; the pool on the back wall, scales with the glow, absent without a lamp). Row 12's camera moved (`story.ts`). **`s_230`** now reads as evening: a dusky blue wall and the lamp's warm pool beside her. |
| 7a | **The `evening` freeze** | ADDRESSED | `tests/lights.test.ts`: an `EVENING` sha256 over `LIGHTS`/`LOOK`/`GRADES`/`GRADE_STRENGTH.evening`. The preset values are unchanged this round. Kafli 04's hall (`kafli04/story.ts:66`, row 28 `salur`) already uses `evening`, so the freeze protects it too. |
| 8 | **Nits** | ADDRESSED | `buildFar`'s doc comment rewritten (no Þórisjökull); `geo.ts` Langjökull "about 19.4 km"; `plaqueFace3` with smaller verdigris (`s_190`, `s_210`). The `curious` deviation is logged (Ruling 22). |
| 9 | **Kafli 02 `cmp`** | ADDRESSED (I verified it) | I ran `cmp` on the implementer's re-renders `scratchpad/k2chk/s_{10,90,170,250}.jpg` (00:30, after every shared edit) against `out/k2w/`: **all 4 identical**. Kafli 02 uses none of the changed shared values (`warmday`, `herbergi`). |
| 10 | **Row 8 as an aerial, and the air shadow bias** | ADDRESSED; **chapter-local** | `world.ts` `where()` now maps row 8 to `"air"` (aerial fog, clip, ink and clouds), as rows 3, 7 and 9. The bias override `if (w === "air") this.sun.shadow.bias = L.bias * 3` runs after the shared `aimSun`, inside Kafli 03's own World. `aimSun` and `rig.ts` are untouched, so it can't reach a finished chapter. **Nit:** its comment ("or the crown acnes into a fine grid") contradicts the report's own finding that the grid was relief, not acne. Keep the bias if you like, but fix the comment. |

### The V1 samples (the same spots as review 2)

| spot | round 2 | now | ground beside it |
|---|---|---|---|
| `s_130` west flank | (71, 73, 112) | **(66, 68, 90)** | (101, 101, 108) |
| `s_110` west flank | (88, 87, 114) | (79, 77, 88) | (91, 93, 100) |
| `s_30` crater rim, left | (99, 100, 114) | (102, 102, 110) | (104, 104, 110) |
| `s_30` crater rim, right | — | **(73, 75, 98)** | |
| `s_50` cast shadow | navy | (93, 94, 109) | (114, 114, 120) |
| `s_150` boulder | violet | **(45, 45, 73)** | |

**Most of it is gone.** The shade now reads as a cool grey shadow, not violet paint.

**A milder blue-violet stays in the *deepest* shadows:** the right inner crater rim, the `s_130` flank, and the `s_150` boulder.
- **Cause:** the shader now gives near-neutral shade (alb × `[0.46,0.46,0.50]`). What's left comes from **`GRADE_WARMDAY.tintS = [0.016, -0.002]`** (`shared/look/grade.ts`), the pack's deliberate "cool shadows" grade tint. It shows most on the darkest values.
- **Not a blocker.** 3.2's look gate should watch it.
- **The one-line fallback:** `tintS → [0.008, -0.001]` (`warmday` is Kafli 03's alone; keep `tintS.z − tintS.x > 0` for the pack test).

---

## 2. Regressions

**Regress is byte-identical.**
- `cmp` of `out/regress/{GeysirShort,Kafli01}/*.jpg` against `tests/fixtures/regress/*`: **11/11 identical**.
- The outputs were written 00:37:23–00:38:07: after the last shared edit (`herbergi*.ts` 00:19:47, `lights.ts` 00:17:13) and before the 00:39:28 commit, with the tree equal to the commit.

**Shared changes:**

| File | Change | Who it reaches |
|---|---|---|
| `shared/look/lights.ts` | `warmday` shade and lift | Only Kafli 03 uses `warmday`; Kafli 04 has its own `fortid`. |
| `shared/sets/herbergi.ts` | The wall colour | Only Kafli 03 builds the room at this commit (checked with `git grep`). |
| `shared/sets/herbergi.ts` | `lampPool` | Part of the opt-in `lamp`. |
| `shared/sets/herbergi-paint.ts` | `poolTex` | New. |
| `tests/lights.test.ts` | `EVENING` freeze | `FINISHED` is unchanged, so no finished preset changed. |

**Kafli 02:** 4 stills, identical by `cmp` (item 9).

**One small verification gap: still timing.**
- 12 of the 16 stills (`s_10`–`s_70`, `s_150`–`s_310`) were rendered 00:31–00:34:11.
- `kafli03/build.ts` was last edited at 00:34:37.
- The four aerials were re-rendered after that (00:35), so the late edit was probably aerial-facing (`groundCol`/`farCol`).
- The early stills that could see `groundCol` (`s_10`, `s_50`, `s_70`, `s_170`) may differ slightly from the commit. The room and plaque stills can't.
- Low risk: 3.2's first renders come from the committed tree.

---

## 3. Readiness per still, with the named 3.2 framing

This is the list for Task 3.2's implementer. The ≥ 7 bar is applied per shot in 3.2 (Ruling 20).

| still | row | score | ready? | 3.2 framing (and any world step) |
|---|---|---|---|---|
| s_10 | 1 mist | 5.5 | **YES WITH** | **Camera:** about 7 m down-slope of the 4th hiker and 4–5 m to the left of the path (`hikePath`/`left` in `story.ts`), eye height 1.3–1.6 m, looking up the path at `hikePath(s0 − 15)` + 1.5 m, fov 38–42. **Composition:** the line climbs on a diagonal from lower right to upper left and dissolves into the mist; the near hikers 25–35 % of frame height; mist no more than the top 30 %. **DOF:** focus on the 2nd–3rd hiker, cInf 7. Mist light, no clouds. |
| s_30 | 3 summit | 5.5 | **YES WITH** | **Camera:** lower and nearer than the sampler, about 140 m above the crown's south-west edge (around `[-350, okHeight + 140, 380]`), looking north-east at the crater `[190, ·, -250]`, fov 38–42. **Composition:** crater and blue lake mid-frame; the green-grey band and the olive land across the upper middle; Langjökull across the top third; sky ≤ 20 %. **DOF:** aerial focus on the crater rim, cInf ≤ 5, so the near crown isn't mush. Watch the blue on the rim's inner wall (the V1 fallback above). |
| s_50 | 4 ceremony | 6 | **YES WITH** | **Camera:** a high 3/4 from outside the ring on the kids' approach side, 9–11 m from the stone, 4–5 m up, fov 36–40. **Composition:** the ring of about 100 reads as an arc behind the kids; the kids and plaque in the middle third at ≥ 30 % of frame height, their hands on the edges; the stone at one side, not a 30 % blob in the foreground. **DOF:** focus on the plaque. |
| s_70 | 4 press | 6.5 | **YES WITH** | **Camera 40:** pull back about 1 m (n·4.2) and lower it about 0.3 m. **Composition:** both heads clear of the top 10 %; the plaque at frame centre with both hands on its edges and the stone's face around it. **Timing:** the turn and press land on "þrýsta". |
| s_90 | 7 cap before | 6 | **YES WITH** (+ world nit) | **Camera:** 1.5–2 km south-west at 700–900 m up, looking at the cap's centre, fov 40. **Composition:** the cap 45–55 % of frame width, centred; Ok's dark flanks and the green band around it; **Langjökull out of frame or ≤ 15 %** (pan right or lower the horizon), so the two white domes don't compete; arrows on. **World (3.2 first step):** remove the stray ice island beyond the margin at k = 1 (item 6a). |
| s_110 | 8 thaw | 6 | **YES WITH** | The **same camera as row 7** (a match cut), so the cap shrinks in place; arrows fading; "2014" badge in 3.2's overlay. |
| s_130 | 9 patches | 5.5 | **YES WITH** | The row-7/8 camera family, then **closer and lower** (about 600 m up), so the grey patches are ≥ 20 px at phone size and the lake reads; the crown fills the lower half. "EKKI JÖKULL" stamp in 3.2. |
| s_150 | 29 edge | 5 | **NO** (two small world steps) | **World (3.2 first step):** (1) **make it flow:** scroll the trickle's map along v with time, per draw in the trickle mesh's `onBeforeRender` (the texture is page-wide), at about 0.3–0.5 m/s, so the water runs away from the lip; (2) **make it read continuous:** draw the runs in `trickleTex` as long, overlapping, rounded strokes with only occasional short breaks (not tapered ellipses, which read as beads); width 0.08–0.18 m with a faint foam head under the lip. Optional: the V1 fallback for the violet boulder. **Then framing:** low (0.4–0.6 m) and about 1.5 m from the trickle, looking back along it to the lip, which sits in the upper third; the trickle a leading diagonal from a lower corner; the drips in focus; fov 40–45. |
| s_170 | 5 stone | 5.5 | **YES WITH** | **The crane-up:** start low on the plaque's face and rise over the stone's top. **End frame:** the stone's top and plaque in the lower 30 %, the bare grey rubble plain across the middle, the horizon at about 70 % of the height (sky ≤ 25–30 %), fov 45–50. |
| s_190 | 6 plaque | 6 | **YES WITH** | **Framing:** hold on the foot lines with the **whole plaque width** in frame (dolly back about 0.2 m or fov 50); the lit "415 ppm CO₂" in the middle third; DOF on the stone below. **Timing:** the line lights on "fjögur hundruð og fimmtán". |
| s_210 | 31 sentence | 6 | **YES WITH** | Row 30's slow slide down to the last sentence, the whole line width in frame; the words light one by one with the narration, and the shot ends centred on "eitthvað." |
| s_230 | 12 Sóley | 6.5 | **YES WITH** | **Camera:** about 0.3 m right and tighter, fov 38–40. **Composition:** Sóley not cut at the left edge (≥ 10 % margin); the tablet's photo ≥ 12 % of frame width; the lamp and its warm pool in the right third. **Timing:** `curious` cued on "talan". |
| s_250 | 16 Kári | 6.5 | **YES WITH** | **Camera:** lower and a little wider, so the **ceiling lamp's globe is in frame above the finger** (the point's target); Kári ≥ 50 % of frame height; flat ceiling ≤ 35 %. |
| s_270 | 21 cocoon | 6.5 | **YES WITH** | **Framing:** tighter: head and collar about 55 % of the frame; the lamp-side warm key on her cheek; the poster as context at the top. |
| s_290 | 22 thermal | 6.5 | **YES WITH** | The same framing as row 21 (a crossfade from 21 is now safe). Add the thermal UI in 3.2: `fxThermalBar`, viewfinder corners and a °C readout. |
| s_310 | 28 pile | 6 | **YES WITH** | **Camera:** pull back about 0.4 m or widen to fov 50–52. **Composition:** both kids in frame; Sóley's face ≥ 15 % of the height and not cut at the left; Kári in the right third with both bundle ends showing. **Timing:** the extra duvet (`duvets` 3 → 4) and Kári's `laugh` on "of þykka". |

**Mean ≈ 6.0.** That is 15 YES WITH and 1 NO (`s_150`).

---

## 4. Verdict

**Task quality: Approved.**
- **The Important is fixed** (per-draw thermal swap) with a two-World test that exercises both orders and the dropped-layer case.
- **Opt-in holds:** regress 11/11 by `cmp`; Kafli 02 4/4 by `cmp`; `FINISHED` unchanged; `evening` now frozen.
- The tests for V1, V2, the trickle, the islands, the bundle and the room are sound.
- **Nits:**
  - the air shadow-bias comment contradicts the "not acne" finding;
  - the view-colour "fault" didn't exist (the move is harmless);
  - 12 stills predate the last `build.ts` edit by up to 3 minutes.

**World: one NO (`s_150`), plus two small world nits.** I recommend these **open Task 3.2** as its first steps, as Kafli 02's leftovers did (Ruling 17), rather than spending world round 3:

1. **`s_150` trickle flows:** per-draw scrolling of its map along v.
2. **`s_150` trickle continuous:** long overlapping strokes instead of beads, 0.08–0.18 m, a foam head under the lip.
3. **`s_90` stray ice island at k = 1:** fade `iceThick`'s noise term to 0 beyond r ≈ 1.02, and add k = 1 (and 0.07) to the island test.
4. **(Watch, not a must)** the deep-shadow blue from `GRADE_WARMDAY.tintS`. If a 3.2 gate flags it, `tintS → [0.008, -0.001]`.

With items 1–3 done, every scene is ready for 3.2, with the framing above. World round 3 stays in reserve.

Evidence (scratchpad `…/k3rev/`):
- `r3_130flank.png`, `r3_30rim.png` (the residual deep-shadow blue);
- `r3_90blob.png` (the stray island);
- `r3_150trickle.png` (the bead-chain trickle).
