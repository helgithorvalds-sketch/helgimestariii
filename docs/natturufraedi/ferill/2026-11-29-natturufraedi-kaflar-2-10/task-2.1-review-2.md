# Task 2.1 re-review: fix round 1 / look round 1 (32d4718..e5370be)

**Verdict: Task quality: Approved. Look: another look round is needed.** The mean score is about 5.4/10 and no still is at 7 yet. Five scenes need a different composition or concept, not just polish.

---

## 1. Round-1 items: ADDRESSED or NOT ADDRESSED

### Spec rows and elements

| Item | Status | Where | Note |
|---|---|---|---|
| Row 7: the ice wall breaks | ADDRESSED in the contract; the look fails | `geo.ts:96` `wallBlocks`; `flood.ts` `setBig`; `story.ts:41,75` | There is no wall to break. The kit's outlet cut (`jokull.ts:48`, `h *= 1 - 0.82·…`) makes a V-notch ramp, not an ice cliff. In `s_190` the blocks float next to a dome. See `s_190`. |
| Row 20: the flood slows | ADDRESSED | `geo.ts` `floodHalf`/`floodSpeed`/`slowFactor`; `stateOf` `flowT` | `flowT` is the correct integral of the slowing. The test checks that it never jumps. The look has a saw-toothed edge; see `s_210`. |
| Row 21: the load settles | ADDRESSED in the contract; the look fails | `geo.ts:105` `BOTN`, `settleAt`, `botnBed`; `cutaways.ts:289` `buildBotn`/`setBotn` | The test checks that grains sink and land in size order. The still reads as a tank; see `s_230`. |
| Row 12: Kári's bottle | ADDRESSED | `toon.ts` `seatPour`/`seatBottle` (opt-in: sit mode + `["bottle", k]`); `geo.ts:126` `FACES(12)`; `cast.ts` | The pour reads at phone size. |
| Row 17: Sóley at her window | Partly ADDRESSED | `story.ts:47,81` | It is staged, but she faces the lens. The Skotlisti says "horfir út um gluggann" (she looks out of the window). |
| Kári's `shock` (row 28) | ADDRESSED | `geo.ts:126` `FACES(28, k)` | |
| Interior car daylight | ADDRESSED | `lights.ts:75,138` `cabin`; `grade.ts` `GRADE_CABIN`; `tests/lights.test.ts` | Opt-in. |
| Black sand | ADDRESSED | `sandur.ts` `SAND #6a6c72` × macro | It reads charcoal in `s_50`/`s_210`. The macro's soft blobs read blurred; see X4. |
| Icebergs | ADDRESSED in code; NOT visible in the hook | `flood.ts` `HERO` and `JAM` | The jam shows in `s_30`. No berg is visible in `s_10`. |
| Small bridges (aerial) | Partly | `build.ts` `roadFromAir` | The road line reads. The bridges are 1–2 px gaps. |
| Sigketill | ADDRESSED | `cutaways.ts` `cauldron` | A round bowl with an ink rim, visible in `s_70`. |
| Shelf dome | ADDRESSED | `cutaways.ts` `sneidLift(x, z, m)`; new test | |
| Skafrenningur | ADDRESSED in code; reads weakly | `cast.ts:142-161` | |
| Cliff | Improved | `sets.ts` | It still reads as a panel; see `s_110`. |

### Important, Minor, and the `fxBreaker` move

- **Important 2:** ADDRESSED. `sneidLift` now falls off with `exp(-((z+40)/90)^2)`, and a test checks the dome, not a trough.
- **Important 3:** ADDRESSED.
  - `jokull.ts`: `wob` is now a sum of noises capped at 20 m.
  - The crevasses are scattered fields on a 250 m tile (`kit:crevasse2`). There is no grid in any still.
  - `sandur.ts`: charcoal sand, the 600 m macro by world position, and ribbon rivers with ink rims. The river edges are clean in `s_50`.
