# Task 2.1 report: Kafli 02 world (Recipe W)

Status: DONE_WITH_CONCERNS (see Concerns: three scenes are, by my own reading, borderline against the ≥ 7 bar).
Commits: 723e490 (light rig + overcast), 32d4718 (Kafli 02 world); pushed to claude/amazing-gauss-pxcxzh.

## What I built, scene by scene

One World (`src/kaflar/kafli02/world.ts`) holds every set. Each shot shows only its own set, and lights it through the
shared rig: `shotSun` + `lightRig` + `aimSun` + `applyLook`. The sampler (`story.ts`) has **9 shots of 20 frames
(TOTAL 180)**: one plain shot per 3D scene of the Skotlisti, plus each scene's second set (`set: "bru" | "sneid" | "log"`),
so every set gets a still. The test pins this layout.

| # | frames | scene / set | light | what the still shows |
|---|---|---|---|---|
| 1 | 0–20 | `hlaup` | day | Skotlisti row 1. A brown torrent bursts from the outlet cut into Skeiðarárjökull's dirty blue ice cliff and races at the lens between black-sand banks. It has foam streaks, foam rafts, tumbling ice and spray crowns at the outlet. The glacier lobe is white above. |
| 2 | 20–40 | `hlaup` / `bru` | day | Rows 2/11. The steel Warren-truss bridge over Gígjukvísl, low from downstream. Spray crowns sit on the piers and girders, with brown waves and foam crests and ice chunks. The middle spans are tearing away (`bridge: [0.3, 0.42]`). |
| 3 | 40–60 | `jokull` | day | Row 3, 1996. Aerial: the white ice lobe and ice cap on top, the black sandur with three braided glacial rivers, and the Ring Road as a thin line across. |
| 4 | 60–80 | `jokull` / `sneid` | day | Rows 4–6. Vatnajökull cut open: layered basalt with a glowing magma chamber and dike (HDR emissive, bloom). There's a blue cavity melted over the vent, a cauldron sagging in the surface with an inked steam column rising from it, and meltwater running along the bed into a lake that lifts the ice shelf. Cracks run up the bend. |
| 5 | 80–100 | `bill` | day | Rows 12/17/28, today. A hood-mount shot through the (dropped) windscreen: Kári (`grin`) and Sóley (`whistle`) side by side, belted, on the back seat. The road through the rear window, mustard bonnet below. |
| 6 | 100–120 | `berg` | day | Rows 18–19. A basalt face close up: water trickles into the crack around a jagged flake, ice whitens in the gap, frost crystals creep out from the crack. The flake, its four pieces and the spall motion are in the contract (`flakeAt`). |
| 7 | 120–140 | `skafl` | **overcast** (new) | Rows 23–24. A red bárujárnshús (shared `barujarnshus`, roof snow from the kit's roof-cover meshes) with lit windows, a lamp post and a fence. A lee drift is banked against the east wall. Snow streaks and flakes blow left to right and slow and sink in the lee. |
| 8 | 140–160 | `sandur` | day | Row 26, today. The mustard car on the Ring Road over the wide black sand, the glacier white beyond. |
| 9 | 160–180 | `sandur` / `log` | day | Row 27. Down in the pit dug north of the road: the cut face under the road's middle. Asphalt, the road's gravel, then layer on layer of sediment (black sand, gravel, a pale tephra line, jökulhlaup cobbles and boulders, silt), inked. |

World contract for Task 2.2 (`geo.ts`, re-exported from `story.ts`):

- **Flood**: `flood [k0, k1]` sets size, level, width, waves, foam and ice.
- **Bridge**: `bridge [k0, k1]` breaks it (`spanPose`, `pierTilt`; spans tear downstream and sink, piers topple).
- **Cutaway**: `melt` and `crack` drive the lake, shelf lift, cauldron and cracks.
- **Cliff**: `frost`, `ice` and `spall` (frame) give the frost spread, the crack's ice and lean, and the fall and break into pieces.
- **Yard**: `drift` and `wind`.
- **Car**: `carAt(t)` drives at 80 km/h along the south lane. `roadY` climbs to each bridge.
- **Faces**: `WHO(row)` in `cast.ts` sets the per-row expressions.

Today vs 1996 swaps the Gígjukvísl bridge (old steel truss / new girder bridge), the car and the flood. The pit has a
lid in every shot but the log shot, so the car never drives over a hole.

## Shared moves and additions (all opt-in; the regression check is below)

- **Light rig, first reuse (ledger M5)**: `shotSun`, `lightRig` (preset → hemisphere/sun colour and intensity) and
  `aimSun` (position, target, shadow frustum, bias, normalBias) moved from `kafli01/world.ts` into
  `src/shared/look/rig.ts`. `skyDome()` and `cloudCard()` moved with them (Kafli 1's sky dome and cloud-card
  construction). Kafli 1 now imports them; no copies remain. Committed separately as 723e490, regress byte-identical
  then.
- **Terrain helpers**: `noise`, `heightfield` and `polarHill` moved from `kafli01/build.ts` to
  `src/shared/kit/terrain.ts`. Kafli 1 imports them.
- **`fxGlow`** (the additive glow) moved from `kafli01/fx.ts` to `src/shared/look/fx.ts`. Kafli 1's `cast.ts`,
  `window.ts` and `hold.ts` import it from there.
- **New shared kit**:
  - `src/shared/kit/sandur.ts` (`sandurField`, `buildSandur`, `sandMat`, `glacialWaterMat`): black sand plus braided
    rivers. Options: `pinch` (a bridge funnels a river), `holes` (a cutaway pit), `flat` (a road bed) and `moss`.
  - `src/shared/kit/jokull.ts` (`jokullShape`, `buildJokull`, `iceMat`): the glacier tongue, with a dirty snout cliff,
    ash layers and ogives, crevasses, and an optional `outlet` cut.
- **New light preset `overcast`** (lights.ts LIGHTS and LOOK, grade.ts `GRADE_OVERCAST` and strength). The `Light` type
  gains `"overcast"`. Kafli 1 now types its shots and tables with its own `K1Light` (the four lights it uses), so its
  data is unchanged.
- **`toon.ts`**: a new opt-in `FrontOpts.seatbelt { col, side }` (shoulder strap, lap belt, buckle). When it's absent,
  every drawing is unchanged.
- Registered `Kafli02` in `src/Root.tsx` and `src/kaflar/registry.ts`. The registry gets the sampler with `CUES: []`
  until Task 2.2 writes `cues.ts`.

## Tests (TDD)

New tests:

- `tests/kafli02.world.test.ts` (10 tests):
  - the sampler is contiguous 0..TOTAL with 20-frame shots;
  - every Skotlisti 3D scene (parsed from `handrit/kafli-02.md`) has a 3D shot, and `bord` is the only flat one;
  - one plain shot per scene, plus the three second sets;
  - the lights (day for hlaup/jokull/sandur, overcast for skafl);
  - all 9 set builders (sandur, jokull, plain, bridge, car, berg, skafl, sneid, log) give identical geometry for the
    same seed, and the seeded ones change with the seed;
  - the bridge stands at k=0 and is gone downstream and under at k=1, and only one way;
  - ice rides downstream and tumbles deterministically;
  - the flake stays in the cliff until it spalls, breaks, and never goes through the talus;
  - `stateOf` ramps.
  - Builders run in node through a new `tests/helpers/canvas.ts` (a stand-in canvas plus a geometry digest).
- `tests/lights.test.ts` (3 tests):
  - the finished films' presets, looks, grades and strengths are byte-for-byte as before (a sha256 fingerprint taken
    before the change);
  - every light has a full set;
  - overcast reads as overcast.
