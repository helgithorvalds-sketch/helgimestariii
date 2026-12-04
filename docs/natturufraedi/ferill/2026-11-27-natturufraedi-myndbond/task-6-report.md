# Task 6 report: Heimaey world, Icelandic kit and the recurring cast

Status: DONE_WITH_CONCERNS (the concerns are listed below; none blocks Task 7).
Commits on `claude/amazing-gauss-pxcxzh`, all pushed:
- `c19f50a` Heimaey: Íslandskit, fastapersónur og ljós (nótt, eldgos). This covers the kit, the cast, the lights, the `Light` move and the CastSheet.
- `e0203dc` Heimaey: heimur, persónur og ljós. This covers the world, the sampler, `Kafli01` and the test. It is the brief's commit message.
- `72fc197` Heimaey: fínstilling eftir skoðun á myndum. This is the look polish after checking the stills.
- `3fb22d9` fixes a comment.

## What was built

### Shared kit and look
- **`shared/look/lights.ts`**
  - `export type Light = "day" | "golden" | "night" | "eruption"`, moved here (Ruling 13).
  - New `LIGHTS` and `LOOK` presets:
    - **night**: cool moonlight. The sky runs from `#0d1b3d` at the zenith to `#2a3f73` at the horizon. Shade is blue-violet, but house colours still read.
    - **eruption**: the night sky plus an orange key `#ff7a2a`. World.ts aims the key from the fire, not from the camera. The terminator is low, so ground facing the fire glows orange.
  - Cards are tinted warm in the eruption, so young Amma's face carries the fire glow.
  - Optional `charGain` (0.8 at night, 0.88 in the eruption), so faces don't glow in the dark.
- **`shared/look/grade.ts`**
  - `GRADE_NIGHT`: lifted blacks, blue tint in shadows and mids, heavier vignette.
  - `GRADE_ERUPTION`: blue shadows, orange highlight tint.
  - `GRADES`, `GRADE_STRENGTH` and `gradeFor` now cover all four lights.
- **`shared/look/toon.ts`**: opt-in only. Every existing outfit runs exactly the old code path.
  - Hats:
    - `hat: "beanie"`: a knitted húfa with a rib band, a zigzag stripe and an optional `pompom`.
    - `hat: "sowester"`: a sjóhattur whose brim droops at the back.
    - `hat: "bun"`: a grey hair cap with a knot.
  - Other outfit options: `braids`, `glasses`, `freckles`, `noButtons`.
  - `lopi: [light, dark]`: a real round lopapeysa yoke with zigzag, diamond and dot rows, a ribbed neck and a ribbed hem.
  - `anorak`: kangaroo pocket, zip, and a hood round the neck.
  - `build: "teen"`: about 3.3 heads tall.
  - `prop: "photo"`: works standing and sitting.
  - Side view `prop: "hose"` (a fire hose with a brass nozzle), plus `sideHoseTip()`, which gives the world the nozzle position for the water jet.
- **`shared/kit/batch.ts`**: `kmat` (cached two-tone materials), `quad`, `tri`, `box` and `slab` helpers, and a `Batch` that merges pieces by material (`addGroup` merges a whole Group).
- **`shared/kit/houses.ts`**: `barujarnshus(o: HouseOpts): THREE.Group` with `HouseOpts` exactly as briefed.
  - Concrete plinth and corrugated-iron walls (a painted ridge texture, 0.25 m ribs).
  - Gable roof made of corrugated slabs, with a ridge cap and white barge boards.
  - White corner boards.
  - White cross windows with sills on all walls, plus attic windows. About 45 % of windows are "lit": curtained by day, HDR-emissive at night through `setWindowGlow`.
  - A panelled door on a concrete step with a hood, and a concrete chimney.
  - `WALLS` (red, blue, yellow, white) and `ROOFS` (red, green).
  - Each roof also carries a hidden mesh named `"ash"`. The chapter can collect these into an ash layer.
- **`shared/kit/boats.ts`**: a 1970s fiskibátur and a `Fleet`.
  - The hull is lofted, with coloured topsides, red antifouling, a white bulwark and a black rubbing strake.
  - Grey deck, white wheelhouse with a window band, red roof, foremast, mizzen and derrick.
  - `Fleet` uses one `InstancedMesh` per part (7 draw calls for all boats), with a hull colour per instance.
