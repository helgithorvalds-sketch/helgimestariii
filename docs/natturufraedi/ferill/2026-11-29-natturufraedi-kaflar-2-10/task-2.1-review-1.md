# Task 2.1 review, round 1: Needs fixes, and a look round is needed (mean about 5.3, no still ≥ 7)

## Spec: Skotlisti world elements missing (Important 1)
- **Row 7:** the ice wall breaking at the outlet has no state or geometry. Add ShotDef `wall?: [n, n]` with blocks breaking off the outlet face, reusing `chunkGeo`.
- **Row 20:** the flood slowing and spreading has no control. Speed is tied to flood size (`geo.ts:56` `floodSpeed(q, k)`). Add `slow?: [n, n]`, scaling `floodSpeed`, `floodHalf` and the speeds of the foam and ice.
- **Row 21:** stones and sand settling out of slow water. Add a slow-water side cut (`set: "botn"`) or sinking grain cards.
- **Row 12:** Kári's bottle. Add a seated bottle prop; the shared one only works standing.
- **Row 17:** Sóley looking out of the side window at the mountains and glacier has no framing. Add an in-cabin framing whose side windows show the plain.
- **Elements missing or unreadable:**
  - `hlaup`: black sand and icebergs;
  - `jokull`: the "small bridges" and the sigketill don't read, and the lifting ice shelf is a straight ridge;
  - `skafl`: skafrenningur (blowing snow);
  - `berg`: the cliff doesn't read.
- **Kári's `shock` isn't wired:** `WHO` in `cast.ts:27-31` has no shock, but row 28 goes whistle → shock. Add an expression override or a row-28b entry.
- **"Interior car daylight":** today it is the day preset with the sun behind the camera (`story.ts:29`, az 160), and the cabin is built without shadows (`sets.ts:60`).

## Important 2: `sneidLift` ignores z (`cutaways.ts:73-78`)
- The shelf lift and the meltwater channel are raised along the cutaway's whole 1800 m depth, which makes a straight trough to the horizon in s_70. It should be a dome over the lake.
- Fix: `sneidLift(x, z, m)` with a falloff such as `exp(-((z+40)/90)^2)`.

## Important 3: shared-kit look defects (chapters 3 and 4 inherit these)
- **Egg-crate bumps (`jokull.ts:45`):** the `wob` term is `sin×sin`, up to ±110 m at d = 9 km. That makes a regular lattice of bumps about 570×700 m, visible on the ice cap in s_50. Use the shared `noise()` sum, capped at about 20 m.
- **Graph-paper ice (`jokull.ts:61-70`):** the regular 6 px stripes and row slashes tile into a grid on every ice surface (s_10, s_70, s_150). Scatter the crevasses irregularly and tile at ≥ 250 m.
- **Brown sand (`sandur.ts:100`):** `SAND #4a4643` is a warm grey and reads brown under the day key. Use a cool charcoal, about `#2e2f33`.
- **Smeared aerial sand (`build.ts:45`):** vertex-coloured bars on the coarse far grid (grow 0.03, about 70 m cells at 2 km) make diagonal triangle smears in the aerial.
- **Jaggy rivers:** the river water sheet clips the coarse cells, so river edges are beaded and stair-stepped.

## Important 4: clouds are never in frame (`world.ts:122-129`)
- 10 cards sit at fixed world bearings every 36°, and the horizontal fov is about 29°, so at most one can be in frame. None of the 9 stills shows one.
- Fix: place 3–5 cards on each shot's heading, 1.5–3 km out, 8–18° above the horizon.

## Minor
1. **Copied one-line helpers.** `rp`, `C`, `mixC` and `hh` are re-declared in `sets.ts:17-20`, `build.ts:16-18`, `cutaways.ts:17`, `geo.ts:12`, `jokull.ts:31,75,79` and `sandur.ts:29,93,99`, but `hh` is already exported from `shared/cast/cards.ts:124`. This breaks "move, never copy": move them to one shared module.
2. **`world.ts:59`** uses `this.plain.children[0]`, which assumes the sand is the first child. Look it up by name.
3. **`world.ts:94`:** `inside = w === "bill"` drops the glass and front seats. Make it a ShotDef flag `inside?`, so an exterior shot on `bill` keeps the glass.
4. **`buildLid`** is missing from the determinism test (`tests/kafli02.world.test.ts:61-70`).
5. **Kári `shock`** for 2.2 (see Spec).

## Look: the general fixes (all shots)
- **G1 Side key.** Most shots use az 100–160, which is front light. Use `sunAz` 70–100 and `sunEl` 15–25, so forms split warm-lit/blue-shade like the pilot (day lit `[1.58,1.5,1.33]` vs shade `[0.30,0.29,0.36]`).
- **G2 Tighter fog** toward the day fog `#b8d0ec`. Today the hook's fog starts at 572 m and the aerial's at 13 km, so nothing hazes.
- **G3 Clouds in frame** (Important 4).

