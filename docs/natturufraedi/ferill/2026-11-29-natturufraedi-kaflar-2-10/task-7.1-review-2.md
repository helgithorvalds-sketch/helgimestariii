# Task 7.1 review 2: Kafli 07 world, fix round 1 (5327d75..24069f0, Ruling 26 scope)

**Verdict: READY FOR 7.2.** Every in-scope item is fixed. Both former NOs are now YES WITH. Tally: 7 YES, 17 YES WITH, 0 NO. There are no regressions in readability. Three small new look items (N1–N3) and all the deferred items carry to 7.2.

All checks ran on an export of 24069f0 (`scratchpad/rv71b/`), never on the live tree:
- **Suite:** `vitest` 38 files, 383/383. That includes the per-draw guard on all 24 posed shots. `tsc --noEmit` 0, and `-p tests` 0.
- **RED proof:** the new `tests/kafli07.cards.test.ts`, run on an export of 5327d75, fails all 4 tests for the stated reasons:
  - M2: a raw `flap` drawn under its rounded key (row 5, frame 86);
  - M1: row 3's island flags differ once the slope has been built;
  - I2: x1 = 612.5 > 596;
  - I2 order: `LUNDI` undefined.
- **Provenance:** I re-rendered s_90, s_350, s_430 and s_450 from the export. All four are **byte-identical** to `out/k7w/`.
- **Regress:** not run, as instructed. The implementer's solo run, `out/k7w/r1-regress/regress.log`, reads "all 11 stills byte-identical". `r1-cmp/cmp.log` has 12/12 Kafli 02–06 stills `same`.

## In-scope items

| item | status | evidence |
|---|---|---|
| **I1** row 33, Sóley's hold (s_450) | **Fixed** | `cast.ts` row 33 puts the hands at `[256, chin+101]` and `[354, chin+95]`, below the chin and outside the head's silhouette. The chick is drawn in `over` at the chest. In the zoomed still, both arms run from her shoulders to her hands, either side of the chick, and the chick's face shows. It no longer reads as perched on her head. |
| **I2** row 19, the puffin's bill (s_350) | **Fixed** | `dyr.ts` `drawLundi` is redrawn. Its coverage stays inside `[4,596]×[4,996]` for both directions, all three strokes, and with or without eels; on 5327d75 the test was RED at x1 = 612.5. The eels are drawn first and the bill on top. On the still: a white face disc, the red eye-ring, and the bill's grey base, yellow stripe and red, with the eels hanging below the bill. It reads as a lundi. |
| **s_90 burrow** | **Fixed** (see N1) | The mouth is unlit and chapter-keyed (`k07:burrowIn`, `MeshBasicMaterial #0b0909`). It measures rgb (2, 5, 17), value 0.07 (r0: a brown disc). The bank is raised and a lip arches over the mouth. The long black line under the chick in r0 is gone. |
| **brekka grass ≤ 0.45** | **Fixed** | Five s_90 regions measure hue 79–93, sat 0.36–0.39 (r0: hue 77–79, sat 0.86–0.87), all in Geysir's hue band. In s_430 the shaded slope measures hue 153–176, sat 0.13–0.15. |
| **Stórhöfði** (fjara.ts) | **Fixed** (see N3) | Cliff: hue 273, sat 0.15, value 0.28 (r0: hue 84, sat 0.71, value 0.66, lime). Crown: hue 75, sat 0.18. It reads as dark basalt under a grey-green cap. |
| **M1** late-built set mutating the island | **Fixed** | `brekka.ts` no longer writes `hk.castShadow`. `world.ts` `update()` sets `castShadow = w !== "brekka"` and the colour attribute on every shot, on this World's own mesh. `true` is the pilot's own value: `buildMountains` builds the mesh with Batch's default `cast = true`, `kafli01/build.ts:351,358`. Extra check on the export: two Worlds posed in one page (rows 5 and 3, then 30 and 9) keep separate meshes, geometries and attributes, and each shows its own state. The shared `vcolMat("hk")` is never written. |
| **M2** card keys | **Fixed** | `pysja()` draws with the quantized `k`. Row 33 draws `0.8 + 0.2·fl` under `{ fl }`, and row 19 draws with the quantized `stroke`. Extra check: I widened the test's key/draw comparison from rows 5–8, 19, 33 and 34 to **all 24 rows**, every frame. It passes. |
| **M4** `armDir` | **Fixed** | `eyjar.ts:49,51` use `STREETS_Z/X`, which equal the old literals (`kafli01/geo.ts:23`). The lamp-lit stills s_10–s_190 are pixel-identical to r0, apart from the chick's card-local M2 pixels. |
| **M5** shaft top edges | **Fixed** | `haf.ts` `shaftTex` (key `hafShaft2`) fades in over its top 56 px. Side by side with r0, the diagonal seam across s_270's ceiling is gone, and s_290 and s_310 show no seam. |
| **M6** `gradedGrid` | **Fixed; additive and opt-in** | The `terrain.ts` hunk is 13 added lines and 0 removed lines, appended after `gradedPolarGround`. No existing export's body or signature changes, and the new const has no side effect at module load. Its only callers are Kafli 07's `haf`, `fjara` and `brekka`. **No existing caller's output can change.** Extra check: the `haf` and `fjara` sand geometries (position, colour, uv, normal, index) have identical sha256 digests at 5327d75 and 24069f0. |

**Per-draw safety on new or changed materials.**
- **New materials, neither written per frame:**
  - `k07:burrowIn` is a `MeshBasicMaterial` in a chapter-keyed module cache.
  - `k07:burrowLip` is a `kmat` Lambert material.