- `tests/rig.test.ts` (4 tests): `shotSun` conventions and per-shot mean heading, `lightRig`, `aimSun`.

RED (`npx vitest run tests/kafli02.world.test.ts tests/lights.test.ts tests/rig.test.ts`, before implementing):
Test Files 3 failed, Tests 5 failed | 2 passed. The failures were:

- `Cannot find module '../src/kaflar/kafli02/story'`
- `shotSun is not a function`
- `lightRig is not a function`
- `aimSun is not a function`
- `Cannot read properties of undefined (reading 'sunI')` (no overcast preset)

The opt-in guard and "every light has a full set" passed already, as they should.

GREEN:

- `npx vitest run`: Test Files 13 passed, Tests 92 passed.
- `npx tsc --noEmit` and `npx tsc --noEmit -p tests`: clean.
- `python3 -m pytest -q`: 129 passed, 2 skipped, 1 xfailed (no Python changed).
- `python3 tools/still_check.py out/k2w/*.jpg`: exit 0. Lumas: 0.582, 0.524, 0.523, 0.556, 0.545, 0.243, 0.728,
  0.502, 0.404.

## Regress

`tools/regress.sh` on the final tree (after every shared move): **regress: all 11 stills byte-identical**
(GeysirShort 100/800/1500, Kafli01 50/360/623/905/1376/1797/2147/2470). The first move alone was also checked
(all 11 identical) and committed as 723e490.

## Stills (scale 0.5) and the contact sheet