- **`shared/cast/recurring.ts`**
  - `drawSoley(pen, expr, opts?)`: 12, teen build; cream lopapeysa with a navy and red yoke, auburn braids, green rubber boots. Her head tilts a little (curious).
  - `drawKari(pen, expr, opts?)`: 12; teal beanie, freckles, red hoodie (anorak cut), white trainers. His head is cocked (joker).
  - `drawAmma(pen, expr, "ung" | "gomul", opts?)`:
    - "ung" (1973): blue anorak, red húfa with a white pompom, brown braids.
    - "gomul": silver bun, glasses, a natural-wool lopapeysa with a brown and cream yoke, stout build.
    - Young and old Amma share one head seed, so she keeps her face across fifty years.
  - The outfits are exported, so Task 7 can draw side views.
- **`shared/cast/cards.ts`**: the Geysir card system, lifted and generalised.
  - Contents: Pool, lit `Actor` cards, `card()` sized by distance, blinks and contact blobs.
  - New `Fx` modes: cut, soft, **add** (additive glow), and **HDR `tint`** (> 1, so the bloom catches fire), plus `upright` cards.
  - Geysir's own cast.ts is unchanged.

### kafli01
- **`story.ts`**: the sampler, plus the world's contract.
  - **Sampler**: 7 shots of 20 frames (`TOTAL = 140`), in this order:

    | Scene | Light |
    |---|---|
    | stofa | day |
    | nott | eruption |
    | hofn | eruption |
    | hraun | night |
    | slongur | golden |
    | idag | day |
    | bord | flat, `is3D` false |

  - `ShotDef` adds story state that Task 7 sets per shot: `fissureAt` (the frame the ground tears), `lava: [u0, u1]`, `cool`, `ash` and `cone`. `stateAt(id, f)` resolves them.
  - **Exports for Task 7**:
    - `lavaFront(u)`: metres from the harbour mouth. `u` is the advance, 0..1. It eases from 320 m to `LAVA_STOP = 100` and never passes the stop.
    - `fissure(t)`: fountain height in metres, `t` seconds after the tear. It is 0 before, climbs to about 70–85 m within about 1.2 s, then pulses.
    - `lavaLobe(D)` and `flankAt(D, k)`: the lobe's geometry, and the hose line.
    - `boatsAt(scene, t)`: moored, at anchor, or the evacuation route out through the mouth.
    - Geography constants: `HARBOUR_MOUTH`, `QUAY`, `ELDFELL` (+`_R`/`_H`), `FISSURE`, `HELGAFELL`, `HEIMAKLETTUR`, `STOFA`, `AMMA_STREET`, `LAND_Y`.
- **`build.ts`**
  - **Island**: a heightfield clipped by an organic `COAST` polygon. It is flat in town and out to the fissure, and rolls gently elsewhere. Extra rows put the shore exactly on the concrete quay wall.
  - **Streets, bollards and town**: **106 buildings** (100 bárujárnshús on a 4×3 block grid plus 6 fish factories on the quay) and Landakirkja. Everything is merged per material, about 25 meshes.
  - **Harbour**: two rubble breakwaters with concrete crests and red and green beacons.
  - **Mountains**:
    - Heimaklettur: a steep grassy massif with rock bands.
    - Helgafell: a grassy cone with a shallow crater.
    - Eldfell 1973: a dark scoria cone with a glowing crater lake, scaled by `cone`.
    - Eldfell today: red-brown cone with green lower slopes.
  - **Fissure**: spatter ramparts and an HDR glowing slot.
  - **`LavaLobe`**: rebuilt from `lavaFront`. It has a steep front and flanks, a blocky top, and crust plates with glowing Voronoi cracks. Emissive is HDR and scaled by a per-vertex `glow` (front wall hot, top dim). `cool` dims it. Today's material is a mossy lava field.
  - **Amma's stofa**: wallpaper, wainscot, plank floor, mustard sofa, coffee table, wool rug, floor and pendant lamps, bookshelf, family photos, and a window onto a painted Heimaey (Heimaklettur and red-brown Eldfell).
