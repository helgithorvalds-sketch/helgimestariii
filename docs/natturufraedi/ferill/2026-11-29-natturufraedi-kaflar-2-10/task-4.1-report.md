# Task 4.1 report: Kafli 04 world (sets, cast, lights)

**Status: DONE_WITH_CONCERNS.** All seven sets, the shared `eldhus`, the sampler, `Kafli04` and the 1930 grade are built, tested and pushed.
- Regress is byte-identical. The Kafli 02 and 03 stills are byte-identical by `cmp`.
- My conservative self-score is a mean of about **5.45**. No still is at 7 yet.
- The weakest are the wide laugar shot, the two map shots, the brake close-up and the reservoir.

**Commits** on `claude/amazing-gauss-pxcxzh`, pushed:
- `9076727` the shared moves;
- `5b89943` the world;
- `dd6f760` the look pass.

---

## 1. What I built, scene by scene

The sampler (`src/kaflar/kafli04/story.ts`) has 22 shots of 20 frames each, one per Skotlisti row whose world differs. Its stills are at frames 10, 30, …, 430. Sets are built **lazily**, the first time a shot needs them (`World.set`), so a still only builds its own set.

| still | row | set (file) | what is on stage | light |
|---|---|---|---|---|
| s_10 | 1 | `bad` (bad.ts) | Sóley, in her lopapeysa with a towel on her shoulder, has her hand under the shower stream (`pained`). Smell lines rise to her nose and an inked steam cloud hangs under the ceiling. The shower is tiled blue to the ceiling; the duck curtain is pulled back. | day |
| s_30 | 2 | `eldhus` (shared) | Kári leans over the sink sniffing the hot stream (`grin`). Smell lines, steam wisps, the window onto Akureyri. | day |
| s_50 | 3 | `laugar` (laugar.ts) | Þvottalaugar in 1930: the trench for the pipe with concrete conduit sections, two workers in flat caps, the dark washhouse, steam columns over the pool and the hot stream. | fortid |
| s_70 | 4 | `laugar` | A woman in a long skirt reaches into her wash tub on the bank (`neutral`). The steaming stream is behind her and a second woman stands at the edge. | fortid |
| s_90 | 5 | `laugar` / kort | Map shot. The orange pipe line with a dark outline is drawn 55–70 % of the way from the steaming springs (foreground) toward the school's glow, with the town and the bay beyond. | fortid |
| s_110 | 6 | `skoli` (skoli.ts) | Three 1930 kids behind the hot cast-iron radiator, palms on it, glowing (`relief`). Heat shimmer and a warm glow; the window behind shows the 1930 roofs and the bay. | fortid |
| s_130 | 7 | `baer` / loft (reykjavik.ts) | Reykjavík 1930 from the air. The 70 warm houses round Austurbæjarskóli are in warm paint with glowing windows and a warm halo. The other ~2 550 houses are grey and cold. The bay and Esja lie beyond. | fortid |
| s_150 | 8 | `baer` / loft | Black smoke rises from every cold chimney (never from the warm 70) and lies over the town as a dark layer. The sun is dimmed (`stateOf.sun`). | fortid |
| s_170 | 8 | `baer` / gata | A 1930 street: houses either side, smoke from the chimneys, a dark sky. A boy coughs in the street (`pained`, hand to his mouth). | fortid |
| s_190 | 9 | `baer` / kort | Map shot. The long 1943 pipe line runs from Öskjuhlíð across the countryside to the glow at Reykir. | fortid |
| s_210 | 11 | `bad` | Sóley holds her nose and looks up at the shower head (`whistle`). Her hand is drawn over her face (`handOver`). | day |
| s_230 | 15 | `eldhus` | The tap is off. Kári blows on his fingertips like a magician (`grin`): hands at his mouth, a puff of breath, sparkles. | day |
| s_250 | 18 | `brekka` (brekka.ts) | Sóley in her yellow helmet on her 3D bike at the top of the long hill (`grin`). The bike is in profile and her card faces the lens. The slope falls behind her to the town on the shore of Eyjafjörður. | clearday |
| s_270 | 19 | `brekka` | Close on the front rim brake while moving: the side-pull calliper, its pads on the rim, the cable to the lever. A heat glow and shimmer begin. | clearday |
| s_290 | 20 | `brekka` | The foot of the hill. Sóley stands by the bike, hissa (`shock`), not touching it. Heat shimmer over the brake; the drawn thermometer has shot up. | clearday |
| s_310 | 24 | `virkjun` / lon (virkjun.ts) | The dam (a rockfill face with berms and a crest road) across the deep canyon. The blue reservoir behind it fills the highland valley to Brúarjökull. | clearday |
| s_330 | 26 | `virkjun` / sneid | Cut through the mountain: layered basalt, the reservoir at the top left, the tunnel to the 400 m vertical shaft with water rushing down it (animated), the lit machine hall at its foot, the tailrace to the valley. | clearday |
| s_350 | 27 | `virkjun` / sneid | The same, with five Hallgrímskirkjur (74.5 m each) stacked beside the shaft. Their top falls short of the shaft's top (`churchTop(5) < SHAFT.top`, tested). | clearday |
| s_370 | 28 | `virkjun` / salur | The underground machine hall: the open pit with the huge blue wheel turning, the generators, the crane, the warm lamps, the cables with glowing pulses running out to the tunnel. | evening |
| s_390 | 30 | `bad` | Steam clouds spread across the bathroom toward the open window and out of it. The mirror is misted (`setBad mist`). | day |
| s_410 | 31 | `eldhus` | Sóley at Kári's turns the tap on (`smile`). A new hot stream runs into the sink; Kári is beside her. | day |
| s_430 | 32 | `eldhus` | Both wrinkle their noses and burst out laughing (`laugh`), with smell lines. | day |