- `natturufraedi/out/k2w/s_10.jpg`: hlaup (hook, the torrent from the snout)
- `natturufraedi/out/k2w/s_30.jpg`: hlaup / bru (the bridge tearing)
- `natturufraedi/out/k2w/s_50.jpg`: jokull (aerial, 1996)
- `natturufraedi/out/k2w/s_70.jpg`: jokull / sneid (the cut under the ice)
- `natturufraedi/out/k2w/s_90.jpg`: bill (the kids belted in the back seat)
- `natturufraedi/out/k2w/s_110.jpg`: berg (the crack, its ice and the frost)
- `natturufraedi/out/k2w/s_130.jpg`: skafl (the red house, the drift, blowing snow; overcast)
- `natturufraedi/out/k2w/s_150.jpg`: sandur (today, the car and the glacier)
- `natturufraedi/out/k2w/s_170.jpg`: sandur / log (the sediment under the road)
- **Contact sheet:** `natturufraedi/out/k2w/sheet.jpg` (top row the 9 stills; bottom row the pilot references: Kafli01
  50, 360, 623, 1797, 2147, 2470 and GeysirShort 100, 800).

The stills have no captions or overlays; those come with Task 2.2.

## Look self-assessment (my reading against the pilot refs, /10)

I went through about six look iterations of my own before reporting. Each was viewed at full size and on a sheet.
These are my scores, not the reviewer's.

- **hlaup (hook)**: 6.5. It reads as a fast brown torrent bursting from the ice. Foam streaks, rafts, ice and spray
  are all there. The streak texture is a little busy, and the ice chunks are small at this distance. To lift it: a
  lower, more frontal Task 2.2 camera and bigger standing waves at the outlet.
- **hlaup / bru**: 7. Strong: brown water with inked crests and foam streaks, the blue truss, spray crowns on the piers.
  The tearing spans read only modestly in the still.
- **jokull (aerial)**: 6.5. The map-like read (white ice, black sand, braided rivers, road line) is there. The ice cap
  is flat white, and the "small bridges" are too small to read from this height.
- **jokull / sneid**: 7. A clear diagram in the world: the glowing chamber and dike, the blue cave, the steam column
  from the cauldron, the lake under the lifted shelf.
- **bill**: 7.5. Both kids are clear, belted and expressive, with the car framing them. The interior is simple.
- **berg**: 6.5. It reads as frost spreading from a crack around a slab, with ice in the gap and a trickle. It's a
  dark, close frame, and the flake reads a little like a separate panel.
- **skafl**: 7. A charming red house with lit windows, a snowy roof, the lee drift, fence and lamp, in a soft overcast
  light. The blowing snow is subtle (white on white).
- **sandur**: 7. Simple and clear: the mustard car, the black sand, the glacier beyond.
- **sandur / log**: 7. Clear inked strata under the asphalt.

## Files changed

New:

- `src/kaflar/kafli02/` (each under 300 lines):
  - `Kafli02.tsx`, `geo.ts`, `story.ts`, `build.ts`, `sets.ts`, `cutaways.ts`, `flood.ts`, `fx.ts`, `cast.ts`,
    `world.ts`.
- `src/shared/kit/`: `sandur.ts`, `jokull.ts`, `terrain.ts`.
- `tests/`: `kafli02.world.test.ts`, `lights.test.ts`, `rig.test.ts`, `helpers/canvas.ts`.

Modified:

- `src/shared/look/`: `rig.ts`, `lights.ts`, `grade.ts`, `fx.ts`, `toon.ts`.
- `src/kaflar/kafli01/`: `world.ts`, `geo.ts`, `build.ts`, `cast.ts`, `fx.ts`, `window.ts`, `hold.ts` (imports of the
  moved code and the `K1Light` type only).
- `src/Root.tsx`, `src/kaflar/registry.ts`.

## Concerns

1. **The sampler has 9 shots, not 6.** Each scene has exactly one plain shot. The three second sets (bridge close-up,
   ice cutaway, road cutaway) get their own 20-frame shots so the reviewer sees every set. The test pins this.
2. **Three scenes are borderline (6.5)** by my reading: the hook, the aerial and the cliff. Their likely fixes are
   above. They may need a look round.
3. **The car (`bill`)**: shots inside the car, and the hood-mount sampler, drop the glass and front seats
   (`where === "bill"`). A Task 2.2 shot that films the car from outside while still on the `bill` scene would show it
   glassless, so it should use the `sandur` scene instead.
4. **Kári's water bottle (row 12) isn't in the world yet.** The shared `bottle` prop only exists in standing mode.
   Task 2.2 needs a sitting variant or an effect card.