- **`cast.ts`** (staging per scene)
  - **Fire**: a curtain of 22 HDR fire fountains with lava bombs and additive glows, and an inked ash plume. The plume stands over the stretch of fissure the lens looks at; once the cone stands, it rises over Eldfell.
  - **nott**: young Amma (shock) and 4 neighbours, with ash flakes falling.
  - **hofn**: 12 islanders on each boat's deck, white water at bow and stern.
  - **slongur**: 6 hose men in pollagallar, side views facing the flank. Continuous water jets arc from each nozzle to the wall, and inked steam rises off the hosed flank.
  - **hraun**: steam where the kvika meets the sea, and glow along the front.
  - **Night**: a moon.
- **`folk.ts`**: the hose men (oilskins, sjóhattar, beanies, a lopapeysa) and the 1973 islanders.
- **`world.ts`**: the Geysir `World.update(id, f, cam, scene)` contract.
  - Visibility per scene: the island and the stofa set, 1973 vs today, the fissure, the cone growing, ash roofs, ash ground, lava, window glow, and fleet poses.
  - Light rig: a camera-relative sun or moon, or the fire key in the eruption. The shadow fit reaches up to 320 m. It also sets TONE, CHAR and CARD_K.
  - Sky with stars, fog by light, sea colour by light, and clouds (hidden in the eruption).
- **`Kafli01.tsx`**: the Geysir post chain (ink → lens blur → bloom (threshold 1.0) → neutral tone map → grade). It is registered in `Root.tsx` as `Kafli01` (1080×1920, 30 fps, `TOTAL`).
- **Dev**: the `CastSheet` composition shows every cast drawing on a flat sheet (`out/k1/cast_0.jpg`).

## Tests and TDD
- **RED**: I wrote `tests/kafli01.sampler.test.ts` first. `npx vitest run tests/kafli01.sampler.test.ts` failed with `Error: Cannot find module '../src/kaflar/kafli01/story'`.
  - The test checks that every scene except `bord` is in `SHOTS` and 3D, that only Task 3 scene ids are used, and that `bord` is not 3D.
  - It also checks that the shots are contiguous from 0 to `TOTAL` with ids 1..n, and that each is a 20-frame shot.
  - It checks that `lavaFront` is monotone, ends at 100, starts above 300 m, and never passes the stop. It checks that `fissure` is 0 before the tear and over 40 m afterwards.
- **GREEN**: after `story.ts`, the file passed 6 of 6.
- **Final**:
  - `npx vitest run`: 2 files, **12 of 12 passed**.
  - `npx tsc --noEmit`: clean.
  - `python3 -m pytest tests -q`: 33 passed.
- Commit 1 was typechecked on its own, with only the staged tree, so the intermediate commit compiles.

## Stills (scale 0.5, `out/k1/`)
`still_check.py` exited 0 on all six 3D scenes.

| Scene (frame) | Still | Mean luma | Render time |
|---|---|---|---|
| stofa (10) | `natturufraedi/out/k1/s_10.jpg` | 0.640 | 7.3 s (first frame, includes building the world) |
| nott (30) | `natturufraedi/out/k1/s_30.jpg` | 0.248 | 7.4 s |
| hofn (50) | `natturufraedi/out/k1/s_50.jpg` | 0.325 | 4.3 s |
| hraun (70) | `natturufraedi/out/k1/s_70.jpg` | 0.252 | 4.4 s |
| slongur (90) | `natturufraedi/out/k1/s_90.jpg` | 0.462 | 4.2 s |
| idag (110) | `natturufraedi/out/k1/s_110.jpg` | 0.608 | 4.1 s |
| bord (130) | `natturufraedi/out/k1/s_130.jpg` (flat placeholder) | 0.902 | 0.5 s |

- A contact sheet of all six is at `natturufraedi/out/k1/sheet.jpg`. The cast sheet is at `natturufraedi/out/k1/cast_0.jpg`.
- **Time per still**: about 4–4.5 s, and 7–8 s for the heaviest eruption street frame. Bundling takes about 7 s once per batch. For comparison, the Geysir baseline still 100 takes 7.6 s.
- **Full resolution (scale 1)**: nott takes 7.6 s per frame on consecutive frames 30 and 31; slongur takes 4.4 s. That is about the same as Geysir per frame, so the Task 9 render plan of roughly 1–1.5 h per chapter still holds.