- **Important 4:** ADDRESSED. `world.ts:33` `CLOUDS` places the clouds on each shot's heading, and they are in every outdoor still.
- **Minor 1:** ADDRESSED.
  - `hh`, `r1`, `clamp01`, `smooth` and `sm` are in `shared/math.ts`. `rp`, `C` and `mixC` are in `shared/kit/batch.ts:9-12`. `cards.ts` re-exports `hh`.
  - Two copies are left, both from before this task, so they are nits: `shared/camera.ts:12` and `kafli01/boards.tsx:21` (`clamp01`).
  - `kafli01/hold.ts:16` `rp` has no anisotropy, so it is a different function. Leaving it is right.
- **Minor 2:** ADDRESSED. `build.ts` names the sand `"sand"`, and `world.ts` looks it up by that name.
- **Minor 3:** ADDRESSED. `ShotDef.inside`, read through `st.inside` in `world.ts`.
- **Minor 4:** ADDRESSED. `lid` and `botn` are in both the determinism test and the seed test.
- **Minor 5:** ADDRESSED.
- **`fxBreaker`:** ADDRESSED. It moved to `shared/look/fx.ts`, its body identical. It was removed from `kafli01/fx.ts`, and `kafli01/cast.ts` imports it from shared.

### Departures, judged on their merits

- **Breakers 14–22 m instead of 30–50 m:** accepted. The cause of the weak hook is the missing outlet arch, not the breaker size.
- **`s_30` camera along the bridge:** the idea is accepted, but the bridge is now small and 45% of the frame is sky; see `s_30`.
- **Basalt albedo `#8c8f98`/`#6c6f78`:** accepted. My numbers were on-screen targets, and their conversion is right.
- **Berg far clip 4000 m:** accepted. The diagnosis is right: the sky dome is 3500 m.
- **`s_150` low on the road, nose-on:** rejected on the result. It reads as "a car on a road", not the wide black sand. The car's nose is in shade and renders brown.
- **`s_170` sun 80/45:** rejected. The pit wall's shadow now lays a navy wedge over a third of the face.
- **`s_10` sun −75/16 and G1 in general:** the side-back keys turned the surfaces facing the lens into day shade `[0.30,0.29,0.36]`. This makes the navy-and-black voids in `s_10`, `s_190`, `s_150` and `s_170`. My G1 asked for a side key, but the pilot keeps most of the subject lit and uses shade as an accent. See X1.

---

## 2. Regressions

### Shared moves are pure (checked statically, line by line)
- `shared/math.ts` `hh` is identical to the old `cards.ts` `hh`.
- `r1` is identical to the old copies in `kafli01/fx.ts` and in `shared/look/fx.ts`, which GeysirShort uses.
- `clamp01` and `smooth` are identical to the old ones in `kafli01/geo.ts`, which re-exports them, so its consumers are unchanged.
- `sm` is identical to the old copies in `sandur.ts` and `jokull.ts`.
- `rp`, `C` and `mixC` are identical to the old copies in `kafli01/build.ts`, anisotropy 16 included.
- The `fxBreaker` body is identical.
- In Kafli01, GeysirShort and the shared cards, only imports changed.
- The new sit-mode bottle branch can't be reached by the finished films. Kafli01 has no sit + bottle call, and Geysir's bottle uses stand mode (`geysir/cast.ts:366`).

### Regress could not be checked with cmp this round
- `out/regress/*` still holds round 1's outputs (17:35). They are identical to the refs, but they predate both commits.
- I found no output from the frozen worktree, which is gone, and no `2470.jpg` newer than 18:00 anywhere.
- The claim ("all 11 byte-identical on a frozen worktree of e5370be") is consistent with the static check above.
- Recommendation: re-run `tools/regress.sh` into `out/regress`, or keep its outputs, so the next review can cmp them.

### Nothing was copied instead of moved
Confirmed. The only copies left predate this task; see Minor 1 above.

### The `cabin` light is opt-in
- Only Kafli 02 rows 12 and 17 use it.
- The `LIGHTS`, `LOOK`, `GRADES` and `GRADE_STRENGTH` tables all have it, and `K1Light` excludes it.
- The fingerprint test still covers the 4 finished presets. `CONTACT` falls back to day.
- The overcast sky values changed too, but only Kafli 02 uses overcast.