5. **Interior car daylight uses the `day` preset** with a per-shot sun (the shell casts no shadows). Only `overcast`
   is a new preset, as the brief marks.
6. **Seams**: the pit's lid and the log block's sand reuse the plain's own sand field with the same seed. Their grids
   differ from the plain's, so the seams can show hairline T-junctions up close. I saw none in the stills.
7. **Grid density**: the flood water grid is about 41k vertices, rebuilt per frame (normals and colours). Still
   renders took 6–7 s, so this is fine for chunked renders.

## Fix round 1 (look round 1)

Commits: `0080e3d` (shared helpers and the fxBreaker move), `e5370be` (the rest of the round). Branch
`claude/amazing-gauss-pxcxzh`.

### What was done, against task-2.1-review-1.md
- **Spec (Important 1).**
  - **Row 7:** `ShotDef.wall` and `wallBlocks(k)`. Seven blocks on either side of the outlet topple out (rotation about x), drop into the flood and ride off. They reuse the flood's chunk geometry, in `FloodIce.setBig`.
  - **Row 20:** `ShotDef.slow` scales `floodSpeed`, `floodHalf` (wider), the wave amplitude, the foam, and the speed of rafts and ice. `stateOf` returns `flowT`, the water's own clock: the integral of the slowing, so nothing jumps when the flood slows.
  - **Row 21:** `set: "botn"`, a side cut of slow water (`buildBotn`/`setBotn`).
    - The stones (the first 16 grains) and the sand sink; bigger ones fall faster. They drift a little downstream and lie on a bed that `botnBed` builds up.
    - The silt in the water clears as the load settles.
  - **Rows 12 and 17:**
    - A seated bottle in `toon.ts`. It is opt-in, on the `sit` arms branch with `prop ["bottle", k]`; `seatBottle()` gives the mouth and the palm. Kári pours into his cupped hand.
    - Sóley's framing looks past her into the side window.
    - Both shots are `inside` (a ShotDef flag, Minor 3).
  - **Kári's `shock`:** `FACES(row, k)` in `geo.ts`. Row 28 goes whistle → shock at k ≥ 0.6, and `cast.ts` reads it.
  - **Interior car daylight:** a new opt-in light, `cabin`. Lit `[1.45,1.38,1.25]`, shade `[0.6,0.55,0.56]` (warm grey, not the outdoor navy). It has a day look, `GRADE_CABIN` and strength 1. The cabin casts shadows (`build(g)`).
  - **Elements:**
    - black sand: the charcoal sand macro;
    - icebergs: 6 hero bergs lodged below the outlet, 5 jammed on the piers, and stranded blocks along the margins;
    - the little bridges: three girder bridges, plus the aerial road ×3 in that shot only;
    - the sigketill: a round bowl with an ink rim;
    - the shelf: a dome over the lake (see Important 2);
    - skafrenningur: near-lens streaks 2–4 m wide, 0.2 m flakes and kóf bands;
    - the cliff: see s_110 below.
- **Important 2:** `sneidLift(x, z, m)` falls off as `exp(-((z+40)/90)^2)`, tested (a dome, not a trough).
- **Important 3:**
  - In `jokull.ts`, `wob` is now a `noise()` sum capped at 20 m.
  - The crevasses are scattered fields on a 250 m tile (`kit:crevasse2`).
  - In `sandur.ts`:
    - The sand is a cool charcoal.
    - It has a painted macro texture (`kit:sandMacro`, 1024², about 600 m), patched in after twoTone.
    - The rivers are ink-rimmed ribbon meshes in a milky colour, drawn over the sand with `polygonOffset`.
- **Important 4 / G3:** 4 cloud cards sit on each shot's own heading, 1.7–2.8 km out and 9–16° up. They are visible in every outdoor still.
- **G1:** side keys on every shot. Faces turned to the lens (the cut, the cliff, the botn, the pit) take az 80–115, so they are lit, not navy.
- **G2:** tighter fog per set.
- **Minors:**
  1. `hh`, `r1`, `clamp01`, `smooth` and `sm` moved to the new `shared/math.ts`; `rp`, `C` and `mixC` moved to `shared/kit/batch.ts`. The copies are gone. `cards.ts` and `kafli01/geo.ts` import and re-export them.
  2. The sand is looked up by the name `"sand"`.
  3. The `inside` flag (see above).
  4. `buildLid` and `buildBotn` were added to the determinism and seed tests.
  5. Kári's shock (above).