## Look: per still
**s_10 `hlaup`, the hook (5/10).** It reads only partly: brown flood from a white wall, but no black sand, no bergs, no "heavy and fast", and the foam streaks look like scratched carpet.
1. **Camera.** Today `story.ts:47` sits at [105, 58, −860] with fov 50, from above at 430 m. Move it down onto the bank at y ≈ 6 m, about 120 m downstream of the outlet, looking up the flow, fov 38. Waves fill the lower 45 %; sky ≤ 20 %.
2. **Key.** `sunAz` 80, `sunEl` 18 (now 120/30), so the ice cliff, the bergs and the wave backs split; `flood.ts` vertex-shades toward the sun.
3. **Waves.**
   - Raise the near-outlet amplitude in `floodWave` about 1.6×, so crests stand 2–3 m.
   - Cut the foam threads (`flood.ts:44`) from 26 at α .95 to about 10 at α .6.
   - Move the white onto the crests (crest threshold 0.58 → 0.45).
4. **Bergs.** Today `geo.ts:82` gives 2–11 m bergs spread over 1950 m. Add 4–6 hero bergs of 8–15 m within 60–200 m of the lens, rolling and ink-rimmed, plus some stranded on the bank.
5. **Glacier and depth.** Apply the crevasse fix. Fog [200, 2600] m, and `clear` 2.2 → 1, so the ice cap fades.
6. **Black sand.** Use the charcoal SAND, with banks visible on both sides.
7. **Clouds.** Add 3 cloud cards in the top quarter.
8. **Outlet spray.** Replace the cream "cauliflower" puffs with white spiky breakers 30–50 m wide. Move `kafli01/fx.ts:163` `fxBreaker` to shared on this reuse.

**s_30 `hlaup`/`bru` (6/10).** It reads as a flood at a steel bridge, but "sviptist burt" (torn away) is weak.
1. **Framing.** Camera at y 3 m, 35 m from the nearest pier, fov 36 (now fov 44, `story.ts:49`). Put the truss across the upper-middle third, with sky ≤ 20 % (now about 40 %).
2. **Break.** Sample `bridge` at [0.45, 0.6], so span 3 is tipped with roll ≥ 0.4 and dropping with a big crown, and a pier leans. Add debris cards (a railing, a deck slab).
3. **Backlight.** `sunAz` −65, `sunEl` 16, to rim the truss and backlight the spray. Darken the steel to `#3f6f98`.
4. **Bergs.** Jam 3–5 bergs of 4–8 m against the upstream piers.
5. **Depth.** Fog [150, 1800], plus 1–2 clouds.

**s_50 `jokull` aerial (4/10).** It doesn't read: a white plateau, dark ground and blue lines, with the road and bridges invisible at phone size.
1. **Ice shape.** Fix the lattice and the crevasse tiling.
2. **Sand texture.** Move the sand bars and moss off vertex colours into a large painted macro texture (1024², about 600 m tile), in charcoal.
3. **Rivers.** Make the braids ink-edged ribbon meshes from the `sandurField` threads (`x(z)`, `w(z)`), in milky `#9fb8c4`.
4. **Camera and road.**
   - Go oblique, about [0, 750, 1700] looking at [0, 0, −700], fov 38 (now 1700 m up, fov 50).
   - Widen the road ×3 in this shot only, light grey with ink.
   - Show ≥ 2 of the 3 bridges, in pale concrete with ink and shadows.
5. **Key and depth.** `sunAz` 90, `sunEl` 22; fog [1200, 9000]; 2–3 low clouds over the ice cap.

**s_70 `jokull`/`sneid` (5.5/10).** The sub-ice eruption and the steam read; the sigketill and the lifting shelf don't.
1. **Lift and cauldron.** Fix `sneidLift` (Important 2), and make the cauldron a round bowl with an ink rim.
2. **Cavity.** The dark `#1f4e78` BackSide tube (`cutaways.ts:123`) reads as a grey stone dome. Make it bright ice-blue `#5cc0ee` with a darker rim and an orange vent glow card.
3. **Magma.**
   - Raise the emissive (`cutaways.ts:65` and the bed) from (3.4, 1.2, 0.3) to (7, 2.6, 0.6).
   - Put `fxGlow` add-cards over the chamber and dike, and darken the bed around them, so it halos like the pilot's lava.
4. **Lake.** Replace the flat cyan box with `#2f7fc0`, a ripple map and an ink top line. Leave a visible dark gap under the lifted ice.
5. **Ice face.** Apply the tiling fix, a stronger blue gradient up from the bed, and 3–4 inked ash layers.
6. **Camera and key.**
   - Camera y 120 → about 70, looking at y 25, fov 46.
   - The bed takes ≤ 35 % of the frame, and the steam top stays in frame.
   - Key `sunAz` 70, `sunEl` 25.