### New minor code issues
1. **Hard-coded shader cache key** (`sandur.ts:123`): `customProgramCacheKey = () => "twoTone5_1.000|sandMacro1"` copies the key format from `shade.ts:55`. If `twoTone`'s key or `liftK` changes, this quietly drifts. Build it from the previous key instead: `const k0 = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => k0() + "|sandMacro1"`.
2. **Ice-layer texture doesn't tile** (`cutaways.ts:64`): `iceLayerTex` uses `sin(x*0.03 + y)`, which isn't periodic over 512 px. This makes the two vertical seams on the sneid cut face, where the ash layers step. Use `sin((x/512)·2π·3 + y)`.
3. **Dead code** (`cast.ts:142-143`): `side * 0`.
4. **Coarse flood margin** (`flood.ts:61,64`): `qs` is `|v|^1.5`, dense in the middle and sparse at the edges, and the z step grows 2 cm per metre away from the road, to about 17 m at z ≈ 800. This makes the saw-toothed water edge in `s_210`.
5. **Report inaccuracy:** the report says `kafli01/hold.ts` was touched, but the diff doesn't change it. Harmless.

---

## 3. Look scores (round 2)

Judged on the world only, as the fairness note asks: the pilot row has overlays, the sampler stills don't. The bar is the same: the Kafli01 and Geysir refs and `look-reference.webp`.

### Cross-cutting fixes (they lift several stills at once, so they come first)

- **X1. Key placement:**
  - For outdoor day shots, use `sunAz` ±(100–130), so the key comes from beside or behind the lens's shoulder, at `sunEl` 22–32.
  - Surfaces facing the lens are then lit, and day shade (navy) stays an accent on the far faces, as in the pilot.
  - This removes the black and navy voids in `s_10`, `s_190`, `s_150` and `s_170`.
- **X2. Fill the frame:**
  - Sky should be 25% or less in every outdoor still except the aerial.
  - Cut the empty foregrounds in `s_10`, `s_130`, `s_150` and `s_210`.
- **X3. Remove the soft mist cards that read as boxes:** `cast.ts:83` `mistB`.
- **X4. Paint the sand macro instead of blurring it:**
  - `sandur.ts:102-104` draws radial gradients, which read as out-of-focus smudges at 600 m.
  - Use filled, hard-edged painted shapes at α 0.3–0.4 with a 1–2 px darker rim, on a 300 m tile plus a second octave.
  - This makes the black sand read as painted, like the pilot's grounds.
- **X5. An outlet portal in the shared `jokull` kit**, as an opt-in `portal` option:
  - Keep the snout cliff at the outlet instead of the notch ramp.
  - Cut a dark arch about 110 m wide and 18 m high, with an inked rim mesh and a near-black interior `#1a2633`.
  - Either side, a vertical ice face in the steep blue colours, with crevasse lines.
  - This one build lifts `s_10` and `s_190`, and gives row 7 its wall.

### Scores and must-fix items

**s_10 · row 1 · hook — 5/10**
- **Reads as the Skotlisti?** Partly. A brown flood and a big white-grey mass read. The outlet under the snout, the bergs and the black bank do not: the bank is a navy-black void with a navy band.
- **Core:** needs a new composition, plus X5.
1. Camera: a high oblique on the diagonal, pos about [−260, 70, −980], look [10, 8, −1290], fov 40.
   - The flood becomes a bold diagonal from the arch (upper middle) to a lower corner.
   - Black sand fills both banks, the snout cliff runs across the upper third, and the ice cap fades into haze.
   - Why: big readable shapes, and the water reads as a heavy mass moving.
   - Now the camera is low on the bank, so the lavender dome fills half the frame.