- **`fxBreaker`** moved, not copied, from `kafli01/fx.ts` to `shared/look/fx.ts`. `kafli01/cast.ts` imports it from there.
- **Per-still must-fixes:** done as listed in the review. Where I departed from the reviewer's numbers, I list it here with the reason (the renders decided):
  - **s_10 (hook):**
    - The camera is on the west bank, 26 m off the water's edge, so the bank shows black in the foreground.
    - The sun is az −75 / el 16 (side-back): the waves read browner, and the cliff and bergs still split.
    - The crests break white only at the tops of the big waves (`w/amp > 0.95`).
    - The water's edge is a thin swash line. A wide light edge band was what turned the near water beige.
    - The flood grid is dense again about 150 m below the outlet, so the rapids' short waves are drawn instead of being stretched into swells.
  - **Breakers:** 4 cards, 14–22 m wide instead of 30–50 m. At 30–50 m they hid the outlet and row 7.
  - **s_30 (bridge):** camera at x 62, z 26, along the bridge, not 35 m straight downstream. From downstream, the crowns of the falling span filled the frame. The crowns are now 6–12 m.
  - **s_110 (berg):**
    - Sun az 115 / el 22: the face turned to the lens is lit; at az 70–85 it is in shade, navy.
    - The basalt albedos are `#8c8f98`/`#6c6f78`. The reviewer's `#3e4046`–`#55575e` as albedos rendered near-black even when lit, so I used them as on-screen targets.
    - The set's far clip is now 4000 m, beyond the sky dome's 3500 m. At 3000 m the dome was clipped, which made the navy sky.
  - **s_150 (sandur):** low on the road ahead of the car, 3/4 on its nose, sun −40/18. From car + [18, 6, 14], the gravel shoulder filled the frame.
  - **s_170 (log):** 3/4 from inside the pit toward its west corner, sun 80/45, so the face is lit and the side wall is shaded.

### Tests (TDD)
- **RED** for the new contract: `kafli02.world.test.ts` had 11 failed and 6 passed before the code. The failing tests covered:
  - the second sets;
  - rows 7, 12, 17, 20 and 21 present;
  - the determinism and seed tests with `lid` and `botn`;
  - the wall; slow/flowT; settle; FACES; seatBottle; stateOf;
  - the `sneidLift` dome.
- **RED** for the `cabin` light: `lights.test.ts` had 1 failed and 3 passed.
- **GREEN:**
  - `npx vitest run`: 13 files, 100 tests passed (kafli02.world 17/17, lights 4/4);
  - `npx tsc --noEmit` and `npx tsc -p tests --noEmit`: clean;
  - `pytest`: 129 passed, 2 skipped, 1 xfailed;
  - `tools/still_check.py`: all 13 stills pass, mean luma 0.31–0.71.
- The lights fingerprint test (day, golden, night and eruption presets, looks, grades and strengths) still matches: `cabin` and the overcast tweaks did not touch the finished films' presets.

### Regress
`tools/regress.sh` on a frozen worktree of `e5370be` (the committed tree, so no in-progress edit could leak into the bundle): **regress: all 11 stills byte-identical** (GeysirShort 100/800/1500, Kafli01 50/360/623/905/1376/1797/2147/2470), exit 0. Shared files touched this round: `shared/math.ts` (new), `shared/kit/batch.ts`, `shared/look/fx.ts`, `shared/cast/cards.ts`, `kafli01/{geo,fx,cast,build,hold}.ts` imports, `shared/look/toon.ts` (seatBottle), `lights.ts`/`grade.ts` (cabin, overcast), `shared/kit/{sandur,jokull}.ts`.

### Stills and sheet
- **Stills:** `natturufraedi/out/k2w/s_{10,30,50,70,90,110,130,150,170,190,210,230,250}.jpg`, at scale 0.5.
- **Sheet:** `natturufraedi/out/k2w/sheet.jpg`. The top row is the 13 sampler shots in timeline order; the bottom row is the pilot refs (Kafli01 50/360/623/1797/2147/2470, GeysirShort 100/800).
- **Sampler order (frame → row):**

  | Frame | Row | Still |
  |---|---|---|
  | 10 | 1 | hook |
  | 30 | 2 | bridge |
  | 50 | 3 | aerial |
  | 70 | 5 | sneid |
  | 90 | 12 | bottle |
  | 110 | 18 | berg |
  | 130 | 24 | skafl |
  | 150 | 26 | sandur |
  | 170 | 27 | log |
  | 190 | 7 | wall (new) |
  | 210 | 20 | slowing (new) |
  | 230 | 21 | botn (new) |
  | 250 | 17 | Sóley's window (new) |

### Honest self-score per still (/10, against the pilot row)