**s_90 `bill` (6.5/10).** It reads: two belted kids with clear faces.
1. **Camera.** In the cabin between the front seats, fov 42, with the kids at 55–60 % of frame height. Drop the flat mustard bonnet and roof bands, which take about 30 % of the frame today.
2. **Window key.** `sunAz` 90, `sunEl` 14. Build the cabin with shadows (`sets.ts:60` is `build(g, false)` today). A warm window patch and a pillar shadow fall across the seat, with a lit crescent on the kids' heads.
3. **Side windows.** They show the black sand and white glacier, blurred by DOF (rows 12 and 17).
4. **Seats and doors.** A painted fabric texture with ink edges, instead of flat `#55504a` and `#6e6a66`.
5. **Bottle.** Add Kári's bottle prop (row 12).

**s_110 `berg` (4/10).** It doesn't read: brown planks with confetti and a door-like panel.
1. **Framing.** Pull back to 10 m, fov 34 (now 5.4 m, fov 46), so a 6–8 m section shows, with the cliff top and sky above and talus with moss tufts below for scale.
2. **Basalt.** Dark blue-grey `#3e4046`–`#55575e` (now brown `#776c66`–`#615753`). Cut the polka-dot lichen (`sets.ts:94`) from 60 ellipses to about 8 muted ones.
3. **Frost.** The tile at `alphaTest` (`sets.ts:98-108`) shows as white noise everywhere. Concentrate the rime in a 0.3–0.6 m band along the crack, with bigger, fewer feathers.
4. **Crack.** An ink-black gap of ≥ 6–8 cm around the flake. A bright ice wedge bulging out. A visible flake thickness, with the lean going 0.06 → 0.12.
5. **Light.** Raking `sunAz` 85, `sunEl` 10 (now 140/42), so the columns cast shadows. DOF focused on the crack.

**s_130 `skafl` (5.5/10).** The red house in snow reads; the skafrenningur and the drift don't.
1. **Blowing snow.**
   - Streaks 5–15 m from the lens, 2–4 m wide (`cast.ts:143`), with a grey-blue edge.
   - Flakes 0.07 m → 0.2 m (`cast.ts:147`).
   - A kóf band from 0 to 1.5 m crossing the red wall and the fence.
2. **Drift.** Today the heightfield (`sets.ts:244`) has vertical side walls and a straight inked edge, so it reads as a white box. Make it a rounded drift with a cornice, a shaded lee face, and a profile against the wall.
3. **Hills.** `polarHill(R, 16, …)` (`sets.ts:265`) makes a tent shape. Use ≥ 32 rings, a soft profile, and fog.
4. **Framing.** The whole house in frame, from the windward side, fov 40, with half-buried fence posts in the foreground. The house is cut by the left edge today.
5. **Sky.** Darken the overcast sky top `#7b889a` → `#66707e`, so the snow, the window and the lantern pop. Add a glow card on the lantern.

**s_150 `sandur` (5/10).** The car and the glacier read; "víðan svartan sand" (the wide black sand) doesn't.
1. **Camera.** 3/4 from ahead and above, about car + [18, 6, 14], fov 34. Today it is side-on (`story.ts:62`), which stacks the frame into horizontal bands.
2. **Sand.** Charcoal, with visible braids and moss. The gravel band takes ≤ 6 % of the frame (now about 13 %).
3. **Car.** Bevelled bonnet and roof edges, wheel arches, a lit/shade split, and the kids' head cards in the windows.
4. **Key and depth.** `sunAz` −40, `sunEl` 18, for a rim on the car and a long shadow. Haze on the glacier, and road posts in perspective for scale.
5. **Clouds.** Clouds over the ice.

**s_170 `sandur`/`log` (6/10).** The layers read clearly.
1. **3D framing.** 3/4 from inside the pit, about [LOG.x+9, −3, −16], fov 40 (now head-on, fov 48, `story.ts:64`). Show the pit's corner wall, the road surface, and the posts above.
2. **Cobbles.** Key `sunEl` 35, `sunAz` −60. Real half-buried 3D cobbles (`twoTone`) on the boulder layers, so they cast shadows.
3. **Road.** Thicker asphalt with a visible edge line, so the top layer reads as road.
4. **Sky.** Replace the flat blue strip with the plain beyond the pit edge, with fog and DOF on the far wall.

## Reviewer's evidence crops (scratchpad)
`/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/`:
- `z10.jpg`: ice tiling;
- `z50.jpg`: sand smear and jaggy rivers;
- `phone.jpg`: all 9 at phone size.