## Geysir regression (Ruling 13)
I rendered stills 100, 800 and 1500 to `out/after6/` twice: after the Light move, and again at the end. `img_diff.py ... 35` gave **PSNR inf dB** (pixel-identical) for all three, both times.

## What I fixed after looking at the stills
I looked at the stills over about 14 rounds, next to the Geysir baseline and the reference sheet.
- **Island**: a top-down debug render showed it as a flat rectangle. I rebuilt it as a coastline heightfield, with seamless grass and broad colour variation.
- **Framing**:
  - The street camera sat inside a house row. I moved it to the street centre, then pushed in on young Amma. She is now large, shocked, with the fire glow on her face and the fire curtain behind her.
  - The living room cut off Sóley and Kári. I layered them in depth (Sóley mid, Kári in front, Amma on the sofa holding the photo, which needed sit and photo arms in toon). I raised the walls and added a pendant lamp to fill the tall frame.
  - hofn: a telephoto past boat 3, so the fountains loom behind the crowded deck.
  - hraun: framed on the glowing front, with boats at anchor in front.
  - slongur: a three-quarter view past the hose line, so the lava wall towers, jets arc into it and steam billows above.
  - idag: Eldfell today over the harbour and the town.
- **Hidden geometry and shadows**:
  - The hose men were buried by terrain undulation. I flattened the ground from the town out to the fissure and placed people with `groundAt`.
  - Broadening Eldfell put the hose camera inside the cone. I set Eldfell to r 140 m and h 110 m, closer to the real proportions against the lava.
  - A dark band across the slongur foreground was Helgafell's long shadow, cast by the low golden sun. I moved the key to the WSW.
- **Fire and sky**:
  - Orange cloud cards made a flat cartoon smudge in the eruption sky, and a 900 m additive glow washed the night sky pink. I removed the clouds in the eruption and shrank the glow.
  - The soft blurry plume became an inked cartoon ash column. I removed the "plate" bellies and the bubble highlights, and the plume now leans with the wind.
  - The plume showed as a clipped blob in a corner. It now rises over the fissure point the lens looks at.
  - Lava cracks were coarse scribbles. They are now a Voronoi crack network at a finer scale, with a base glow on the front so it reads from afar.
  - Jets looked like chains of leaves. They are now continuous ropes without ink.
  - Inked steam at the lava front read as daytime clouds. It is now fewer, smaller and fire-lit.
- **Characters and kit**:
  - The hose read as a third leg. It now runs back behind the body and sags to the ground.
  - The sou'wester read as a sun hat. It now has a drooping back flap.
  - Amma's pompom was too small, so I made it bigger.
  - The night shade was too dark for house colours, so I lifted it and pushed the fog back.
  - Shaded red walls went magenta. I warmed the red to `#c94a2c`.
  - The Eldfell 1973 cone read as a black mass. I lightened its albedo and lit its flank with the moon in hraun.
- **Code**: a card-cache key collision on boat decks could give two people the same head (the key did not include the seed). I fixed it.

## What I would still improve
- Characters are small in the wide hofn, hraun and slongur shots. Task 7 has close-ups in the shot list, such as shot 2 (the nozzle) and shot 7 (in the hold).
- The ash plume is a stack of similar puffs, and the night sky leans purple near the fire glow.
- The Heimaklettur slopes show faint lit and shaded banding under a grazing golden sun.
- Eldfell is a fairly symmetric "volcano icon" cone. A breached rim would be more like the real Eldfell.
- The flat green east of the island looks empty from the air in idag.