2. X5 portal: the water must come out from under the ice ("ryðst undan jökulsporði").
3. Key az −115, el 26 (X1): the banks and the cliff are lit and the arch is dark, which gives strong contrast.
4. White water at the arch:
   - 3–4 `fxBreaker` cards of 18–25 m.
   - A foam tongue: in `flood.ts` the outlet foam decays over 18 m now; make it 80 m, and raise its weight from 0.5 to 0.9.
5. Bring three `HERO` bergs (r 10–15) into the middle third at s 120–300. Now the visible ones (s 70–115) hide behind the crests.

**s_30 · rows 2/11 · bridge — 5.5/10** (down from 6)
- **Reads as the Skotlisti?** Yes: a flood at a steel bridge, with a span tipped.
- **Core:** OK.
1. Delete `mistB` (X3). It is the translucent box behind the truss.
2. Camera closer: pos [40, 4.5, 18], look [−15, 6, −2], fov 34. The truss should span about 70% of the width at the frame's middle, the water the lower 40%, and sky 25% or less (now about 45%).
3. Make the break read:
   - Set `bridge` to [0.5, 0.6], so the falling span is a mid-ground silhouette.
   - Add two crowns of 8–12 m where it meets the water.
   - Make the debris cards 4–6 m wide (now 3–6 m, too small to read).
4. White crowns of 6–8 m on every standing pier (the pile-up). This is the look note's "spray at the bridge".
5. Key az 120, el 24: a lit truss and lit water faces. Or keep the backlight but raise el to 30 or more.

**s_50 · row 3 · aerial — 6/10** (up from 4)
- **Reads as the Skotlisti?** Yes: the glacier, the black sand, the braided rivers and the road line. The small bridges barely read.
- **Core:** OK.
1. X4: the blotchy smudges are what keep this still at 6.
2. Bridges:
   - In `roadFromAir`, add at each `BRIDGES` crossing a pale `#e9e6de` slab, 3× wide, with a dark shadow quad and ink.
   - This makes "litlum brúm" readable.
3. Ice cap:
   - Key az 110, el 18, so the lobe's swells and the snout cliff shade.
   - Aim at about [300, 200, −2500] so the white climbs to a hazy horizon. This gives Vatnajökull its scale; now it is a flat white plate.
4. Rivers: vary the ribbon widths, and add 1–2 wide main channels with a darker centre. Now they read as parallel cables.
5. Lower the horizon, for sky 25% or less (now about 35%).

**s_70 · rows 4–6 · sneid — 6.5/10** (up from 5.5)
- **Reads as the Skotlisti?** Yes: eruption, steam and cauldron, and the water under the ice.
- **Core:** strong.
1. Fix the seams (new code issue 2, `cutaways.ts:64`): the two vertical seams break the ash layers.
2. Lake:
   - Replace the flat cyan box with `#2c78b8`, a lighter top band and a wavy inked top line.
   - Widen the dark gap above it ×1.2, so the shelf reads as lifted.
3. Camera: pos y 75 → 60 and look y 45 → 30. The bed should take 35% or less (now about 40%).
4. Round the shelf dome: widen the shelf's smoothstep in `sneidLift` from 22 to 40 m. The top-right ridge now reads as a step.

**s_90 · row 12 · bottle — 6.5/10**
- **Reads as the Skotlisti?** Yes: both belted, Kári pouring, the faces read.
- **Core:** OK.
1. Tighter: camera at car + [0.95, 1.12, 0], fov 36 (now [1.3, 1.22], fov 44). Both kids should be at about 55% of the frame height, and the headliner 12% or less (now about 30% flat beige).
2. Window light:
   - Raise the `cabin` contrast to lit [1.6,1.5,1.35] and shade [0.5,0.46,0.48]. It is opt-in, and Kafli 02 is its only user.
   - Set the key to az 100, el 10, so pillar shadows and a warm window patch cross the seat back.
3. The rear window large behind them, showing the road and the black sand, instead of the flat parcel shelf. Lower the lens slightly.

