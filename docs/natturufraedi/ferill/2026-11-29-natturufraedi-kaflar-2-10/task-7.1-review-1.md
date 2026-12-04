# Task 7.1 review 1: Kafli 07 world (43ef3bb..aa73959)

All checks below ran on an export of aa73959 (`git archive`, at `scratchpad/rv71/`), never on the shared checkout.

### Spec Compliance

- ✅ **`stofa` moved to `shared/sets/stofa.ts` as a pure move** (a7555f9). The textures, `buildStofa` and the room layout moved verbatim. The only change is that the caller now places the group: `kafli01/world.ts:109` does `buildStofa(); position.set(...STOFA); R.add(...)`, at the same point in the root's child order as before. The layout went to `stofa-geo.ts`, the window view to `stofa-paint.ts` (Kafli 1 re-exports it), and the hug spot from `kafli01/stofa.ts` to `STOFA_SPOTS.hug`. Kafli 1's spots come out as the same numbers (tested). The options `view: "nott"` and `box` are opt-in: the test shows the box adds only itself and the night view changes only the window's map.
- ✅ **Heimaey today is importable through `kaflar/kafli01/heimaey.ts`** (06d0c9a). The file holds re-exports, identity-tested, plus `buildHeimaeyToday()`. Kafli 1 never calls it.
- ✅ **The sea effects moved to `shared/look/fx-world.ts`** (dfc5a20): `fxGlints`, `fxWhitecap` and `fxWake` are re-exported from `kafli01/fx.ts`, and `seaPath` takes `(out, cam, …)`. `seaPath` was local to `kafli01/cast.ts`, so it had only two callers, and both are updated (`cast.ts:149` and `:257`). The trailing `y = 0.06` is opt-in, and the pilot never passes it.
- ⚠️ **"Steam" moved only in part.** The steam drawings had already moved in Kafli 4. The functions that push steam cards (`steamCol`, `plume`) stay in `kafli01/cast.ts`. Kafli 7 uses no steam, so the move-on-reuse rule doesn't call for the move, and Ruling 25 already gives `plume`/`inkPx` to 6.1's fix round. I accept this; see M7.
- ✅ **Extra move: the car → `shared/kit/car.ts`** (778d25f). It is required, because Kafli 7 reuses the car (the parked car and the far car), and it is pure:
  - `ctex` seeds its rng from `key.length*131 + key.charCodeAt(0)` (`paint.ts:15`), so `kit:fabric` and `k02:fabric` draw the same weave.
  - The renamed material keys (`kit:carTyre`, `kit:carHub`, `kit:carLamp`, `kit:carTail`, `kit:carBody<col>`) are colour-only. They collide with nothing: Kafli 04 and 06 use their own `k04:`/`k06:` `tyre`/`hub` keys.
  - Kafli 02 calls it through the re-export (`kafli02/world.ts:73`).