## Concerns (updated after fix round 1)
1. **Not built (Task 7 builds these, per the coordinator)**: the ship's-hold set (shot 7), Amma waking at a window (shot 5), storm waves on today's lava wall (shot 29), and the new-land yellow outline (shot 27, which can be drawn from `COAST` and `lavaLobe(LAVA_STOP)`).
2. **`lavaFront(u)` vs `fissure(t)` units**: `u` is a normalised advance, 0..1; `t` is seconds since the tear. Task 7 sets `ShotDef.lava` and `fissureAt` per shot. These and `stateOf` are now pinned by `tests/kafli01.world.test.ts`.
3. **The card system exists twice**: `shared/cast/cards.ts` is the generalised copy. Geysir keeps its own, untouched, as the regression reference.
4. **Still open (deferred by the coordinator)**: the night reads a little magenta. idag is improved but is still a sunny 3D aerial rather than a painted one.
5. No reviewer agent was dispatched; the look is scored by the controller's reviewer.

## Files
- **Added**:
  - `natturufraedi/src/shared/kit/{batch,houses,boats}.ts`
  - `natturufraedi/src/shared/cast/{recurring,cards}.ts`
  - `natturufraedi/src/kaflar/kafli01/{story,build,world,cast,fx,folk}.ts`
  - `natturufraedi/src/kaflar/kafli01/Kafli01.tsx`
  - `natturufraedi/src/dev/CastSheet.tsx`
  - `natturufraedi/tests/kafli01.sampler.test.ts`
- **Modified**:
  - `natturufraedi/src/shared/look/{lights,grade,toon}.ts`
  - `natturufraedi/src/kaflar/geysir/{story,world,cast}.ts`: the Light import, plus two type-narrowing lines.
  - `natturufraedi/src/Root.tsx`
- Nothing in `out/`, `node_modules` or `__pycache__` was committed.


## Fix round 1 (code fix + look round 1 of 3)
Status: DONE.
- Commits: `b48224e` "Heimaey: lagfæringar eftir yfirferð (umferð 1)" and `1f54b27` (moves the world tests out of the sampler test). Both are pushed to `claude/amazing-gauss-pxcxzh`.

### Important
- **I1 (passengers sunk into the deck)**: addressed.
  - `shared/kit/boats.ts:103` adds `deckAt(x)` (sheer − 0.05; the deck rises toward the bow). Lines 105 and 107 add `HATCH` (a cargo hatch on the foredeck, also new geometry) and `ROOF_Y`/`ROOF_X`. Line 156 adds `Fleet.setMatrix`.
  - New `kaflar/kafli01/deck.ts`:
    - `SPOTS` (line 11): 10 standing, 3 on the hatch, 2 on the wheelhouse roof.
    - `boatMatrix(b, i, t)` (line 25) composes pose and motion. The motion is `story.boatMotion` (story.ts:111): the waterline, roll and pitch formulas that used to live in `poseFleet`.
    - `passengers()` (line 33): world seats through that matrix, so people ride the boat's roll and pitch.
  - `poseFleet` (cast.ts) now uses the same matrix. `hofn` (cast.ts:134–146) places standers on `deckAt` and sitters 0.095 m below their seat (sit mode).
  - The old constant `Fleet.DECK − 0.1` bob is gone.
  - Test `tests/kafli01.deck.test.ts`:
    - For 4 times × 10 boats × 15 passengers, each seat is transformed back into the boat's frame. A stander's feet must be within 3 cm of `deckAt(x)`; a sitter's seat must be on the hatch top or the roof.
    - A second check confirms the deck rises more than 0.3 m toward the bow.
  - TDD: RED was `Cannot find module '../src/kaflar/kafli01/deck'`; GREEN after the implementation.

### Look must-fixes
- **L1 slongur**: addressed.
  - (a) **Camera**: `story.hoseCam()` (story.ts:94) puts it behind the crew at hose height, and `hoseCrew()` (story.ts:84) lays out the men. I checked the layout by projecting it numerically before rendering.
    - The nearest man fills about 28% of the frame height, with his head in the lower third (heads at ndc y ≈ −0.45).
    - Three more men recede to the left. None is cut off. The wall rises on the right.
  - **Jets**: all four start at the nozzle (`sideHoseTip`) and land on the wall inside the frame.
  - (b) **Jet height and drawing**: hits are 3.8–7.2 m up the wall face (`lavaInset` of the absolute height), with a flat arc whose apex stays well below the wall top.
    - Each jet is now laid out in screen space, with both ends of every length projected through the lens (cast.ts slongur jet loop). Before this, jets running into depth broke into a "pile of sticks".
    - Each impact gets a splash card (`fxImpact`, cast.ts:195).
  - (c) **Steam**:
    - The sky-filling stack and the per-man cumulus are gone. Each impact now has a short see-through column (opacity 0.68) rising along the wall face.
    - Puff ink is now constant on screen: `inkPx` (cast.ts:44) sets the canvas line width from the card's screen size, about 3.2 px at full resolution, and the ink width is part of the cache key. This applies to every plume, including the ash column.
  - (d) **Storknun**: a `COOL_SPOTS` uniform (build.ts:141) carries the impact points. world.ts:159 sets them from `hoseCrew`, radius 8 m.
    - In the lava shader (build.ts:153–160), around each impact the crust goes near-black and the cracks go dark (emissive × 0.03).
    - The hot wall itself glows harder at the edge (`emissive × 0.7 × vGlow⁴`), so the dark patches read against glowing rock.