### Shared set `eldhus` (`src/shared/sets/eldhus.ts` + `eldhus-paint.ts`)

`buildEldhus({ seed?, marks, stove, table: "tomt" | "sodavatn" | "pankokur", view: "vetur" | "sumar" })` builds Kári's kitchen in Akureyri.

Every kitchen has:
- the counter along the back wall, with a steel basin cut into the worktop;
- the mixer tap under the window onto the town and Eyjafjörður (exported as `TAP_MOUTH` and `TAP_LEVER`);
- the upper cupboards, the fridge with its magnets and drawing, the table and two chairs;
- the door frame to the hall in the left wall;
- a clock, a calendar and the pendant lamp.

The options add only their own part, and each is tested to leave the rest of the kitchen unchanged:
- `marks`: Kári's pencil marks with years 2018–2025 on the jamb, at 0.96–1.44 m. These are for chapter 9.
- `stove`: a cooker with its hood against the right wall, for chapter 8.
- `table`:
  - `"sodavatn"` adds the bottle, the glass with ice and the box of blocks (chapter 6);
  - `"pankokur"` adds the pancakes, jam and sugar (chapter 8).
- `view`: only the window's painting changes.

`setEldhus` sets the lamp per kitchen. The layout constants are exported: `ROOM`, `COUNTER`, `SINK`, `WINDOW`, `DOOR`, `MARKS`, `TABLE`, `STOVE`, and `SPOTS` for where cards stand.

### Lights

- **New `fortid` (1930) preset.** It is a member of `DAYLIGHT` and passes every rule of the pack: near-neutral key, shade lifted, fog = the sky's horizon `#a7b5c8`, `inkFog` 0.85.
- **Its grade, `GRADE_FORTID`, is the warm sepia:**
  - lifted blacks (0.035) and soft whites (0.985);
  - saturation [0.76, 0.8, 0.74];
  - warm shadows, mids and highlights;
  - vignette 0.3.
- **The fingerprint is unchanged.** As the brief asks, `fortid` is not added to `FINISHED` until the chapter ships.
- **Interiors reuse existing presets:**
  - `bad` and `eldhus` use the pilot's own `day` (its `stofa` light, the approved bar), with the key at az 120 / el 40, warm lamps and a window;
  - the machine hall uses `evening` (warm lamps, cool shade).
- **Outdoors today** (brekka, lon, sneid) uses `clearday`.
- **Keys (`geo.ts KEYS`):**
  - outdoor |az| 112–125, el 24–28;
  - aerials and maps (kort, loft, lon) el 16.

### Cast

- **Recurring.** Sóley and Kári use `pained`, `grin`, `shock`, `laugh`, `whistle` and `smile`. `FACES(27)` gives Kári `shock` for the inset.
- **New 1930 outfits** (chapter-local in `cast.ts`):
  - women in long skirts with buns;
  - workers in flat caps, two with moustaches;
  - kids in lopapeysur, knickerbockers and dresses with braids;
  - people in the street.
- **Sóley's helmet.** It is the new opt-in hat `"helmet"`.
- **The bike** is 3D (`buildBike`). `poseBike` places it on the road, pitched with the hill, and turns its wheels. Her card stands on the pedals with her hands on the grips (`reach`).

---

## 2. Shared moves (each on its first reuse, pure; commit `9076727`)

| What | From → to | Proof it is pure |
|---|---|---|
| `fxPuff`, `steamBillows`, `fxSteamCol`, `wispLayers`, `fxSteamWisp` | `kafli01/fx.ts` → `shared/look/fx-world.ts`. Kafli 01 re-exports them, and a test checks they are the identical functions. | regress 11/11 |
| `chimneyAt(o)` | Pulled out of `barujarnshus` (same arithmetic in the same order), which now builds from it | regress 11/11; test: its top = the house box's max − cap |
| `onCard`, `handOn`, `facingTo` | `kafli03/cast.ts` → `shared/cast/cards.ts`. Kafli 03 imports them. | Kafli 03 stills `cmp`-identical |
| `glassMat` | Exported from `houses.ts`; no behaviour change | regress |
| `HouseCache` (new, opt-in) | In `houses.ts`: each shape is built once and stamped with any wall and roof colour and any glass. Kafli 04 uses it twice (1930 town, Akureyri). | Not used by finished films |
| `hat: "helmet"` (new, opt-in) | `toon.ts`, one branch of 8 lines; the file is now 1294 lines | regress 11/11 |