| Still | Row | Score | What reads | What still falls short |
|---|---|---|---|---|
| s_10 | 1, hook | 5.5 | Brown, choppy water racing out of a white snout; a black bank; white breakers at the outlet. | The snout's dome takes the top half; the bergs are small; "heavy and fast" only partly. |
| s_30 | 2, bridge | 6 | Truss along the frame with span 3 tipped and dropping; brown waves; jammed ice. | A pale soft mist card behind the truss reads as a box; the crowns are small. |
| s_50 | 3, aerial | 5 | Oblique: the ice cap, the braided rivers, the road line. | The sand is dark and blotchy; the bridges are tiny at phone size. |
| s_70 | 5, sneid | 6 | Lit cut: glowing chamber and dike, blue cave, inked ash layers, cauldron with the steam column fully in frame. | The lake and the lifted shelf are small at this distance. |
| s_90 | 12, bottle | 6.5 | Both kids belted; Kári pours into his palm; light headliner; warm cabin light. | The kids are about 35 % of frame height, not 55–60 %: both fit only at fov 44. No visible window patch or pillar shadow. |
| s_110 | 18, berg | 5.5 | Blue-grey columns; the flake with a black gap and an ice rope; frost spreading from the crack; grassy top and sky. | The frost feathers read as confetti; the flake's thickness is weak. |
| s_130 | 24, skafl | 6.5 | Red house, drift, kóf streaks across the wall, overcast sky, lantern. | The flakes look like round snowballs; no half-buried fence posts in the foreground. |
| s_150 | 26, sandur | 5.5 | The car nose-on on the road, a kid in the windscreen, the glacier hazy on the right. | The black sand is only a dark band; the gravel shoulder is about 15 %. |
| s_170 | 27, log | 6 | 3/4 into the pit's corner: layers, cobbles, the asphalt edge, a road post. | The diagonal wall shadow covers the right third. |
| s_190 | 7, wall | 5 | Ice blocks toppling from the outlet into the brown flood. | The outlet's cliff doesn't read as a wall; the snout reads as a dome. |
| s_210 | 20, slowing | 6 | The brown flood fanning out over black sand, stranded bergs, the glacier in haze. | The water's edge is saw-toothed (the grid meeting the sand). |
| s_230 | 21, botn | 4.5 | A side cut: stones and sand sinking through muddy water onto the dark bed. | It reads as a tank; a pale band at the top of the water; little context. |
| s_250 | 17, window | 6 | Sóley belted at her window; black sand and the glacier band outside; neutral cabin. | She faces the lens more than the window; the glacier is small. |

The mean is about **5.7**, up from about 5.3. No still is at 7 yet.

### Remaining concerns / for look round 2
- **s_230 botn** needs a rethink of its composition: perhaps a framed diagram with the bed and the water surface both clearly drawn, and grains with motion trails.
- **s_190:** the outlet should read as an ice cliff with an arch (the `jokull` kit has no cliff face at the outlet), not as a dome.
- **s_10:**
  - bergs closer to the lens;
  - the snout's shade swath is large.
- **s_210:** the saw-toothed water edge needs a finer grid at the margins, or a foam rim.
- **s_90:** to reach the 55–60 % height, one kid per shot or a wider cabin.
- `shared/look/toon.ts` was already about 1200 lines before this task; I added 40 lines to it (`seatBottle` and the sit-mode bottle) rather than split a shared file mid-round.

## Fix round 2 (look round 2)

**Commit:** `4114c0e` "Kafli 02: heimur — lagfæringar (umferð 2)".
**Scope:** Ruling 15. I fixed what holds whatever the camera. I did not tune the sampler framing. Four sampler cameras take the reviewer's numbers as given, so the stills show the new work: rows 1, 7, 17 and 21. Three small aims were needed to keep the new work in frame:
- the hook's look target moved 30 m east so the hero bergs are in frame;
- Sóley's lens was pulled back so she and the window both show;
- the log key's sign: see X1.

### What was done
- **X1, the key table.** `geo.ts` `KEYS` holds the default key per scene and set; `keyOf(s)` reads it, and `world.ts` uses it. No sampler shot sets its own key any more; a real shot still may.
  - Outdoor keys sit at |az| 105–125 and el 24–32. They come from beside or behind the lens's shoulder, so what faces the lens is lit and day shade is an accent.
  - The cabin's key is a low window light, az 100 / el 12.
  - The sign matters for a face turned obliquely to the lens. The log's cut face turns to the lens's right, so its key is +120, not the reviewer's −120: at −120 the face went navy again. The botn's face turns left, so its key is −120.
- **X3.** `mistB` is deleted.
  - The pale "box" behind the bridge truss is still there. It is not a card: it is Lómagnúpur, the box-shaped mountain, hazed by the fog. I left it, because it is the real mountain's shape. If it still reads as a box, 2.2's framing or a lower fog on that shot can drop it.