- **L2 hose**: addressed. The hose is now dull canvas khaki (`#b9a675`, with a canvas sheen) and is drawn in front of the body (toon.ts:951).
  - It hangs from the rear hand in a slack belly to the ground ahead of the toes, then lies flat back under the feet. It is drawn upright, so the ground run is level.
  - A brass coupling marks the hand.
  - In the world, the hose continues as flat khaki ribbons from each man's heels back toward the town (`fxHose`, cast.ts:177).
  - Checked on the cast sheet: it no longer reads as a leg or a foot.
- **L3 hraun**: addressed.
  - (a) **Crust and cracks**:
    - The crust is now an irregular weighted Voronoi field (`crustField`, build.ts:84) of charcoal plates with dark gaps.
    - Glowing cracks are thin and sparse: only about half the plate edges glow, at 0.7–2.5 px (`lavaGlowTex`, build.ts:119).
    - The glow floor drops from 0.22 to 0.05 (build.ts:478), so the top crust is charcoal with thin cracks (`cracks × (0.35 + 0.65·vGlow)`).
    - The bright orange is a `vGlow⁴` term on the front wall and lower flanks only.
  - (b) **Lava meets the sea**: `lobeEdge(D)` (story.ts:71) gives the edge points that lie in the sea (`coastDist < −3`). Along that waterline there are see-through, fire-lit steam columns, glows, and `seaPath` reflections on the water (cast.ts:126 and 202).
  - (c) **Reframed** (story.ts:211): from the harbour basin toward the advancing front, with the red beacon on the right and anchored boats in the foreground. Eldfell's crater glow and fountain are in frame at the top.
- **L4 hofn**: addressed.
  - (a) **Push-in** (story.ts:205): 13 m from the foredeck with a long lens.
    - Heads are about 65 px at scale 0.5, so about 130 px at full resolution. The crowd fills the middle third.
    - 15 islanders per boat, including people sitting on the hatch and the wheelhouse roof.
  - (b) **Deck fix**: see I1.
  - (c) **Fire light**:
    - New `ShotDef.keyFrom` (story.ts:139, used at world.ts:165) puts the fire key off-axis, from the fissure's north end, for side and back light.
    - An orange halo sits just behind the crowd (cast.ts:160).
    - A `seaPath` reflection runs toward the lens.
    - The eruption `bounce` (lights.ts:102, kafli01-only light) keeps shaded faces turned to the lens in their own colour.
    - Boat 3 has a teal hull (world.ts:39), which stays legible under the blue shade.
- **L5 idag**: addressed.
  - (a) **Reframed** (story.ts:217): from the west. The town fills the lower part, Eldfell rises at its east edge, and the new lava field and the sea are on the left.
  - (b) **Grass**:
    - Desaturated: a new grass texture with þúfur (tussocks) and a muted base.
    - A field patchwork outside town, with brown heath and moss patches (build.ts:255).
    - Garden plots of uneven green in town (build.ts:252).
  - **Ink on far silhouettes**: Kafli01's `InkPass` now fades from 450 to 1500 m instead of 150 to 450 m (Kafli01.tsx:37), so far silhouettes keep their ink.
  - (c) **Today's lava field**: same plates as the 1973 crust, charcoal-brown under patchy grey-green moss (build.ts:124). It is darker and distinct, and it reaches the sea.