**s_110 · rows 18–19 · berg — 5/10** (up from 4)
- **Reads as the Skotlisti?** Partly: a crack, a slab and frost around it. The slab still reads as a door-like panel, and the frost as confetti.
- **Core:** needs a different composition.
1. A 3/4 view along the face:
   - pos FLAKE.c + [6.5, −1.6, 4.5], look FLAKE.c + [−1, 0.6, 0], fov 36.
   - The columns recede, the flake stands proud with its thickness showing, the cliff top is silhouetted against the sky, and the talus is in the foreground.
   - Why: a face seen head-on reads as a wall panel. Perspective makes the slab a slab.
2. Frost as a continuous rime rim along the crack: a white strip 4–6 cm wide with feather cards along it, white only. This replaces the scattered feathers, and with them the blue smudges on the face.
3. Grass: desaturate the cliff-top grass from `#7a9a4c` to `#6b8048` and ink it. It is the most saturated thing in the frame and reads as a toy.
4. Raking key: az 100 from screen right, along the face, el 18.

**s_130 · rows 23–24 · skafl — 6/10** (up from 5.5)
- **Reads as the Skotlisti?** Yes, as a red house in winter. The skafrenningur and the big drift are still weak.
- **Core:** OK.
1. Blowing snow:
   - 3–4 kóf sheets (`fxSnowHaze`, w 20–30 m, h 3–4 m, opacity 0.8) across the house's lower half and the foreground.
   - Streak cards 3–6 m long at 4–12 m from the lens.
2. Flakes: the 0.2 m round dots read as snowballs or bubbles. Draw them as 3:1 streaks along the wind, 0.25 × 0.08 m.
3. Camera at 1.2 m, to shrink the 40% empty white foreground. Add sastrugi ripples and a half-buried fence line in front.
4. Snow plumes off the roof ridge and the drift crest: `hazeR` at w 8–12 and opacity 0.8.
5. Drift: a stronger crest ink, and a blue-grey lee face `#c3d2e3`.

**s_150 · row 26 · sandur — 5/10**
- **Reads as the Skotlisti?** Partly: a car on a road. "Víðan svartan sandinn … jökullinn í fjarska" (the wide black sand, the glacier far off) does not read.
- **Core:** needs a different composition.
1. A high 3/4 chase:
   - Camera about [car − 45, 18, car + 26], looking at [car + 40, 0, −120], fov 40.
   - The road is a diagonal leading line, the car sits in the lower third, the black sand is wide on both sides, and the glacier runs white across the upper third.
2. Key az 130, el 28. The car's side is then lit mustard; now its nose is in shade and reads brown.
3. X4, and moss tufts in the foreground for texture and scale.
4. The kids' cards in the side windows. They are already placed.

**s_170 · row 27 · log — 6/10**
- **Reads as the Skotlisti?** Yes: layer on layer under the road.
- **Core:** OK.
1. Key az −120, el 40, so the face is fully lit and the side wall shades only itself. This removes the navy wedge over a third of the face.
2. Raise the camera to the rim, y 2.5, so the top 15% shows the asphalt surface, its edge line and a post, with the hazy plain beyond. The flat sky strip goes.
3. Cobbles: protrusion from 0.25 r to 0.5 r, and bigger, so they cast visible shadows. Now they read as painted.

**s_190 · row 7 · wall — 4.5/10**
- **Reads as the Skotlisti?** No. Faceted blocks sit near a dome; there is no ice wall, and the lower right is a black void.
- **Core:** needs a new design (X5, plus a composition).
1. X5 cliff and arch. Put `wallBlocks` on the cliff's lip above the arch: in `geo.ts:96`, y0 = the cliff top.
2. Camera frontal 3/4: pos [OUTLET.x + 60, 10, SNOUT.z + 170], look [OUTLET.x, 16, SNOUT.z], fov 40. The cliff fills the upper half, the arch sits at the centre, and the flood bursts toward the lens in the lower half.
3. Key az −120, el 28: a lit cliff, a dark arch, and blocks with blue shade sides. This removes the black void.
4. Breakers at the arch (20–25 m), and splash crowns where the blocks hit the water.