- ✅ **Extra move: `STREETS_X/Z` → `kafli01/geo.ts`** (d125dad). This is justified, because `kafli07/geo.ts` has to stay free of three.js. The arrays are the same, and `build.ts` re-exports them.
- ✅ **New set `haf`.** It has the sunlit surface, phytoplankton (a Points cloud plus close cells), copepods, a sandeel school, a diving puffin and a sand bottom. It uses the new opt-in `underwater` preset with `caustics` (`lights.ts`, `grade.ts`, `shared/look/caustics.ts`), with tests. Keeping it in the chapter matches the move-on-reuse precedent (Kafli 6's `hellisheidi`).
- ✅ **Recipe W.**
  - `Kafli07.tsx` is a `ChapterFilm` wrapper, and the World lights through `applyLook`, passing its scene.
  - The chapter is registered in `Root.tsx` and `registry.ts`.
  - The sampler has 24 contiguous 20-frame shots, one per 3D Skotlisti row.
  - `tests/kafli07.world.test.ts` has the three required checks: contiguity, every 3D scene `is3D` (with the Skotlisti parsed from `handrit/kafli-07.md`), and deterministic seeded builders.
  - There is no `build.ts`; the sets are split by place (`eyjar`, `brekka`, `fjara`, `haf`). That is fine.
- ✅ **Cast.**
  - Sóley's `whistle` (row 13), Kári's `pained` (row 22), Amma `gomul`, and the pysja card are all there.
  - `nervous` appears only as an example in the Skotlisti header (`handrit/kafli-07.md:87`). No row asks for it.
- ❌ **Two Skotlisti actions don't read, because of cast drawing defects: row 33 and row 19.** See I1 and I2.
- ✅ **Freezes.**
  - The `FINISHED` and `EVENING` constants are unchanged (`tests/lights.test.ts` only gains lines). `lights`, `shared-moves-k7` and `daylight` pass on the export: 38/38.
  - `geysir-short/` and `src/kaflar/geysir` have 0 diff lines.
  - Adding `rokkur` to `DAYLIGHT` has no runtime effect: the list is read only by tests.
- ✅ **Byte identity, verified on the export.**
  - `tools/regress.sh`: **11/11 byte-identical** (GeysirShort ×3, Kafli01 ×8).
  - Extra Kafli01 stills 279, 451 (hofn wakes, `seaPath`), 815 (stofa) and 2197 (homecoming wake) `cmp` **identical** to `out/k7base/k1/`. Those baselines are timestamped 10:55, before a7555f9 (11:06).
- ✅ **Per-draw guard.**
  - `kafli07.world.test.ts:205` runs `expectPerDrawSafe(W.root, …)` on the posed World in **all 24 shots**, and it passes on the export.
  - A probe I ran on the export finds 5 hooked Lambert meshes in every shot (7 from row 15 on). Each is the only user of its material.
  - `k07:hafSandC` and `k07:hafStoneC` each have exactly one user, and it is hooked: the sand, and the stones' single batched mesh.
  - **The known blind spots are not live:**
    - no hooked Points, Lines or Sprites (the algae and the stars are unhooked, on their own materials);
    - no `material.onBeforeRender` (caustics use `onBeforeCompile` and a cache key);
    - no group of hooked users writing different values.
  - **Nothing writes a page-wide cached material outside a draw.** Each of these is set per frame on a material `new`'d by this World, never a `kmat`:
    - the windows (`win`, a fresh `twoTone(new MeshLambertMaterial(...))`, not a `.clone()`);
    - the lamp heads, the pools and the beacons;
    - the sea (`buildSea`);
    - the surface, the shafts and the algae `PointsMaterial`.
  - `kit:glassLit` loses all its users in this World, so the page-wide `setWindowGlow` is never needed.
- ⚠️ **Cannot verify from the diff (not re-rendered by me):** the implementer's Kafli 02–06 `cmp` (35 stills). Another session was rendering, so I didn't render Kafli 02's car shots. The seeding arithmetic above backs the claim for the car.

### Strengths

- **Moves.** All five moves are each in their own commit, each is truly a move (no pilot code copied), and each is proven with regress plus extra Kafli01 stills.
  - The `ctex` seeding trick for `kit:fabric` is correct.
  - `heimaey.ts` is a clean, identity-tested API, and it means Kafli 07's island is the pilot's own island, not a copy.
- **Per-draw discipline is exemplary.**
  - Every per-frame write is on this World's own materials, and it swaps the town's lit windows onto its own `twoTone` material instead of touching `kit:glassLit`.
  - The caustic materials are hooked on every user and guarded in all 24 shots.
  - It follows the lessons of Kafli 03–05 to the letter.
- **`caustics.ts` is a well-made opt-in effect.** It has its own program cache key, chains `onBeforeCompile`, sets the time per draw, and leaves other materials untouched.
- **The underwater set is the best new set in the series so far.** It is simplified by depth and colour: a deep-blue gradient, a dappled teal ceiling, slanting shafts, and a caustic net that reads clearly on the sand (s_330–s_390). The copepods, sandeels, dead fish and decomposer glow all read at phone size.
- **The night town reads:**
  - the reflective vests pop;
  - the lamp heads, halos and wet sheen give the street its light;
  - the aerial at dusk (s_50), with the lights coming on, the beacons and the streaks on the water, is near-final.
- **The puffling reads as a downy chick in every shot:** a grey ball, big dark eyes with glints, a small dark bill.
- **The tests check the real world contract:**
  - the street between houses and the lamps on street edges;
  - the chick landing under a lamp and the car with the chick under it;
  - the burrows on Heimaklettur and Höfðavík on the south coast;
  - the sea's layers, the faces and the state.
- **Builders are seeded and deterministic.** The `brekka` patch reads Heimaklettur's own facets through `surfaceOf` instead of copying them.

### Issues

#### Critical
None.

#### Important

**I1. Row 33 (s_450): Sóley's arms vanish and the puffling reads as perched on her head, not held up in both hands.**
- **Where:** `kafli07/cast.ts:251` puts the `reach` targets at `[250, crown−40]` and `[356, crown−46]`, which is inside the head's silhouette (x ≈ 300 ± head half-width).
- **Why:**
  - `bodyFront` draws `front` arms at `toon.ts:840`, before the head (`:927`), so both raised arms are hidden behind the head.
  - Only the two small hand dots from `over` show beside the chick.
  - The Skotlisti's core action, *"hún heldur á pysjunni með báðum höndum … og kastar henni varlega upp á við"* (she holds the puffling in both hands … and throws it gently upward), does not read. No framing can fix it.
- **Fix (a few lines in `cast.ts`):**
  - either put the hands outside the head, e.g. `[≈196, crown−10]` and `[≈404, crown−10]`, with the chick between them over the crown, so the arms show beside the head;
  - or hold the chick at face height in front of her, as row 10's `soleyPick` does (`cast.ts:133`, which reads well in s_190), and let 7.2 animate the toss.

**I2. Row 19 (s_350): the adult puffin has no visible bill and reads as a penguin with a comb.**
- **Where:** `kafli07/dyr.ts:99–118` (`drawLundi`).
- **Why:**
  - The head is at x 470 and the bill runs from `bx = 530` to 608, past the 600-wide card's edge, so its tip is clipped.
  - The four sandeels are drawn over the bill at x ≈ 546–585 (`:109`), heads up and tails down. They make a grey grille exactly where the red-yellow bill should be.
  - With the shark-fin wings, the bird reads as a penguin rather than a lundi. The bill is the puffin's identity in an Icelandic children's film.
  - Tighter framing, which the report suggests, only enlarges the grille.
- **Fix:**
  - shift or scale the drawing so the bill fits inside the card;
  - draw the eels first, hanging down from the lower mandible with their heads and tails drooping on both sides of the bill, and put the bill on top;
  - keep the grey base, red and yellow stripe visible.

#### Minor

**M1. Render-order dependence when a set is built late.**
- **Where:** `brekka.ts:81` sets `hk.castShadow = false` on the **eyjar** island's mountain mesh. That happens when `brekka` is first built, lazily, in `world.ts` `set()`.
- **Why:** Whether Heimaklettur casts shadows in later `gata`/`loft`/`sjor` shots now depends on whether a `brekka` shot rendered earlier in the same page. This also covers anything batched into that same mesh.
  - `renderStill` gives each still a fresh page, but a film chunk keeps one World. So a review still and the film frame can differ.
  - The visible effect today is small: the loft shot's R = 900 shadow box is where it could show.
- **Fix:** set it once in `buildEyjar`, or per shot in `update()`.

**M2. Card keys don't name what the drawing uses.**
- **Where:**
  - `cast.ts:63` keys `flap: q(flap, 8)` and `blink: q(blink, 4)` but draws `drawPysja(pp, { ...o, light })` with the raw values;
  - row 33's `over` draws `0.8 + 0.2·sin(14t)` under the key `fl: q(sin(14t), 4)` (`:251`).
- **Why:** The cached canvas is whichever frame first hit the bin, so pixels depend on render history, the same class as M1. The pilot's rule is that "the card key names everything the drawing depends on".
- **Fix:** draw with the quantized values.

**M3. Row 9's far car never appears.**
- **Where:** the lane `GATA.farCar` (z 98.2, x 150 → 128, `geo.ts:58`).
- **Why:**
  - From the row-9 lens, that lane sits exactly behind the parked green car (x 92, z 102.55): both are ≈ 5.5° left of the axis.
  - The red car, its headlight glows and its beams are all hidden by depth in s_170 (I checked by zooming in).
  - Report §2 ("a red car comes slowly down the street far off, with headlight glows and beams") describes something that isn't in the still. The self-check's "beams want more strength" misdiagnoses it.
- **Fix:** in 7.2, move the lens about 1.5 m north (z ≈ 104.6) or higher, or move the lane.

**M4. `eyjar.ts:48–51` `armDir` hard-codes `[0, 50, 100, 150]` and `[-160, -80, 0, 80, 160]`.** These are the `STREETS_Z/X` that d125dad moved precisely so they could be shared, and the file already imports them (`:21`). Use them.

**M5. The light shafts draw hard straight lines.**
- **Where:** `haf.ts:40–44` `shaftTex` is brightest at its top row (`v = 1` at y = 0).
- **Why:** Each additive shaft plane's top edge draws a hard straight bright line across the ceiling: visible as straight seams in s_270 and s_290.
- **Fix:** fade in the first ~10 % of the texture.

**M6. The graded-grid geometry code is written three times.**
- **Where:** `brekka.ts`, `fjara.ts` and `haf.ts` each turn pos/col/uv/idx lists into a `BufferGeometry`.
- **Why:** The code is chapter-local, so this is not a copy of pilot code, but it is a natural kit helper.
- **Fix:** a `gradedGrid(xs, zs, y, col, uvScale)` in `kit/terrain.ts`, which later chapters' beaches and floors would also want.

**M7. Kafli 01's steam card functions (`steamCol`, `plume`) still live in `kafli01/cast.ts`.** I accept this under Ruling 25. Note it for 6.1's fix round, which is moving `plume` and `inkPx` now.

**M8. Report accuracy.** Row 1's neighbour girl (`stelpa`) and her box are hidden behind Amma in s_10, and the row-9 far car is not visible (M3). Neither is a world defect beyond what is listed.

### World readiness

| still | row | readiness | named 7.2 framing / small step (or required fix) |
|---|---|---|---|
| s_10 | 1 | YES WITH | The night street, vests and torches read. Lower and nearer the lens so the kids are ≥ 30 % of frame height. Sóley is cut at the right edge; frame her whole. Shift `stelpa` about 0.6 m so she isn't hidden behind Amma. Dark foreground street ≤ 25 %. |
| s_30 | 2 | YES WITH | The car does not read as a car: the lens is 2.35 m away at fov 38, so the 9:16 frame is ~0.9 m wide and all of it is navy door, with no wheel or window. **Framing:** either a wide → close pair (the torch finds the car, then the chick), or the lens about 0.25 m high at ~3 m, fov ~55, with the rear tyre in frame. **Optional geo:** `GATA.pysja` about 0.4 m inboard of the rear wheel (x ≈ 91.0). Let the torch beam rake the sill so the green body shows. |
| s_50 | 3 | YES | The aerial at dusk is near-final. Optional: push in (fov 26). The wake reads as separate chevrons; if it is the hero, give it a longer overlapped trail. |
| s_70 | 4 | YES WITH | Amma is cut at the left edge, the kids are small (~18 % of height), and the empty upper wall takes ~30 % of the frame. Use two shots (Amma knitting, close; the kids at the window with the night view), or a lower lens about 0.3 m left. The night window view reads well. |
| s_90 | 5 | YES WITH + small world steps | **The burrow reads as a brown disc lying on the grass, not a hole:** the dark `#1d1714` is lifted to brown by rokkur's shade lift 0.44. Make the mouth's inside unlit, near-black and chapter-keyed, with a visible bank over it. **The grass is too saturated:** slope pixels measure sat 0.85–0.90, e.g. (73, 102, 10), against Geysir's 0.21–0.34. 6.1's heath at 0.44–0.50 already "read as a lawn" (Ruling 25 O4). Bring the `brekka` tones to ≤ 0.45. **Dusk:** "Í myrkrinu / í rökkri" (in the dark / at dusk) needs `ShotDef.dim` ≈ 0.6–0.7 on rows 5 and 30; `dim` already exists in `world.ts`. Keep the dusk sky in the top third and put the chick in the lower-middle third. Never edit `rokkur` itself. |
| s_110 | 6 | YES | The chick flying ahead and the moon's glitter path read. 7.2 sets the flap timing. |
| s_130 | 7 | YES WITH | The chick is half off the right edge; frame it whole in a lower corner. fov 24–28 on the town so its lights fill a third of the frame. The red beacon's halo reads pinkish at this blur: use a smaller or oranger halo. |
| s_150 | 8 | YES WITH | The lens is inside the 11 m lamp pool, so the whole street reads as flat ochre sand. Pull the lens back or up so the pool's edge and the dark wet street frame the chick, or set the pool's opacity to ~0.6 for this shot. Time the touchdown, then the daze ring. |
| s_170 | 9 | YES WITH | **The far car is hidden behind the parked car (M3):** move the lens ~1.5 m north or higher, or move the lane. The cat is big and cut by the frame edge: move it to the right third, whole. Its silhouette reads a little owl-like; a tail curl and the ear shape help. Eldfell behind is lit terracotta under the island-wide sodium key; frame it out or let the fog take it. |
| s_190 | 10 | YES WITH | Reads well: the lift over the open box with air holes, and Amma's beam. Amma and Kári are just out of frame: widen to fov ~56, or add a second shot. |
| s_210 | 12 | YES | The album's single-puffling page reads. |
| s_230 | 13 | YES WITH | The box sits hidden behind her shoulder, and the corner isn't dark. Set `dim` ≈ 0.4 and put the lens on her right, so the box with its air holes is beside her and the lavender wall is out of frame. The frozen `evening` lavender (concern 8) is acceptable; Kafli 3's approved rooms ran violet 0.21–0.43. |
| s_250 | 22 | YES | The pinched nose reads. |
| s_270 | 15 | YES WITH | Bring the algae cells nearer the lens and make them bigger. The shafts' hard top edges draw lines across the ceiling (M5). Keep the dapple tile ≤ 35 % of the frame. |
| s_290 | 16 | YES WITH | As s_270. Time the glow and the multiplying to "fjölga sér" (they multiply). |
| s_310 | 17 | YES WITH | Put two or three copepods among the green cells in the middle third, nibbling. |
| s_330 | 18 | YES | The sandeel school, the sand and the caustics read. |
| s_350 | 19 | **NO** | **I2:** no bill (clipped at the card edge and covered by the eels' grille). Fix the drawing first, then frame tighter. |
| s_370 | 21 | YES | The fish with crosses for eyes, sinking, reads. |
| s_390 | 23 | YES | The decomposer glow around the fish reads. |
| s_410 | 24 | YES WITH | The fish is invisible at 0.4 opacity in the sampler. Time the dissolve, enlarge the glitter column toward the surface, and put the bloom in the top third. |
| s_430 | 30 | YES WITH | The sky is out of frame, so it reads as afternoon. Tilt up so the dusk sky takes the top 15–20 %, and add `dim`. The chicks should be ≥ 6 % of frame height, with both in frame (one is out now). The burrows read as holes here. |
| s_450 | 33 | **NO** | **I1:** the arms are hidden behind the head, so the chick reads as perched on her head. Fix the staging first. **Then framing:** Stórhöfði is a lime wedge (sat 0.78) filling ~40 % of the frame. Frame it smaller at one side, with the open sea behind Sóley. Small step: darker basalt cliffs and a less saturated crown in `fjara.ts`. |
| s_470 | 34 | YES WITH | Kári and Sóley are cut at the frame edges. End on the chick against the sea, the kids whole in the lower third. |

**Tally:** 7 YES, 15 YES WITH, **2 NO** (s_350 and s_450). **Mean score estimate ≈ 5.6/10** on the sampler stills, in line with Kafli 02–06 at this stage (5.7–5.9).

**Cross-cutting notes**

- **The night street on a phone screen.**
  - Legible where the lens is outside a lamp pool (s_10, s_190): the vests and torches carry it, and the lamps' halos and sheen read.
  - Two failure modes to frame around in 7.2:
    - the lens inside a pool (s_150, a flat ochre floor);
    - the uniform sodium key lighting distant slopes like day (s_170's Eldfell).
- **Saturated lime grass on the night verges** (s_170, s_190): it measures hue 57–58, sat 0.65–0.67. Under the warm key it reads olive-yellow, which is plausible as sodium light; the pilot's own night (202) is at hue 184, sat 0.37.
  - Not a blocker.
  - If the ≥ 7 gate marks it down, give this World its own darker ground material at night. Swap it in the way the windows were swapped, never by writing the pilot's `vcol` material.
- **Concern 4 (`rokkur`).** The dusk lives only in the sky and the grade. On the slope it reads as afternoon (s_90), or isn't seen at all (s_430, sky out of frame).
  - The world already has the remedy: per-shot `ShotDef.dim` plus the sky in frame.
  - Pair it with the brekka grass desaturation; the 0.86 saturation is the bigger problem.
  - Don't touch the shared preset.
- **Concern 5 (Höfðavík and Stórhöfði placement).** The stylisation is acceptable for this film: a black-sand cove on the south coast with a headland across the bay. The problem is Stórhöfði's look (lime, oversized), not where it is.
- **Concern 8 (frozen `evening` lavender).** Acceptable. Frame it out in row 13. An opt-in room preset (like `salur`) is the remedy only if the 7.2 gate flags it.
- **The underwater set** reads strongly and is simplified as briefed.
- **The puffling** reads as a puffling chick everywhere; it is slightly owlish at sampler size, which is fine.

### Assessment

**Task quality:** Needs fixes.

**World:** World round needed, with two must-fix items, each a few lines in `cast.ts` or `dyr.ts`:
1. **s_450 (I1):** Sóley's raised arms are hidden behind the head. Fix the staging so the "both hands" hold reads.
2. **s_350 (I2):** the puffin's bill is clipped and covered by the eels. Redraw it as above.

Recommended to fold into the same round while it is open:
- s_90: the burrow mouth unlit near-black with a bank; the brekka grass desaturated to ≤ 0.45;
- s_450: Stórhöfði's darker cliffs and less saturated crown;
- M1 (late-built set mutating the eyjar island), M2 (card keys), M4 (`armDir` hard-coded streets) and M5 (shaft top edges).

As Rulings 17 and 23 did, the controller may instead open 7.2 with these as its first steps.

**Reasoning:** The engineering is clean: five pure moves proven byte-identical (regress 11/11 and 4 extra Kafli01 `cmp` on the export), per-draw safety guarded in all 24 shots with no live blind spot, and the freezes intact. But two Skotlisti subjects fail on cast drawing defects that no 7.2 framing can fix: Sóley's "both hands" hold in row 33, and the puffin's bill in row 19.
