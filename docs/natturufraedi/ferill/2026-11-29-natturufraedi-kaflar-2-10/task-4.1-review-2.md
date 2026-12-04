# Task 4.1 review 2: fix round 1 / world round 1 (54a849f..34ffe90)

**Verdict: Task quality Approved. World: READY FOR 4.2.** All 22 stills are YES WITH named 4.2 framing; none is NO. The mean is **≈ 5.8**, up from about 5.15. Four small items can open Task 4.2, as Rulings 17 and 23 allowed. One is a must (O1, a sign flip in Kári's sniff); the others are optional.

Every item from review 1 is addressed, and the hard ones are proven, not just claimed:
- **I1:** my own order and two-World tests fail on dd6f760 and pass on 34ffe90, and so do the implementer's.
- **I4:** the shared ground is byte-identical to all three old copies, so every Kafli 03 still is unchanged, not only the 4 compared with `cmp`.
- **Þvottalaugar:** the stream ribbon really was wound face-down; all 200 triangles. Review 1's diagnosis (the water 0.23 m below the bank) was secondary; the implementer found the real cause.

## Method

- **The diff.** I read it per file with `git diff 54a849f 34ffe90` (the same content as the package), in two passes:
  - shared: `terrain`, `houses`, `cards`, `lights`, `grade`, `eldhus*`, `kafli03/build.ts`;
  - Kafli 04: `world`, `reykjavik`, `cast`, `fx`, `geo`, `laugar`, `brekka`, `virkjun`, `skoli`, `bad`, `paint`, `story`, and the tests.

  I checked commit 34ffe90 on its own.
- **Tests on an export of 34ffe90** (`…/scratchpad/r42/`):
  - `vitest run`: **26 files, 242/242 pass**;
  - `tsc --noEmit` and `tsc --noEmit -p tests`: both clean;
  - `still_check` on `out/k4w/s_*.jpg`: exit 0.
- **Scratch probes,** run on the dd6f760 export (`r41/`) and/or the 34ffe90 export, then deleted:
  1. the I1 order and two-World behaviour, on both commits;
  2. the stream winding on dd6f760;
  3. `gradedPolarGround` against the old inline code (Kafli 03's Ok, Kafli 04's land and hill), compared byte for byte.
- **`cmp` checks:**
  - regress, 11 stills;
  - the Kafli 02 stills before and after (`k23cmp2/base` against `out/k2w`);
  - Kafli 03's four stills (`k23cmp2`);
  - the kitchen stills s_410 and s_430 against the implementer's base renders (`kcmp/b_*`).
- **The stills.** I viewed all 22 at full size, plus `before-after-v1.jpg` and the sheet. I ran `stats.py` and `haze.py`; my numbers match the report's exactly. I sampled region colours.

---

## 1. Items from review 1

### Important

| Item | Status | Where / evidence |
|---|---|---|
| **I1** warm windows: build order and the crossfade write | **ADDRESSED** | See below the table. |
| **I2** `eldhus` marks for chapter 9 | **ADDRESSED** | See below the table. |
| **I3** row 9 drawn backwards | **ADDRESSED** | `geo.ts:155` now runs Öskjuhlíð → Reykir. The test checks both ends (`kafli04.world.test.ts:134-135`). s_190 shows the line leaving the town's glow toward Reykir's steam. `cast.ts kort` keeps the steam at Reykir by name. |
| **I4** copied polar ground | **ADDRESSED** | See below the table. |

**I1.**
- **The fix:**
  - The material is made only by the `warmGlassMat()` factory, inside `buildTown` (`reykjavik.ts:69,74`).
  - The glow is set per draw: `onBeforeRender` reads `town.userData.warm`, and `onAfterRender` resets it to 1 (`reykjavik.ts:111-117`).
  - `world.ts:145` only calls `setTown`. The empty `mat("warmGlass", () => ({}))` lookup is gone.
- **The implementer's tests** (`kafli04.look.test.ts:24-45`) **fail on dd6f760**, but only on the missing mesh name (a TypeError).
- **So I wrote behaviour-based probes** that find the warm glass by its material, and ran them on both commits:

  | probe | dd6f760 | 34ffe90 |
  |---|---|---|
  | order (bathroom first, then the town) | ❌ "it glows: expected +0 not to be +0" | ✅ pass |
  | two Worlds on rows 7 and 8 | ❌ "untouched outside a draw: expected 2.6 to be 1.2" | ✅ pass |

**I2.**
- `marks: boolean | Mark[]`, with `Mark = {h, label, who?}` (`eldhus.ts:19,57`).
- `DEFAULT_MARKS` (Kári's list) and `MARKS_AT` (the jamb's frame).
- `marksTex` is keyed by a hash of the list, with a pencil and a column per person: Kári grey on the left, Sóley red on the right, others blue (`eldhus-paint.ts:77-91`).
- Tests: `true` equals the default list; chapter 9's list changes only the texture (`eldhus.test.ts:83-97`).
- **Bonus, M8:** `chairs: 2 | 4` and `seats(n)`. The extra chairs are their own part, tested to leave the rest untouched.
- **Nit left for 9.1:** `DOOR.h` is 2.05 m, but chapter 9's row 6 gag has pabbi ducking under the frame.

**I4.**
- `gradedPolarGround` is in `shared/kit/terrain.ts:46-69`, used by `reykjavik.ts:39`, `brekka.ts:38` and **Kafli 03's `buildOk`** (`kafli03/build.ts:49`).
- **The byte proof:** my probe compares the position, uv, normal and colour arrays and the index of `buildOk`'s actual ground, the 1930 land and the hill against the old inline code. **All identical.**
- Nothing else in `kafli03/` changed in this range, so every Kafli 03 still is unchanged by construction.
- The implementer's four Kafli 03 stills (10, 30, 50, 130) are also identical by `cmp`.

### The NO must-fixes and the cross-cutting fixes

| Item | Status | Where / effect |
|---|---|---|
| **W-L:** Þvottalaugar's water | **ADDRESSED** | See below the table. |
| **T1:** the 1930 town far off | **ADDRESSED** | `HouseCache.addLod` draws about 100-vertex houses (`houses.ts:198-214`), tested at < 200 vertices with the far town over 10× lighter. `buildTown({lod})`: the aerials are all LOD; the street set `townStreet` keeps detail within 420 m. `ROOFS_1930` luma is 0.4–0.6 (tested). `FAR_INK` kort {800, 1600}, loft {900, 1700}. s_130 now reads as a model town: warm orange-roofed knot, grey-roofed cold houses, the school and Esja. s_90 is no longer black beetles; tiny pale houses sit on the street grid. |
| **T2:** smoke and dimming | **ADDRESSED** | Upright `fxSmokeCol` columns from the cold chimneys (`cast.ts:180-182`). Flat smog sheets. `smokeLook` (`world.ts:60-68`) takes the sky, fog and clouds toward `#5a5048`, quantised to quarters; clouds are hidden at smoke ≥ 0.5 (`world.ts:167`). s_170 reads well: dark billowing plumes in a smog sky with no cream clouds. s_150: the plumes rise and the day dims. The pall *over* the town is still faint (see readiness s_150 and O2). |
| **H1:** hot metal | **ADDRESSED** | The calliper is `#4a4e56` with thicker arms and red-brown pads; the fork is teal and the mudguards dark (`brekka.ts:142,153,157`). The `rimGlow` arc is set per draw by its own bike's heat, with a two-bike test (`brekka.ts:163-168,176-178`). A spoke blur disc shows while rolling, and speed lines are added (`cast.ts:223-226`). The radiator is `ironHot` (`skoli.ts:76`). s_270 reads as a hot brake on the move. The radiator is warm now, but straight-on it still reads as a (peach) fence. That is framing (s_110). |
| **V1:** `clearday`, `fortid` | **ADDRESSED** | `clearday` shade [0.46, 0.46, 0.505], lift [0.04, 0.04, 0.06]; `fortid` shade [0.46, 0.45, 0.49], lift [0.04, 0.04, 0.06] (`lights.ts:115,159`). New test: every `DAYLIGHT` preset has shade b/r ≤ 1.1 and lift b−r ≤ 0.025 (`lights.test.ts:73-79`). The s_310 canyon is no longer navy: the lip is (95, 82, 70), against (59, 62, 92) before. |
| **New `salur` light** (s_370) | **ADDRESSED, opt-in** | Its own preset, look and grade (`lights.ts:146-156,270-277`, `grade.ts GRADE_SALUR`). Not in `DAYLIGHT`; tested (`lights.test.ts:80-87`). `evening` is untouched (EVENING fingerprint passes). Hall walls now (159, 128, 56) and (103, 88, 70) against violet (65, 59, 101) before; lamp pools on the walls (`cast.ts:251`). |
| **s_310:** lake, glacier, dam, scale | **ADDRESSED, with one remainder** | `lonCol` shore band. Lake `#4d86ad` with an 80 m ripple tile. Brúarjökull raised and moved nearer (in view, top right). Truck and road line on the crest (`virkjun.ts:22,42-47,63-66,77-84`). The lake still renders a bright (52, 154, 200); the ripple tile doesn't show at 1.5 km. Optional O3. |
| **M6** church shadows | **ADDRESSED** | `virkjun.ts:140`; s_350 is clean. |
| **M7** sky under the slice | **ADDRESSED** | `CUT.bottom −900` (`virkjun.ts:94`); s_330 and s_350 are clean. |

**W-L in detail.**
- **The real cause is verified.** On dd6f760, all 200 stream triangles had downward normals with `FrontSide`, so the stream was culled from above at any height.
- **The new ribbon** has 4 vertices across, is wound face-up, and uses a central difference (`laugar.ts:40-48`). The winding test is `kafli04.look.test.ts:150-160`.
- **The water** sits at the banks (`streamWaterY`, `geo.ts:81`) and the pool at its ring (`POOL_WATER_Y`).
- **The meadow and its ink:** the carve is flattened near the stream (`geo.ts:72-73`), and `FAR_INK` laugar is {6, 30}.
- **Colours:** `#5cc0dc` with a `#e6f6f8` rim; it renders (142, 198, 181) under the sepia. The conduits are `#a8a398`.
- **In the stills:** s_70 shows a turquoise stream curving behind the woman with steam columns rising from it, and reads as hot water. The pool is not in frame in either still.

### Minors and tweaks

| Item | Status | Where |
|---|---|---|
| M1 the `cable` key | ADDRESSED | `bikeCable` / `hallCable` |
| M2 the stale grade comment | ADDRESSED | `grade.ts:233` |
| M3 the report's figures | ADDRESSED | the report's "M3, corrected figures" |
| M4 the worker's arm across his face | ADDRESSED | reach removed (`cast.ts:129-133`) |
| M5 `fromCard` | ADDRESSED | moved beside `onCard`, uses `SU` (`cards.ts:155-158`). Face anchors left for the next touch of `toon.ts`; accepted. |
| M8 seats | ADDRESSED | see I2 |
| M9 / M10 | carried as 4.2 notes | the report's "Notes for 4.2"; repeated in section 3 |
| s_10 steam opacity | ADDRESSED | `cast.ts:45` (0.72–0.97) |
| s_30 Kári nearer, tilted | **PARTLY** | Nearer, yes. **The tilt's sign is inverted:** `tilt = -fac*9`, `headTilt = -fac*12` (`cast.ts:87`), with `fac` = +1 toward the tap. Canvas rotation is clockwise-positive, so his head and body lean *away* from the stream in s_30, a recoil rather than a sniff. **O1.** |
| s_230 the magician | ADDRESSED | One hand on the lever, two fingertips up at the mouth with the breath over them (`cast.ts:88-97`). |
| s_390 wall and mirror | ADDRESSED | Rose upper wall `#cf9a82` (`bad.ts:34`). The mirror is painted with a reflection (`paint.ts:39-49`). |
| Row 18 steeper hill | ADDRESSED | `roadAt` `1 − (1 − u)^1.6`, about 11 % at the top (`geo.ts:172`); the road stays monotone (tested). |
| Halos toned down | ADDRESSED | 0.45 / 0.4 (`cast.ts:172-173`) |

### TDD

- `t41/red-fix1.txt` (01:00) shows **17 failed / 32 passed** across the new tests before the code; the commit was 01:11.
- `red-fix1b.txt` (01:21) is the head-tilt test failing first.

---

## 2. Regressions

- **Regress:** `cmp` gives **11/11 identical**.
  - The outputs were written 01:25:43–01:26:27, after 9866ce5 and before 34ffe90 (01:26:56).
  - 34ffe90 touches only `kafli04/cast.ts` and a test, so the outputs stand for the head commit.
- **Finished presets:** the `FINISHED` hash is unchanged and passes; the `EVENING` freeze passes.
  - `fortid` and `salur` are used only by Kafli 04, so they are opt-in.
  - `salur` is not in `DAYLIGHT`.
  - Changing `clearday` was allowed: it is used only by Kafli 02 and 04, neither finished.
- **Kafli 03:** unchanged. The ground is byte-identical, there are no other Kafli 03 edits, and it doesn't use `clearday`.
- **Kafli 02:**
  - **What changed:** by `cmp` against the pre-round renders, exactly the 10 `clearday` stills changed (10, 30, 50, 70, 110, 150, 170, 190, 210, 230). The `cabin` stills (90, 250) and the `overcast` still (130) are byte-identical.
  - **Visually**, in `before-after-v1.jpg` the pairs are near-identical except in the shade wedges:
    - **s_170's log-wall wedge** went from navy (77, 80, 107) to a cool grey (80, 74, 88), b/r 1.39 → 1.10;
    - **the berg** (s_110) barely moved: (78, 84, 98) → (78, 83, 96);
    - warmth shifts by ≤ 0.02.
  - **Every Kafli 02 scene still reads as before. Its readiness doesn't drop; it improves slightly.** The log-wall wedge, one of the four world must-fixes Ruling 17 moved to the start of Task 2.2, is no longer navy. 2.2 should re-judge whether it still needs no-cast walls or a key near +160.
- **The head-tilt fix (34ffe90): confirmed.**
  - `recurring.ts:35/39` give Sóley +4 and Kári −3.
  - At 9866ce5 the kitchen loop passed `headTilt −3` to everyone. 34ffe90 passes it only for the sniff (Kári ±12).
  - **Effects, case by case:**
    - Sóley in rows 31 and 32 gets her +4 back;
    - Kári in rows 15, 31 and 32 was given −3, which is his own default, so his pixels don't change;
    - row 2 is unchanged between the two commits;
    - no other set runs this loop.
  - **The proof:** s_410 and s_430 are **byte-identical** to the implementer's base renders (`kcmp/b_410`, `b_430`). Those base files are 85,008 and 93,795 bytes, the same sizes as the dd6f760 stills from review 1.
  - **Test nit:** `kafli04.cast.test.ts:23` passes a 0-based index as the shot id, so `stateAt` reads the previous shot's state. Harmless here; fix it on the next touch.

---

## 3. Readiness per still (Ruling 20) and the 4.2 framing list

### Conventions

**Camera helpers** (from `story.ts`):
- `B()`, `E()` and `K()`: points in the bathroom, kitchen and classroom frames;
- `atLaugar(x, z, dy)`: a point at Þvottalaugar;
- `rvk(x, z, h)`: a point in 1930 Reykjavík;
- `onRoad(s, ahead, right, up)`: a point on the hill road. The right of the direction of travel is the **uphill, west** side.
- `Lo()`, `Sn()` and `Sa()`: points at the reservoir, in the cut and in the hall.

**Every 3D shot:**
- Captions start at y = 1390 of 1920. Keep every key element **above about 70 % of the frame height.**
- Outdoor ground shots: the subject ≥ 25–30 % of frame height, `daylightDof` on the named focus point.
- Rooms: cInf 6.

**4.2 notes from the report:**
- **M9:** in rooms with the window in frame, set a per-shot `sunAz` from the window's side.
- **M10:** never crossfade a smoke-dimmed shot (row 8) into an undimmed one.

| still | row | score | readiness | 4.2 framing: camera / fov / focus / subject share / word cue |
|---|---|---|---|---|
| s_10 | 1 | 6 | **YES WITH** | Lens `B([-0.55, 1.15, 0.75])` → `B([0.45, 1.2, -0.8])`, 3/4 from the room side; fov 42; focus her face. Head and torso 55–60 % of height; her hand in the stream in the right third, the stream whole from head to tray; inked steam cloud ≤ 20 % at the top; the riser never splitting the frame. Cue: smell lines and grimace on "**fúlegg**". |
| s_30 | 2 | 6 | **YES WITH** (after **O1**) | Lens `E([0.85, 1.25, -0.2])` → `E([0.0, 1.15, -1.0])`, 3/4 from his right, so his nose and the stream share the frame's right third; fov 40; focus his nose. Head 30–35 % of height. The smell lines bridge stream and nose. Cue: the grin lands on "**prump**", under the slam. |
| s_50 | 3 | 5 | **YES WITH** | Lens `atLaugar(12, -6, 1.6)` → `atLaugar(12, 2.5, 1.0)`: from the north bank across the stream; fov 40; focus the tubs (about 9 m). The turquoise stream crosses the middle band (not the caption band), with steam columns rising over it in focus; two women at their tubs in the middle third (≈ 20 % height: an establishing shot); washing lines at one side. Cue: the "1930" badge on "**þrjátíu**". |
| s_70 | 4 | 6 | **YES WITH** | The sampler's lens is right: `atLaugar(10.4, 7.4, 1.6)` → `atLaugar(13.4, 2.4, 1.0)`; fov 42; focus her face. Woman ≥ 40 % of height, tub and cloth above the caption band; the steaming stream as the background band; the second woman whole in frame or out of it. Cue: "**Þvottalaugunum**" (yellow). |
| s_90 | 5 | 5.5 | **YES WITH** | Lower and nearer than the sampler: camera about 1.2 km up, south-east of the springs, looking north-west along the line, about 50° down; fov 38; focus the line's middle (tilt-shift band). The springs' steam in the lower-middle and the school's glow in the upper third; houses then about 2× larger; sea ≤ 15 %. Cue: the line draws (0 → 1) from "**pípu**" to the end of the clause. |
| s_110 | 6 | 6 | **YES WITH** | Lens `K([-1.4, 1.6, 0.35])` → `K([-3.0, 0.95, 0.3])`, about 20° down onto the radiator's top, so its columns read as a block and the palms show; fov 42; focus the faces. Faces in the upper half (each ≥ 12 % of height); radiator top with the hands at 55–68 % of height; window corners at the top; no floor. Cue: glow and shimmer up on "**Austurbæjarskóla**". |
| s_130 | 7 | 6.5 | **YES WITH** | The sampler's lens works: `rvk(615, 800, 230)` → `rvk(400, 0, 0)`; fov 36; focus the school. Town 50–60 % of the frame, warm knot at the centre, Esja band ≤ 20 % at the top. Cue: the warm windows rise to 2.6 and the halo comes up on "**sjötíu**", with the "≈ 70 HÚS" slam. |
| s_150 | 8 | 5.5 | **YES WITH** (O2 optional) | Lower, so the flat pall sheets (about 70 m) overlap into a dark band over the town: camera `rvk(640, 700, 140)` → `rvk(380, -150, 60)`, about 15–20° down; fov 38; focus the school. Plumes rising into the band; the warm knot smoke-free. Cue: plumes rise on "**kolareykur**", the pall closes and the sky dims by "**bænum**". |
| s_170 | 8 | 6 | **YES WITH** | Lens 1.3–1.5 m on the street; fov 44; focus the nearest cougher (≥ 30 % of height), with two more in the middle third; chimneys and plumes in the top third against the smog sky. Cue: the coughs on "**liggur yfir bænum**". |
| s_190 | 9 | 5 | **YES WITH** | Tilt the sampler's camera (`rvk(-2600, 4300, 4600)`) about 10° lower; fov 48; focus the line's middle. Sky and haze ≤ 10 % (pale share is 0.20 now); the town patch with its glow bottom-left, Reykir's steam top-right, the line growing between them. Cue: the line grows 0 → 1 on "**leitar lengra**"; "1943" badge. |
| s_210 | 11 | 6 | **YES WITH** | Lens `B([-0.3, 0.95, 0.5])` → `B([0.6, 1.7, -1.0])`, looking up about 20°; fov 46; focus her face (≈ 40 % of the frame). The hand on her nose clear; shower head in the top third; steam cloud cropped at the top edge, never over her head. Cue: "**Bíddu…**" (coloured caption field). |
| s_230 | 15 | 6 | **YES WITH** | Lens `E([-0.5, 1.2, 0.6])` → `E([0.05, 1.15, -0.8])`; fov 40; focus his face (35–40 % of height). Raised fingertips and breath puff in frame; the tap visible and off. Cue: the blow and the sparkles on "**horfin**". |
| s_250 | 18 | 6 | **YES WITH** | The rejected profile staging is now fixed: lens ahead on the uphill side looking back, bike about 30–40° off head-on, card on the bike. For "**bærinn fyrir neðan**", a **two-key move:** (1) k0, the downhill view: lens `onRoad(0.0, -3, 0, 2.4)`, looking about 30° left of the road toward `onRoad(0.3, 0, -60, -20)` (ESE, the shore town and fjord below); fov 48. The road falls away on the right, town and fjord fill the lower-middle, and Sóley is out of frame below the lens. (2) k1, by "bremsir": the sampler's `onRoad(0.025, 5, 2, 1.6)` → `onRoad(0.025, 0, 0, 0.85)`; fov 40; Sóley and the bike ≥ 35 % of height. **Orbit through the uphill (right) side**, so her lens-facing card turns with the lens and her back never shows. Cue: k0 on "**langa brekku**", arrive on "**bremsir**"; she rolls off at k1. |
| s_270 | 19 | 6 | **YES WITH** | The sampler's `onRoad(0.405, 0.82, 0.45, 0.74)` → `onRoad(0.405, 0.47, 0, 0.56)`; fov 34; focus the pads (cInf 9). Calliper, pads and rim glow centred at about 40 % of height; speed lines behind. Cue: the glow and shimmer begin *in* the prediction pause after "**bremsurnar?**" and keep building into row 20. |
| s_290 | 20 | 6.5 | **YES WITH** (O4) | Lens `onRoad(1, 2.2, 1.9, 1.1)` → `onRoad(1, 0.3, -0.4, 0.8)`, 3/4; fov 44; focus the calliper. Sóley ≥ 40 % of height, looking at the brake; shimmer over the calliper at the centre; **the thermometer clear of the wheel** (O4). Cue: thermometer up and "HEITAR!" burst on "**hitna**". |
| s_310 | 24 | 5 | **YES WITH** (O3 optional) | Nearer and higher: `Lo([500, 260, 900])` → `Lo([-60, 0, -300])`; fov 38; focus the crest. The crest across the middle third with the truck visible (scale); lake receding to Brúarjökull at the top; canyon ≤ 25 % of the frame. Cue: "**Vatnsaflsvirkjun**" (yellow). |
| s_330 | 26 | 5.5 | **YES WITH** | The sampler's `Sn([-60, -190, 960])` → `Sn([-150, -235, 0])`; fov 44; focus the shaft. The reservoir at the top left reads as a lake; the ground band ≤ 10 %; the hall above the caption band (raise the look point about 40 m if needed). Cue: water rushes down the shaft from "**fellur**"; "400 m" slam on "**fjögur hundruð metra**". |
| s_350 | 27 | 5.5 | **YES WITH** | The same lens, look `Sn([(SHAFT.x + CHURCH_X)/2, -235, 0])`; churches in the right half, the shaft's top visible above the fifth; **the top-right quarter kept free for Kári's inset** (`FACES(27)` → `shock`). Cue: the churches stack one per beat from "**fimm**"; slam "> 5 HALLGRÍMSKIRKJUR". |
| s_370 | 28 | 6 | **YES WITH** | The sampler's `Sa([-12.5, 8, -2.5])` → `Sa([12, 0, 1.5])`, down the hall's length; fov 45; focus the second generator. The wheel pit in the lower-middle (above the captions), the cables and pulses to the portal at the far end in the top third. Cue: pulses run on "**raforku**"; the wheel turns throughout. |
| s_390 | 30 | 5.5 | **YES WITH** | Lens `B([1.2, 1.2, 1.7])` → `B([-1.3, 1.6, 0.0])`; fov 50; focus the mirror. The window and the mirror both in frame against the rose wall; the steam rolling from the shower across the top half and out of the open window; the mirror misting through the clause. Cue: "**dreifist**" (yellow). |
| s_410 | 31 | 6 | **YES WITH** | Lens `E([0.12, 1.2, 1.7])` → `E([0.12, 1.05, -0.9])`; fov 42; focus the tap. Her hand on the lever, the tap and the new stream in the centre third; both faces ≥ 12 % of height; table corner out. Cue: stream on "**nýtt heitt vatn**". |
| s_430 | 32 | 6.5 | **YES WITH** | Lens `E([0.12, 1.22, 1.45])` → `E([0.12, 1.15, -0.7])`; fov 40; focus between them. Each head ≈ 25 % of height; smell lines between them. Cue: laugh on "**fúleggjalykt**"; the film ends on "**allt**". |

**Mean ≈ 5.8. 22 YES WITH, 0 NO.**

### Items that can open 4.2 (as in Rulings 17 and 23)

- **O1 (must, one line):** flip Kári's sniff sign at `cast.ts:87`: `tilt = fac * 9`, `headTilt = fac * 12`. He then leans into the stream, not away from it.
- **O2 (optional):** if s_150's lower framing still doesn't close the pall, widen `fxSmokeCol`'s upper billows (W ≈ 0.5 H) and raise the smog sheets' opacity to about 0.7 × smoke.
- **O3 (optional):** darken the lake's albedo one step (≈ `#3a6f94`). It renders (52, 154, 200), and the ripple tile is invisible at range.
- **O4 (cast):** in row 20's framing, place the thermometer card clear of the front wheel.

### Nits

- `virkjun.ts:19-22` declares `rippleTex` between import statements.
- s_190's bay shore has a saw-tooth edge at distance (polar grid resolution); DOF hides it, so check it in the final framing.
- The `kafli04.cast.test.ts` id off-by-one (section 2).
- `DOOR.h` for 9.1.

---

## 4. Verdict

**Task quality: Approved.**
- All of I1–I4, every NO must-fix, T1, T2, H1, V1 (`clearday` and `fortid`), the new opt-in `salur`, and the minors are addressed.
- The tests came first, and the I1 tests fail before the fix and pass after it.
- 242/242 tests pass, both `tsc` runs are clean, and regress is 11/11 by `cmp`.
- The Kafli 03 ground is byte-identical; Kafli 02 changes only where `clearday` was meant to change it.

**World: READY FOR 4.2.** Every scene is YES WITH the framing above.
- **O1** is one line and can be the first step of 4.2.
- **O2–O4** are optional or cast-level, also for 4.2.

No world round is needed.