- **L6 stofa**: addressed.
  - Amma sits in a teal armchair, front and centre (build.ts:543). Its low back never hides the kids.
  - She is kid-sized on screen and holds the photo. The kids stand either side (cast.ts SOLEY_SPOT, KARI_SPOT, AMMA_SOFA).
  - The camera is lower and closer (story.ts:203). The kids fill about 49% of the frame height, with heads in the upper-middle third.
  - Depth of field: focus is on Amma, `cInf` 9, so the back wall softens.

### Also folded in
- **M1**: new `tests/kafli01.world.test.ts`.
  - It covers lavaFront, fissure, `lavaLobe` (the tip distance to `HARBOUR_MOUTH` equals D, for 4 values of D) and `stateOf`. `stateOf` (story.ts:176) is a new pure form of `stateAt` that takes a ShotDef.
  - Its cases: `open` and `fis` around `fissureAt`, and `D` at the shot's ends.
  - The duplicated lavaFront and fissure cases were removed from the sampler test (`1f54b27`).
  - TDD: RED was `stateOf is not a function`; GREEN after the implementation.
- **M2**: `Kafli01.tsx:46` adds a `useEffect` cleanup that restores `CARD_K.uGain = 1.03` on unmount.
- **M3**: the húfa's cut moves to crown + 0.24 HH, so the band is higher (toon.ts:438). Beanies now place the brows like a brimmed hat, 3u lower (toon.ts:807 and 975). The cast sheet shows clear eyes and brows in "pained" and "nervous".
- **M4**: Sóley's braided hair draws a centre parting instead of the side strand that read as an angry brow (toon.ts:421). Other `hair` outfits keep the old stroke.
- **M5**: `story.ts:146` documents the ash thresholds: above 0.05 the ash layer lies on every roof; above 0.5 the island ground turns to tephra. Today's scenes never show ash.

### Test output
- `npx vitest run`: 4 files, **16 of 16 passed**.
  - sampler: 4
  - world: 4
  - deck: 2
  - timing: 6
- `npx tsc --noEmit`: clean.
- `python3 -m pytest tests -q`: 33 passed.

### Stills (re-rendered to the same paths, scale 0.5)
`still_check` exited 0. The contact sheet is `natturufraedi/out/k1/sheet.jpg`; the cast sheet is `natturufraedi/out/k1/cast_0.jpg`.

| Scene | Still | Mean luma | Time |
|---|---|---|---|
| stofa | `natturufraedi/out/k1/s_10.jpg` | 0.580 | 7.2 s (first frame) |
| nott | `natturufraedi/out/k1/s_30.jpg` | 0.258 | 7.9 s |
| hofn | `natturufraedi/out/k1/s_50.jpg` | 0.422 | 4.4 s |
| hraun | `natturufraedi/out/k1/s_70.jpg` | 0.247 | 4.8 s |
| slongur | `natturufraedi/out/k1/s_90.jpg` | 0.441 | 4.8 s |
| idag | `natturufraedi/out/k1/s_110.jpg` | 0.572 | 4.4 s |
| bord | `natturufraedi/out/k1/s_130.jpg` (flat placeholder) | 0.902 | 0.5 s |

### Geysir regression
GeysirShort stills 100, 800 and 1500 were re-rendered to `out/after6/`. Against `out/baseline/`, all three are **PSNR inf dB**: pixel-identical, gate 35.

### Could not fully fix, and residual notes
- **slongur**:
  - The jets run partly away into depth, so each reads as a rising arc onto a splash rather than a long side-on stream.
  - The steam columns are still fairly tall puffs.
  - Under golden light the hot wall is sun-lit orange-brown as well as emissive, so the cooled patches are darker rather than black. They do read against the glowing wall base.
- **hofn**: the mast is a strong vertical through the centre of the close shot. The card shader's 2 px rim (shared with Geysir, unchanged) is subtle; the fire's backlight mostly comes from the halo and the orange-lit deck.
- **idag**: the town is a regular grid, and the scene is still a bright 3D aerial. The grass is less "golf course" but still green.
- **Deferred by the coordinator**: plume variety, the continuous fissure curtain, a less magenta night, houses in the lava path, and the hold, window and storm sets.