- **X4.** The sand macro (`kit:sandMacro2`) is now painted, not blurred:
  - lumpy closed shapes with hard edges at α .34–.38 and a darker 1.5 px rim: gravel bars along the flow, damp hollows, moss;
  - a 300 m tile, times a second octave of itself at 83 m, rotated, kept to mean 1.
  - Review minor 1: the shader cache key is now built on the previous key (`k0() + "|sandMacro2"`).
- **X5, the portal.** The shared `jokull` kit has an opt-in `portal: { u, half, h }`. With it:
  - The snout keeps its cliff and makes it sheer across the outlet and about 40 m either side: a 1 m ramp instead of 16 m.
  - The kit builds `"portal"`: a near-black `#1a2633` mouth, an ice-blue extruded rim, and an ink tube along the arch's edge.
  - The crevasse texture runs up the sheer faces instead of being stretched flat.
  - The plain uses it at `PORTAL = { half: 56, h: 17 }`: 112 m wide, about the flood's width there.
  - Row 7: `wallBlocks` stand on the cliff's lip over the arch (y0 = the cliff top) and fall out into the flood.
- **Row 21, botn: a new concept.** The new file `botn.ts` cuts through the plain itself at `BOTN.at = [530, −3.7, −450]`, clear of the rivers, the road and the flood. The plain's sand has two holes there, and `buildBotnLid` fills them in every other shot. The cut shows:
  - under the banks, layered sediment (the log's painter);
  - under the channel, the old bed, then the new layer in tan with an ink line on top, built up by `botnBed`;
  - the water as a silty, see-through face that clears as the load settles;
  - stones 0.2–0.4 m across and sand sinking through it, each with a motion-trail card while it falls;
  - the channel's calm water (`flood.ts` `buildSlowWater`: rippled, streaked, foam) running north between its banks to the glacier;
  - an inked top edge.

  The pale back wall and the orange slab are gone. Stones now sink faster than sand (`v = 0.5 + 9r`), and the sand starts in the upper water; the landing time is refined by bisection.
- **s_70, sneid.**
  - `iceLayers3` tiles: 3 whole waves per tile, so no seams.
  - The lake is `#2c78b8` with a lighter wavy band under its top and a wavy ink top line.
  - The water stands at 0.64 of the lift instead of 0.72, so the dark gap under the shelf is about 1.3× wider.
  - The shelf's smoothstep is 40 m instead of 22 m, a rounder dome.
- **s_210, the flood.**
  - `floodGrid()` adds 22 rows per side in |q| 0.85–1.05, and caps the z step at 5 m from the outlet to z 1600.
  - A foam rim about 2 m wide in metres (weight .55) where the water meets the sand.
  - `floodHalf` spreads in tongues as `slow` rises.
  - As it slows, the streak map fades to 40 % (a shader uniform), the water moves toward silty tan `#8a6a48`, and the sky in it rises from .05 to .25.
  - A white tongue out of the arch: 60 m long, weight .8.
  - The breakers are 18–25 m, spread across the arch's mouth.
- **Hook bergs.** `HERO` moved to `geo.ts`. Four of 10–15 m sit in the middle 120–300 m below the arch.
  - They are built tall: flatness .7 instead of 3.2/r, which squashed a 15 m berg to 3 m under the crests.
  - They sink only 0.1 r.
  - `bergRise(r)` (their lowest top above the water) is at least 4 m. They are visible in `s_10`.
- **Aerial bridges.** `roadAir` is a group. Each of the three bridges is a pale `#e9e6de` slab, 3× the road's width plus 2 m, inked by its edges, with a dark shadow quad on the river.
- **Row 17, Sóley.**
  - `ShotDef.carX` with `carOf(s, f)` stages the car at that x on the shot's first frame. World, cast and story all use it. Row 17 is staged at x 200, just east of the bridge, where the glacier is nearest.
  - `FACES(17)`: `soleyLook 1` and `soleyY −0.3`, so she looks up and out.
  - She whistles first (the Skotlisti's `whistle`, whose eyes are dashes). At k ≥ 0.45 she turns `curious` (open eyes, brows up), so her eyes can be seen on the window. Task 2.2 can time this to the words or keep her whistling.
- **Code minors.** The sandur cache key (above); the dead `side * 0` in the skafrenningur loop is gone.
- **Regress:** see below.

### Tests (TDD)
- **RED:** the new `tests/kafli02.round2.test.ts` had 15 failing tests before any code:
  - X1: the key table, and no per-shot keys;
  - X5: the portal keeps the cliff, the kit builds the arch only when asked, the plain's arch is as wide as the flood;
  - row 7's blocks on the lip;
  - the hero bergs' size, place and rise;
  - the lobes; the margin grid;
  - botn: on the plain and clear of the rivers, the road and the flood; stone sizes; the set's parts and trails; the lid;
  - `carOf`; Sóley's `soleyY`;
  - the aerial bridge slabs.

  Sóley's `whistle` → `curious` change had its own RED test (1 failing) before the code.
- **GREEN:**
  - `npx vitest run`: 14 files, 115 tests passed;
  - `tsc --noEmit` and `tsc -p tests --noEmit`: clean;
  - `still_check`: all 13 pass (luma 0.29–0.72).
- **Existing tests adjusted:**
  - the world test imports `buildBotn` from `botn.ts`;
  - the settle test caught the faster stones overshooting the bed by one step, hence the bisection;
  - `FACES(17)` is checked at k 0.2 (whistle) and 0.8 (curious).

### Regress
`tools/regress.sh` on a frozen worktree of `4114c0e` (the final commit), with `REGRESS_OUT` pointed at the main tree, so its outputs are KEPT in `natturufraedi/out/regress/{GeysirShort,Kafli01}/*.jpg` (written 19:18-19:19) for the reviewer to `cmp`: **regress: all 11 stills byte-identical**, exit 0 (GeysirShort 100/800/1500, Kafli01 50/360/623/905/1376/1797/2147/2470). I re-checked them with `cmp` against `tests/fixtures/regress/` afterwards: 11 same. Shared files touched this round: `shared/kit/jokull.ts` (opt-in portal), `shared/kit/sandur.ts` (macro, cache key); only Kafli 2 uses either kit.

### Stills and sheet
- **Stills:** `natturufraedi/out/k2w/s_{10,30,50,70,90,110,130,150,170,190,210,230,250}.jpg` (scale 0.5). There are no new sampler shots this round.
- **Sheet:** `natturufraedi/out/k2w/sheet.jpg`, with the pilot row below.

### Self-score per still (/10)
Conservative: the reviewer scored 0.3 under me last time.

| Still | Score | Why |
|---|---|---|
| s_10, hook | 5.5 | The arch reads: dark mouth, blue rim, ink line, breakers. The hero bergs stand on the flood. But the flood is a thin diagonal at this camera, the snout's lavender shade swath is large, and the painted sand reads as crude polygons. |
| s_30, bridge | 5.5 | The mist card is gone. Lómagnúpur's hazy box still sits behind the truss; the framing is unchanged (2.2's job). |
| s_50, aerial | 6 | Painted sand. The bridge slabs are small at phone size even at 3×. |
| s_70, sneid | 6.5 | No seams; the lake has a band and an ink line; the gap is wider. Same framing. |
| s_90, bottle | 6 | Unchanged except the X1 cabin key. The headliner still takes the top of the frame (framing). |
| s_110, berg | 5 | Lit grey basalt with blue shade patches on the facets. Still head-on (2.2's 3/4 view will help); the frost still reads as confetti. |
| s_130, skafl | 6 | Unchanged; the overcast key moved to −115/28. |
| s_150, sandur | 5 | The car's side is now lit mustard. It is still "a car on a road" until 2.2's high chase. |
| s_170, log | 6 | The face is fully lit; the shade is only on its own side wall. |
| s_190, wall | 5.5 | Blocks break off the cliff's lip over a dark arch, with breakers and the flood toward the lens. The snout over it is still a big white dome. |
| s_210, slowing | 5.5 | A smooth, lobed edge with a foam rim, no saw-teeth; brown water fanning over the sand. The painted sand patches are crude. |
| s_230, botn | 5 | It reads as a cutaway at last: the channel's water receding to the glacier, the layered cut, stones sinking with trails, the new layer. But the water section is a flat grey-tan, and the top's water is lighter than the section. |
| s_250, window | 5.5 | Over her shoulder, eyes open toward the window, the glacier band bigger in it. Her face is large and the window small: framing for 2.2. |

The mean is about **5.6**.

### Concerns / left for 2.2 or round 3
- The X4 sand shapes may be too blocky up close (`s_10`, `s_210`); they could take more, smaller shapes or a lower alpha.
- The pale "box" behind the bridge is Lómagnúpur in fog.
- The hook flood at the reviewer's camera is thin. That is a matter of 2.2's framing or flood width at the outlet, not of the world.
- `s_110`'s blue facet patches come from the heightfield's relief under the X1 key. A smoother relief, or the 3/4 view, should fix them.
- `toon.ts` was not touched this round.