**Kafli 02 and 03 stills were unchanged by `cmp`.**
- I rendered them from a git worktree of HEAD `0e5e1de` (`…/scratchpad/k23cmp/base/`) and from my tree (`…/scratchpad/k23cmp/new/`).
- The five stills compared were `k2_10`, `k2_130` (the skafl house), `k3_50` (the ceremony; uses `handOn`), `k3_210` and `k3_270` (Kári's carry hands). All five are **identical**.

---

## 3. Tests (TDD)

**RED** was recorded before any implementation: `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t41/red-1.txt`.
- `kafli04.world.test.ts` failed with "Cannot find module ../src/kaflar/kafli04/story".
- `eldhus.test.ts` failed with "Cannot find module …/shared/sets/eldhus".
- The lights test failed with "expected DAYLIGHT to contain fortid".
- The shared-moves test failed with "chimneyAt is not a function" and a missing `fx-world`.

**GREEN.** These test files are new or changed:
- **`tests/kafli04.world.test.ts`** (17 tests):
  - the sampler is contiguous, 20 frames per shot;
  - the Skotlisti is parsed (32 rows) and every 3D scene {bad, baer, brekka, eldhus, laugar, skoli, virkjun} has a shot with `is3D`;
  - every world-distinct row has a shot, including the sub-sets kort/loft/gata/lon/sneid/salur;
  - the light per scene;
  - the keys: outdoor |az| 100–130 and el 22–32, aerials el 14–18;
  - 11 builders are deterministic for a fixed seed, and the land, hill and highland change with the seed;
  - the town: exactly 70 warm houses, the nearest to the school (within 450 m), every house on land;
  - the pipes: the ends, the lengths (1943 more than 3× 1930) and lying on the land;
  - the hill: the road falls monotonically, at least 300 m long, at least 25 m drop; the bike rides on it and its wheels turn;
  - the shaft is 400 m, the lake is above its top, 5 × 74.5 m falls short;
  - `FACES` per row;
  - `stateOf` ramps, and the smoke dims the sun;
  - `describeDaylightChapter` (`tests/helpers/daylight.ts`).
- **`tests/eldhus.test.ts`** (9 tests): the options, "an option only adds its own part", the view, the layout (sink under the window, tap over the basin), the marks climbing with the years, and `SPOTS`.
- **`tests/shared-moves-k4.test.ts`** (3 tests): the re-export identity, `chimneyAt`, the helmet.
- **`tests/lights.test.ts`** gained a test: `fortid` is a sepia grade (less colour, warm mids and highlights, lifted blacks, a heavier vignette).
- **`tests/daylight.test.ts`**: the `DAYLIGHT` list test now includes `fortid`.

**Totals:**
- vitest: **211 passed** (was 181);
- `tsc --noEmit` and `tsc --noEmit -p tests`: OK;
- pytest: 129 passed, 2 skipped, 1 xfailed;
- `still_check out/k4w/*.jpg`: exit 0.

---

## 4. Regress

`tools/regress.sh`: **all 11 stills byte-identical**. I ran it:
- after the moves;
- before each commit;
- again on the committed, clean tree after `dd6f760`.

The outputs are kept in `natturufraedi/out/regress/` and the log is `…/scratchpad/t41/regress-post.txt`.

---

## 5. Measurements

The reviewer's `stats.py` and `haze.py` were run on `out/k4w/s_*.jpg`.

| still | luma | massStd | busy | sat | warm(R−B) | pale | mud |
|---|---|---|---|---|---|---|---|
| s_10 bad | 0.688 | 0.160 | 0.074 | 0.29 | −0.004 | 0.41 | 0.00 |
| s_30 eldhus | 0.513 | 0.200 | 0.078 | 0.41 | +0.019 | 0.22 | 0.03 |
| s_50 laugar | 0.561 | 0.150 | 0.022 | 0.32 | +0.061 | 0.26 | 0.18 |
| s_70 laugar | 0.558 | 0.148 | 0.025 | 0.36 | +0.097 | 0.27 | 0.06 |
| s_90 map 1930 | 0.557 | 0.097 | 0.036 | 0.32 | +0.090 | 0.20 | 0.56 |
| s_110 skoli | 0.595 | 0.148 | 0.118 | 0.30 | +0.155 | 0.35 | 0.07 |
| s_130 loft | 0.574 | 0.090 | 0.043 | 0.29 | +0.084 | 0.17 | 0.43 |
| s_150 smoke | 0.426 | 0.172 | 0.030 | 0.34 | +0.067 | 0.15 | 0.38 |
| s_170 street | 0.400 | 0.079 | 0.024 | 0.31 | +0.055 | 0.02 | 0.46 |
| s_190 map 1943 | 0.580 | 0.099 | 0.011 | 0.26 | +0.058 | 0.27 | 0.41 |
| s_210 bad | 0.715 | 0.191 | 0.062 | 0.26 | +0.051 | 0.55 | 0.01 |
| s_230 eldhus | 0.577 | 0.207 | 0.089 | 0.43 | +0.086 | 0.19 | 0.01 |
| s_250 hill top | 0.473 | 0.137 | 0.047 | 0.38 | −0.095 | 0.03 | 0.01 |
| s_270 brakes | 0.464 | 0.149 | 0.078 | 0.31 | −0.062 | 0.16 | 0.04 |
| s_290 hill foot | 0.538 | 0.137 | 0.079 | 0.49 | +0.004 | 0.09 | 0.01 |
| s_310 reservoir | 0.435 | 0.103 | 0.027 | 0.51 | −0.258 | 0.05 | 0.31 |
| s_330 cut | 0.352 | 0.170 | 0.038 | 0.38 | −0.054 | 0.00 | 0.12 |
| s_350 churches | 0.366 | 0.168 | 0.050 | 0.37 | −0.068 | 0.02 | 0.11 |
| s_370 hall | 0.413 | 0.135 | 0.061 | 0.47 | −0.023 | 0.00 | 0.22 |
| s_390 steam | 0.808 | 0.111 | 0.070 | 0.14 | +0.004 | 0.56 | 0.04 |
| s_410 eldhus | 0.635 | 0.170 | 0.100 | 0.42 | +0.182 | 0.22 | 0.01 |
| s_430 eldhus | 0.613 | 0.183 | 0.105 | 0.42 | +0.160 | 0.20 | 0.01 |

**Reading the numbers:**
- **Outdoor haze.** The pale share is low on the outdoor daylight shots (0.02–0.09 on the hill, the reservoir and the street), so the haze rule holds.
- **Bathroom pale share.** The bathroom (s_10, s_210, s_390) has a pale share of 0.41–0.56 and luma up to 0.81. The "pale" here is white wall paint, the basin and the steam itself, not haze. In the pass I already re-tiled the shower blue, which took s_10 from 0.61 to 0.41.
- **1930 brown share.** The 1930 town and maps (s_90, s_130, s_170, s_190) have a brownMud share of 0.41–0.56. That is the sepia grade by design, but the reviewer may judge it muddy. I already softened the mids (saturation 0.72 → 0.8, `tintM` less warm) and moved the grass toward green; mud went from 0.56/0.44/0.48 to 0.56/0.43/0.46.

---

## 6. Stills and sheet

- **Stills:** `natturufraedi/out/k4w/s_10.jpg` … `s_430.jpg` (22 at scale 0.5).
- **Sheet:** `natturufraedi/out/k4w/sheet.jpg`. Row 1 has our 22; row 2 has the pilot refs Kafli01 50, 360, 623, 2147 and 2470, and Geysir 100 and 800.

---

## 7. Self-scores (conservative, against the pilot row)

| still | score | what holds it below 7 |
|---|---|---|
| s_10 row 1 | 6 | The stream is still thin. The soft steam is faint (the inked cloud carries it). The towel is a little stiff. |
| s_30 row 2 | 6 | The stream into the sink is small; the "sniff" pose is only a lean. |
| s_50 row 3 | 4.5 | The workers are stiff and small. The white conduit boxes dominate the foreground; the steam is far off. |
| s_70 row 4 | 5 | One woman reads well. The second is cut by the frame edge; the lower half is flat meadow. |
| s_90 row 5 | 4.5 | The map line reads, but the town is rows of dark dots. |
| s_110 row 6 | 6 | Faces glow and the radiator reads. Their hands on it are hidden behind its top bar, and the floor shows too much. |
| s_130 row 7 | 5.5 | The warm knot against a grey town, with Esja, reads. The foreground grass is empty and the houses are dots. |
| s_150 row 8 | 5 | The smoke lies as a dark layer, but the plumes off individual chimneys are weak. |
| s_170 row 8 | 5.5 | It reads as a smoky 1930 street, but only one cougher is in frame. |
| s_190 row 9 | 4.5 | A line across green; the town is barely visible and Esja is not. |
| s_210 row 11 | 6 | Hand on nose and looking up read; the room is pale. |
| s_230 row 15 | 5.5 | The magician gesture only half reads. |
| s_250 row 18 | 5.5 | Hill, town and fjord read, but Sóley is only about 25 % of the frame height. |
| s_270 row 19 | 4.5 | The calliper reads, but it is a white bracket; there is no hand on the lever and the motion barely reads. |
| s_290 row 20 | 6.5 | Shock, helmet, the hot brake and the thermometer all read. |
| s_310 row 24 | 4.5 | The dam reads as a wall in a canyon, but the composition is weak: a big empty canyon foreground. |
| s_330 row 26 | 5.5 | A clear diagram. The ground on top is flat brown and the lake small. |
| s_350 row 27 | 5.5 | The churches read as stacked towers; small at phone size. |
| s_370 row 28 | 5.5 | The wheel and pulses read. The walls are too violet and the hall's depth is not shown. |
| s_390 row 30 | 5.5 | Steam clouds spread and the mirror mists, but it is pale overall. |
| s_410 row 31 | 6 | Both kids, the tap and the stream read; the table corner intrudes. |
| s_430 row 32 | 6.5 | Both laugh with clear faces; a plain composition. |

**Mean ≈ 5.45.** The rooms and the cast shots are 5.5–6.5. The 1930 aerials, the maps, the dam and the brake close-up are 4.5–5.5.

---

## 8. Files changed (`0e5e1de..dd6f760`, 30 files)

**New:**
- `src/kaflar/kafli04/`: `Kafli04.tsx`, `geo.ts`, `story.ts`, `world.ts`, `cast.ts`, `fx.ts`, `paint.ts`, `bad.ts`, `skoli.ts`, `reykjavik.ts`, `laugar.ts`, `brekka.ts`, `virkjun.ts`;
- `src/shared/sets/eldhus.ts` and `eldhus-paint.ts`;
- `src/shared/look/fx-world.ts`;
- `tests/kafli04.world.test.ts`, `tests/eldhus.test.ts`, `tests/shared-moves-k4.test.ts`.

**Modified:**
- `src/Root.tsx`, `src/kaflar/registry.ts`;
- `src/shared/look/lights.ts` and `grade.ts` (`fortid`);
- `src/shared/look/toon.ts` (helmet);
- `src/shared/kit/houses.ts` (`chimneyAt`, `glassMat` export, `HouseCache`);
- `src/shared/cast/cards.ts` (the moved helpers);
- `src/kaflar/kafli01/fx.ts` (re-export);
- `src/kaflar/kafli03/cast.ts` (imports);
- `tests/lights.test.ts`, `tests/daylight.test.ts`.

Every file is under 300 lines except `toon.ts` (1294, +8). The lines are long, though.

---

## 9. Concerns

1. **No still is at 7.** The mean is ≈ 5.45. The 1930 aerials and maps, the dam, the wide laugar shot and the brake close-up need a look round. Much of it is per-shot framing for 4.2 (subject size, sky share, fewer empty foregrounds); some is world work (see below).
2. **World items still weak:**
   - the 1930 houses read as dots from the air (they could be bigger or less dense, with brighter roofs);
   - the chimney plumes in the aerials are weak;
   - the brake calliper reads as a white bracket (it needs darker metal, red pads and her hand on the lever);
   - the dam's composition;
   - the machine hall's violet walls (evening shade on grey rock);
   - the bathroom's pale share.
3. **Interior light is not a new preset.** I read "Lights: day, interior" as the existing interior presets:
   - `day` for the rooms, which is the pilot's `stofa` light;
   - `evening` for the hall.

   The only new preset is `fortid`. If a dedicated daytime-interior preset is wanted, it is a small opt-in addition.
4. **No `people` option on `eldhus`.** The plan's option object lists `people: …`, but the people are always the chapters' own cards. The set exports `SPOTS` (sink, sinkLeft, sinkRight, stove, table, door) instead.
5. **Staging liberties:**
   - **The classroom radiator stands about 0.7 m out from the window wall.** This is so the kids can face the room with their palms on it. A wall-hung radiator puts the kids between the lens and the radiator, with their backs to it.
   - **Row 18 uses the cartoon convention:** the bike is in profile and Sóley's card faces the lens. This is the composition that shows "efst í langri brekku með bæinn fyrir neðan" in a vertical frame.
   - **Row 19 omits her card.** At brake distance it fills the frame, so her hand is not on the lever yet.
6. **Row 27's Kári inset (`shock`) is not staged in the world.** It is an overlay for 4.2; `FACES(27)` gives his face.
7. **Weight of the 1930 town.** It has 2 617 houses, about 3.2 M vertices, and builds in about 1.2 s through `HouseCache`. Stills render in about 12 s at scale 0.5. A final render's chunks of loft and gata shots will be the slowest. The plan is denser in the core and sparse outside, so it could be thinned further if renders are slow.
8. **Lazy set building in `World`.** This departs from Kafli 3's build-everything-in-the-constructor. It is deterministic: the same set is built once per page.
9. **`fortid` is not in the `FINISHED` fingerprint,** per the brief. The daylight test's `DAYLIGHT` list now includes it.
10. **The sampler's DOF is the daylight pack's,** cInf 8 at ground level and 6 on aerials. The map lines sit inside the tilt-shift band but go soft at the frame ends.

---

## Fix round 1 (world round 1)

**Commits:**
- `9866ce5` "Kafli 04: heimur — lagfæringar (umferð 1)". It is on top of `54a849f`, Task 3.1's round 2; I read that commit before touching shared code.
- `34ffe90` "Kafli 04: heimur — lagfæring á halla höfuðs Sóleyjar (umferð 1)", for the late find below.
- Both are pushed to `claude/amazing-gauss-pxcxzh`.

### What I did

**I1: the warm-seventy windows.**
- The glass is made by the `warmGlassMat()` factory inside `buildTown`. A page whose first shot is the bathroom now still builds it correctly.
- The glow is set per draw: `onBeforeRender` on the `warmWindows` mesh reads `town.userData.warm`, and `onAfterRender` resets it to 1. `world.ts` calls only `setTown(town, {warm})`.
- Tests: an order test (bathroom first, then row 7), and a two-World crossfade test (rows 7 and 8). The second checks that the shared glass is untouched outside a draw and that each draw sees its own World's glow.
- **M1:** the `cable` key is split into `bikeCable` and `hallCable`.

**I2: the `eldhus` marks are data.**
- `marks: boolean | readonly Mark[]`, where `Mark = {h, label, who?}`.
- `DEFAULT_MARKS` is Kári's list, unchanged. `MARKS_AT` gives the jamb's frame for a live line.
- `marksTex(marks)` is keyed by a hash of the list. Each `who` has its own pencil colour and column: Kári grey on the left, Sóley red on the right, others blue.
- Kafli 04's kitchen stills s_410 and s_430 are **cmp-identical** to a render of a clean `54a849f` worktree, after the late find below.
- **M8:** `chairs: 2 | 4` (the extra two are their own `moreChairs` part) and `seats(n)`, which gives `{at, yaw}` per chair.

**I3: the 1943 pipe grows from the town to Reykir.** `PIPE_1943` is reversed, and the world test checks the direction.

**I4: the graded polar ground is shared.**
- It moved to `src/shared/kit/terrain.ts` as `gradedPolarGround({centre, rMax, step:[min,k], na, uvScale, height, colour})`.
- It is used by `reykjavik.ts`, `brekka.ts` and Kafli 03's `buildOk`.
- Kafli 03 stills k3_10, 30, 50 and 130 are **cmp-identical** to a render of a clean `54a849f` worktree.

**T1: the 1930 town from far off (s_90, s_130, s_190).**
- `HouseCache.addLod` draws a low-detail house: wall box with gables, roof, chimney and a window band, about 100 vertices.
- The far town uses it (`buildTown({lod})`). It is over 10× lighter, tested.
- The street set `townStreet` keeps detailed houses within 420 m of the street.
- The roofs are a lighter, mid grey-brown (`ROOFS_1930`, luma 0.4–0.6, tested); the warm seventy are a step brighter.
- `FAR_INK` drops the ink beyond about 0.8–1.6 km, so the houses no longer read as black beetles.

**T2: the coal smoke (s_150, s_170).**
- Each cold chimney near the shot has an upright `fxSmokeCol` column that rises and leans: 46 m in the aerial (about 30 % of cold chimneys), 22 m on the street (all of them).
- Flat `fxSmog` sheets lie over the roofs.
- `smokeLook` takes the sky stops, the fog and the clouds toward a brown-grey (`#5a5048`), quantized to quarters; the clouds are hidden at smoke ≥ 0.5.
- **M10 for 4.2:** the dimmed key writes the page-global look, so don't crossfade a smoke shot into a clean one.

**H1: hot metal (s_110, s_270, s_290).**
- The brake calliper is dark gun-metal (`#4a4e56`), with larger red-brown pads.
- The fork is the frame's teal; the mudguards are dark.
- The `rimGlow` arc glows by its own bike's heat. This is set per draw, the same way as I1, and tested with two bikes.
- While rolling, a blur disc covers the spokes. Speed lines and a rim-glow card are added in cast.
- The hot radiator is `ironHot`, warm mid-dark iron with a faint glow; the cold ones keep `iron`.

**V1 and the hall's light (s_310, s_370).**
- A new test: every DAYLIGHT preset's shade has blue/red ≤ 1.1 and lift b − r ≤ 0.025.
- `clearday` had shade [0.46, 0.46, 0.505] and lift [0.04, 0.04, 0.06], and failed. `fortid` was retuned the same way.
- New opt-in light `salur` for row 28's machine hall: lit [1.32, 1.16, 0.96], shade [0.42, 0.40, 0.40], fog `#3a3430`, with `GRADE_SALUR`. Lamp pools are on the walls.
- `evening` is untouched, so its frozen fingerprint is intact.

**Þvottalaugar's water (s_50, s_70).**
- The new W-L test found the real cause: **the stream ribbon was wound face-down**, so it was always back-face culled, at any height.
- The ribbon now has four vertices across, is wound face-up (tested by the triangle normals), and uses a central difference so its last row isn't degenerate.
- The water sits at the banks (`streamWaterY`) and the pool at its stone ring (`POOL_WATER_Y`).
- The meadow's noise and carve are flattened near the stream, so its folds no longer ink as contour lines. `FAR_INK` laugar is {6, 30}.
- The water is `#5cc0dc` with a pale rim `#e6f6f8`, and survives the sepia.
- The conduits are warm grey (`#a8a398`).
- Cast: the woman dips a cloth into the tub's water.

**The power station (s_310–s_350).**
- `lonCol` adds a light shore band (`#c8bfaa`) at lake level.
- The lake is a deeper blue (`#4d86ad`) with an 80 m ripple tile.
- Brúarjökull is a white dome on the horizon.
- A truck and a white road line on the crest give scale.
- **M7:** `CUT.bottom` is −900, so no sky shows under the slice.
- **M6:** the churches have `castShadow` off.

**The small cast and world tweaks from the readiness table.**
- Bathroom steam opacity is 0.72–0.97.
- Kári is nearer the basin, with more tilt.
- The magician has one hand on the lever. The other is raised beside the mouth with two fingertips up and the breath going over them.
- The halos are toned down (0.45 and 0.4).
- The bathroom's upper wall is rose (`#cf9a82`), and the mirror is painted with a reflection, so the misting reads.
- Row 18's slope is steeper at the top (`roadAt`, `1 − (1 − u)^1.6`).

**The other Minors.**
- **M2:** the `fortid` comment now says "about a fifth of the colour gone".
- **M4:** the workers' reach arm is removed.
- **M5:** `fromCard` moved beside `onCard` in `shared/cast/cards.ts` (it uses `SU`). Exporting `facePts`/`handOver`'s face anchors from `toon.ts` is left for the next touch of `toon.ts`.
- **M3:** see the corrected figures below.

**M3, corrected figures.**
- The 1930 town alone is **2,261 houses, about 2.94 M vertices (detailed), 41 meshes**. The 2,617 / 3.2 M I gave earlier included Akureyri's houses.
- With LOD, the aerial town is over 10× lighter.
- In the aerial, smoke rises from about 30 % of the cold chimneys near the shot (`cast.ts:179`), not from every one.

### TDD

- Red first: `scratchpad/t41/red-fix1.txt` shows **17 failed / 32 passed** before any code change. The failures cover I1 ×2, I2/M8 ×3, W-L, T1 ×2, T2, H1 ×2, the cut and churches, the shore and truck, I4, I3, V1 and `salur`.
- The stream-winding test was then run against the old winding and failed ("triangle 0: expected −0.375 to be greater than 0").
- Late find: `tests/kafli04.cast.test.ts` failed first with "row 31: −3" (`scratchpad/t41/red-fix1b.txt`).
- Green: vitest **26 files, 242 passed**. `tsc --noEmit` is OK.

### Late find: Sóley's head tilt

- **The bug.** Checking I2's "pixel-identical kitchen" claim against a clean `54a849f` render showed s_410 and s_430 differing over Sóley's whole card.
  - My row-2 sniff change gave the shared kitchen loop a default `headTilt = −3` for everyone.
  - That overrode Sóley's own +4 from `recurring.ts`, so her head was cocked Kári's way in rows 31 and 32.
- **The fix.** `headTilt` is passed only when the pose sets it: Kári sniffing gets ±12.
  - The new test `tests/kafli04.cast.test.ts` mocks `drawSoley`/`drawKari`, and failed first.
  - s_410 and s_430 are now byte-identical to the base.
- s_30 and s_230 were re-rendered; their measures are unchanged.

### Invariants

- **Regress:** `tools/regress.sh` gives **all 11 stills byte-identical**; outputs are in `out/regress`.
- **Kafli 03:** 4/4 stills are cmp-identical after the ground move.
- **Kafli 02:** the whole sheet was re-rendered to `out/k2w/` (`sheet.jpg`, and `before-after-v1.jpg` with before on top and after below).
  - Only the `clearday` shots changed: s_10, 30, 50, 70, 110, 150, 170, 190, 210 and 230.
  - The cabin (s_90, s_250) and overcast (s_130) shots are identical.
  - The change: the shade wedges (the log wall, the berg's face) are greyer and less navy. Warmth moves by at most 0.02: s_170 goes from −0.034 to −0.015, s_110 from −0.095 to −0.075, the rest by ≤ 0.007.
  - All Kafli 02 scenes still read as before.
- **File sizes:** the largest touched files are `geo.ts` 278, `lights.ts` 278, `cast.ts` 267, `eldhus.ts` 241 and `virkjun.ts` 230 lines.

### Measurements (all 22 re-rendered from `9866ce5`)

| still | luma | warm (R−B) | pale haze | brown/mud |
|---|---|---|---|---|
| s_10 | 0.681 | +0.018 | 0.38 | 0.00 |
| s_30 | 0.514 | +0.013 | 0.21 | 0.04 |
| s_50 | 0.592 | +0.076 | 0.24 | 0.09 |
| s_70 | 0.566 | +0.100 | 0.30 | 0.06 |
| s_90 | 0.531 | +0.122 | 0.00 | 0.93 |
| s_110 | 0.572 | +0.186 | 0.22 | 0.11 |
| s_130 | 0.562 | +0.123 | 0.04 | 0.38 |
| s_150 | 0.351 | +0.054 | 0.00 | 0.50 |
| s_170 | 0.445 | +0.059 | 0.00 | 0.46 |
| s_190 | 0.554 | +0.000 | 0.20 | 0.33 |
| s_210 | 0.709 | +0.067 | 0.54 | 0.01 |
| s_230 | 0.578 | +0.087 | 0.19 | 0.01 |
| s_250 | 0.454 | −0.058 | 0.03 | 0.01 |
| s_270 | 0.403 | −0.054 | 0.07 | 0.06 |
| s_290 | 0.537 | +0.013 | 0.09 | 0.01 |
| s_310 | 0.481 | −0.129 | 0.03 | 0.45 |
| s_330 | 0.321 | −0.023 | 0.00 | 0.19 |
| s_350 | 0.333 | −0.025 | 0.02 | 0.18 |
| s_370 | 0.479 | +0.076 | 0.12 | 0.23 |
| s_390 | 0.801 | +0.013 | 0.52 | 0.04 |
| s_410 | 0.635 | +0.182 | 0.22 | 0.01 |
| s_430 | 0.613 | +0.160 | 0.20 | 0.01 |

- `still_check` exits 0. The sheet is rebuilt at `natturufraedi/out/k4w/sheet.jpg`, with the same refs as before.
- **The `brownMud` figure on s_90 (0.93) is the metric, not mud.** It counts the 1930 sepia's yellow-green meadow: sampled about (131, 151, 95), with G > R. I cooled the grass (`#82a482`), but the sepia grade still lands the meadow in the metric's band. By eye it is meadow.
- The same applies to s_130–s_190 and s_310, where the plateau is grey-brown gravel by design.
- s_370 has turned from violet (65, 59, 101) to a warm grey: warm is +0.076.

### Per-scene self-check (world readiness; framing is 4.2's)

| still | row | readiness | note |
|---|---|---|---|
| s_10 | 1 | YES WITH | 4.2 framing per the review; steam is denser near the head |
| s_30 | 2 | YES WITH | Kári nearer the basin with more tilt; 4.2 framing |
| s_50 | 3 | YES WITH | the hot water now shows at the banks and the pool; no contour ink. 4.2: the far-bank lens across the steam (the women are small today) |
| s_70 | 4 | YES WITH | woman, tub and dipped cloth, the steaming stream behind; 4.2 framing |
| s_90 | 5 | YES WITH | the line from the springs to the school reads; houses are light LOD blocks, not beetles. 4.2: lower and nearer (1.2–1.5 km), since they are tiny at 1.8 km |
| s_110 | 6 | YES WITH | the hot radiator reads warm; 4.2 framing |
| s_130 | 7 | YES WITH | LOD town, warm knot, school and Esja read; halos are toned down |
| s_150 | 8 | YES WITH | smoke columns rise over the town; the sky and sun dim. 4.2: about 200 m up, plumes against the bay |
| s_170 | 8 | YES WITH | plumes and a dark smog sky with no cream clouds; 4.2 framing of the coughers |
| s_190 | 9 | YES WITH | the line grows from the town to Reykir's glow. The town is a faint patch bottom-left: weak until 4.2's high oblique from the south-west |
| s_210 | 11 | YES WITH | 4.2 framing |
| s_230 | 15 | YES WITH | the magician pose is staged as the review asked |
| s_250 | 18 | YES WITH | the slope is steeper at the top. 4.2 must restage (the lens ahead looking back), and the review's town-below needs a camera that looks downhill: today's geometry puts the town behind the lens |
| s_270 | 19 | YES WITH | dark calliper, red pads, rim glow, speed lines and spoke blur; 4.2's lens at 0.5 m |
| s_290 | 20 | YES WITH | 4.2: thermometer beside the wheel |
| s_310 | 24 | YES WITH | no navy canyon; a blue lake with ripples, shore band, glacier on the horizon and a truck on the crest. The dam is small at bottom-left until 4.2's high 3/4 |
| s_330 | 26 | YES WITH | no sky under the slice |
| s_350 | 27 | YES WITH | no church shadows; leave the top right free for Kári's inset |
| s_370 | 28 | YES WITH | a warm grey hall with lamp pools, the wheel and pulses to the portal; 4.2: down the hall's length |
| s_390 | 30 | YES WITH | the rose wall makes the white steam read; the mirror reflects and mists |
| s_410 | 31 | YES WITH | 4.2 framing |
| s_430 | 32 | YES WITH | 4.2 framing |

**22 YES WITH, 0 NO.**

### Notes for 4.2

- **M9:** the rooms' key comes from beside the lens. Set a per-shot `sunAz` from the window's side where the window is in frame.
- **M10:** don't crossfade a smoke-dimmed shot into an undimmed one.
- Row 18: framing the town below needs a downhill-looking camera.
- The face anchors of `facePts`/`handOver` are not yet exported from `toon.ts`.
- The `eldhus` marks and seats are ready for chapters 8 and 9: `marks: [{who:"soley", h, label}]` and `chairs: 4` with `seats(4)`.