- The diff adds no `onBeforeRender` or `onBeforeCompile`, and clones no material. The only `.clone()` is a `BufferAttribute`, in `duskColours`.
- **The Heimaklettur swap:**
  - It writes a geometry attribute (not a uniform) on a per-World geometry. `heightfield` and `mergeGeometries` are fresh for each World.
  - Swapping between two attributes is safe in r170: the binding state compares attribute identity, and `objects.update` uploads the attribute.
- **Texture keys:** `k07:grassNear` and `k07:slopeMacro` kept their keys with new content. They are used only by `brekka`, so nothing else in the page can see the change.
- **The guard:** `expectPerDrawSafe` passes on all 24 shots.

## Readiness rows changed

| still | row | review 1 | now | named 7.2 framing / first step |
|---|---|---|---|---|
| s_350 | 19 | NO | **YES WITH** | Push in, with the puffin ≥ 25 % of frame height, so the bill and the eels read; at sampler size the eels are thin pale strands. Keep it in the upper-middle third, against the bright ceiling. |
| s_450 | 33 | NO | **YES WITH** | Push in so the chick is ≥ 8 % of frame height (it is about 3 % now). Animate the gentle toss up over the sea. Frame Stórhöfði smaller, at one side, with the open sea behind Sóley (it still fills about 40 % of the frame). |
| s_90 | 5 | YES WITH | YES WITH (amended) | Review 1's framing and `dim` ≈ 0.6–0.7 stand; the grass and burrow steps are done. **N1:** tone the lip to the turf. |
| s_430 | 30 | YES WITH | YES WITH (amended) | Review 1's framing stands: tilt up to the dusk sky, add `dim`, both chicks in frame and ≥ 6 % of height. **N2:** the colour seam against the lime island, and continuity with row 5. |
| s_270 / s_290 | 15 / 16 | YES WITH | YES WITH | M5 is done, so drop it from their notes. The rest stands. |

All other stills keep their review-1 verdicts. The only other pixel changes against r0 are card-local, in the chick's flap and blink (M2), in s_50, s_110, s_130, s_150 and s_470. **Regressions: none.**

**Tally:** 7 YES, 17 YES WITH, **0 NO**.

## New minors (look, not blocking; first steps of 7.2)

- **N1. The burrow lip reads as a pale grey pipe, not turf.**
  - It is a flat `LIP #7d9078` Lambert with no map, so the blue shade light shifts it.
  - In s_90 it measures hue 175, sat 0.15, value 0.38, against the grass's hue 88, sat 0.40, value 0.34.
  - In s_430 it is neutral grey at value 0.42, against the slope's value 0.29.
  - **Fix:** give the lip the grass's tone and value. Use the patch's map and vertex colour, or a darker, warmer `LIP`, so the bank reads as one piece of turf.
- **N2. Row 30's shaded slope against the lime pilot island.**
  - The slope is cool slate: hue 147–176, sat 0.13–0.15.
  - The pilot island behind it is still lime: hue 76–84, sat 0.74–0.81 (the town's grass and Helgafell).
  - The same slope at the same dusk also reads olive in row 5 (hue 79–93, sat 0.37) and slate in row 30.
  - **Fix:** re-measure after `dim` and the sky framing. If the ≥ 7 gate flags it, extend the per-shot, per-World colour swap to the island's other grass meshes in row 30, the way Heimaklettur's is done, and never by writing `vcolMat`. Or narrow the gap between rows 5 and 30 with `dim`.
- **N3. Stórhöfði's cliff has a faint violet cast** (hue 273, sat 0.15).
  - The hex is already blue-leaning: `#3f3d43` / `#4d4a4f`. The beach boulders, `#3d3b3e`, are the same.
  - This is the "shade goes violet" lesson. If the gate flags it, take the basalt to neutral or warm charcoal, e.g. `#403f3d` / `#4c4a47`.

## The implementer's concerns

1. **Grass at sat 0.36–0.39, not 0.21–0.34. ACCEPT.** It is under Ruling 26's cap and inside Geysir's hue band. A greyer pair pushes row 30's always-shaded slope further toward cyan, so `dim` in 7.2 is the right next lever.
2. **Heimaklettur swapped per shot; the far pilot island stays lime in s_430. ACCEPT the mechanism.** It is per World and per shot, an attribute and not a uniform, and the two-World check above confirms it. The lime background is carried as N2.
3. **The stylised burrow arch. ACCEPT the shape.** The black mouth now reads as a hole from both lenses. The lip's tone is N1, a small 7.2 step, not a world round.
4. **Thin eels in s_350. ACCEPT.** The bill and face carry the puffin's identity at sampler size, and the 7.2 push-in makes the eels read.

## Carried to 7.2

- **Deferred by Ruling 26:**
  - **M3:** row 9's far car is hidden behind the parked car. Move the lens about 1.5 m north or higher, or move the lane.
  - **All the per-still framing notes** in review 1's readiness table, as amended above for s_90, s_350, s_430 and s_450.
  - **`ShotDef.dim`:** rows 5 and 30 at about 0.6–0.7, and row 13 at about 0.4. Never edit `rokkur`.
- **New in this round:** N1 (the burrow lip's tone), N2 (row 30's colour seam and continuity with row 5), N3 (optional: Stórhöfði's violet cast).
- **Review 1's cross-cutting notes still stand:**
  - lime night verges (s_170, s_190);
  - the lens inside a lamp pool (s_150);
  - Eldfell lit by the sodium key (s_170);
  - the frozen `evening` lavender framed out in row 13.