**s_210 · row 20 · slowing — 5/10**
- **Reads as the Skotlisti?** Partly: a brown fan on black sand, stranded bergs, haze.
- **Core:** OK.
1. The saw-toothed edge (new code issue 4):
   - Add about 20 `qs` rows in |q| 0.85–1.05.
   - Cap the z step at 4 m around the shot's focus.
   - Raise the swash rim's foam weight from 0.2 to 0.6, in a 2 m band.
2. Water, not wood grain:
   - Cut the streak texture's alpha ×0.4 as `slow` rises.
   - Move toward a silty tan `#8a6a48`.
   - Raise the sky reflection (`fres` weight) from 0.05 to 0.25 for slow water.
3. Front edge: lobes ("fingers") in `floodHalf` as `slow` rises, so the fan spreads in tongues.
4. Camera: y 130 → 60, fov 40, with the edge in the lower middle and the bergs larger.

**s_230 · row 21 · botn — 3.5/10**
- **Reads as the Skotlisti?** No. Three flat bands: an orange slab, a pale grey band and a brown band with stones. It reads as a tank.
- **Core:** needs a new concept. Use the cake-slice grammar of `sneid` and `log`:
1. Set and camera:
   - Place the cut in the plain, across a shallow slow channel, so the sandur is around it.
   - Camera 3/4 from above: pos BOTN + [6, 5.5, 9], look BOTN + [0, 1.5, −2], fov 40.
   - The water's top is then a lit brown plane with ripples and foam streaks, receding to the black sand, with the glacier on the horizon. The cut face below shows the water translucent (silt opacity 0.35) and the grains falling.
2. Delete the pale back wall (`cutaways.ts:308`) and the flat orange top slab (`botnSurface3`, `cutaways.ts:306`). Use the flood's own shaded water material for the surface.
3. Grains:
   - A motion-trail card above each falling grain.
   - Stones of 0.2–0.4 m.
   - The bed in inked layers, with the new layer a contrasting tan, so "set" reads.
4. Ink the cut's edges, like `sneid` and `log`.
5. Key az −120, el 35.

**s_250 · row 17 · window — 6/10**
- **Reads as the Skotlisti?** Partly. Sóley sits at her window with the black sand outside, but she faces the lens.
- **Core:** OK.
1. Over her inner shoulder: pos car + [0.2, 1.2, 0.2], look car + [−1.2, 1.2, −0.95], fov 34.
   - Sóley in the left third, her eyes toward the window (look 1, lookY −0.3).
   - The window fills the right 60%.
2. Glacier big in the window: stage the car where the glacier is 1–2 km north, around carX ≈ 0, with a narrower lens. The black sand with moss streaking past.
3. Headliner at 12% of the frame or less.
4. Window light on her face, as `s_90` item 2.

### Summary

**The mean is about 5.4** (round 1: about 5.3; the implementer's self-score: 5.7). No still is at 7 or above.

**The core is strong enough to reach 7 with the listed fixes:**
- `s_30`, `s_50`, `s_70`, `s_90`, `s_130`, `s_170`, `s_210`, `s_250`.

**These need a different composition or concept:**
- `s_10` (diagonal high oblique, plus the X5 portal);
- `s_110` (3/4 along the face);
- `s_150` (high 3/4 chase);
- `s_190` (X5 cliff and arch, plus a frontal 3/4);
- `s_230` (a cake-slice set in the plain instead of the tank).

**Order of work for round 2:**
1. X1, the key placement. It is one table edit and lifts four stills.
2. X5, the outlet portal. One kit build lifts two stills and makes row 7 real.
3. X4, the painted sand.
4. The new compositions for `s_150`, `s_110` and `s_230`.
5. The single-item fixes: the `s_70` seam and the `s_210` edge.

---

## 4. Final verdict
- **Task quality: Approved.**
  - The code and contract are right, and every round-1 item is addressed in code.
  - The remaining code items are minor: the hard-coded cache key, the non-tiling ice texture, the coarse flood margin, and dead code.
  - Regress needs a cmp-checkable re-run.
- **Look: another look round is needed.** No still is at 7 yet, and two look rounds of the three remain.
