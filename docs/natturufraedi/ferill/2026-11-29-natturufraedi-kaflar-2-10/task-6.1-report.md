# Task 6.1 report: Kafli 06 world (Recipe W)

**Status: DONE_WITH_CONCERNS.** The concerns are stylisations and framing notes for 6.2. None blocks the gate.

**Commits** (branch `claude/amazing-gauss-pxcxzh`, pushed, base 4d5c8f7):
- `54fd51b` Kafli 06: sameiginleg hjálparföll færð í shared (glampi) og vinnuföt í toon (hjálmur, endurskinsvesti)
- `21479ae` Kafli 06: heimur, persónur og ljós

An API rate-limit error interrupted the work once. It resumed from the untouched tree, and nothing was lost.

---

## 1. What I built, scene by scene

The Skotlisti has three scenes: `hellisheidi` (new), `eldhus` (the shared kitchen) and `bord` (flat; boards belong to 6.2).

The sampler has 17 shots × 20 frames (TOTAL 340). There is one shot per 3D row whose world differs, and per version of Hellisheiði: the 2012 snow, summer 2013 and today.

| still | row | framing / era | light | what it stages |
|---|---|---|---|---|
| s_10 | 1 | `heidi` 2013 (aerial, 13 m up) | clearday, key el 16 | The injection pad, its hut and wellhead, and a grey gas cloud funnelling down into the wellhead. Moss-covered lava and a pipeline track lead to Hellisheiðarvirkjun, whose fan stacks and silencers pour a white, inked steam bank that drifts downwind. Skarðsmýrarfjall and Hengill rise behind. |
| s_30 | 1 | `sneid` (the cut) | clearday, key el 16 | The cut under the injection well: the borehole slot (casing and water) at the left, and porous basalt whose water-filled pores grow white calcite crystals inward (crystal 0.55–0.65). |
| s_50 | 2 | `borhola` 2012 | clearday | Three scientists in hard hats and high-visibility vests at the wellhead, in thin snow (`stern`). One turns the red master-valve wheel and one reads a tablet. The plant's steam is behind. |
| s_70 | 6 | `maeli` 2013 | clearday | The control box with its dial gauge: the needle drops into the red, and the red lamp blinks (a per-draw glow plus an HDR glow card). The scientist with the tablet shows a falling line (`nervous`). |
| s_90 | 7 | `maeli` 2013 | clearday | The small yellow truck crane parked on the pad. Its boom's tip is over the well, and the cable hauls the pump up out of the casing (haul 0.55–0.65). Three people stand 7–8 m back, at a safe distance. |
| s_110 | 8 | `maeli` 2013 | clearday, **backlit** (az 22) | A close-up of the stone-crusted pump hanging in the crane, in shadow: backlit, and darkened per draw (`shade`). |
| s_130 | 9 | `maeli` 2013 | clearday, az 122 | The light falls on the pump's white crystal crust, with glints. A scientist breaks a flake off with her gloved hand (`shock`); a second scientist gapes. |
| s_150 | 28 | `heidi`, today | clearday, key el 26 | A geodesic, faceted silver dome well house (a ground-level shot, the dome as its subject). More domes and the plant's steam are behind. |
| s_170 | 30 | `maeli` 2013 | clearday | The scientists in a ring round the hanging crusted pump (`whistle`). |
| s_190 | 31 | `maeli` 2013 | clearday | The cheer (`relief_open`): a gloved pat on the pump, a high five behind it (with a sparkle), arms up. |
| s_210 | 12 | `eldhus` | day | Kári at the table with a long white beard and spiral eyes (`dazed`, the yawning mouth drawn in the beard). His thought bubble shows a tiny bearded Kári waiting by a wellhead. |
| s_230 | 13 | `eldhus` | day | Two school bags labelled **7. BEKKUR** and **8. BEKKUR** land on the table. The beard is gone. Sóley `grin`, Kári `curious`. |
| s_250 | 14 | `eldhus` | day | Kári (`grin`) lifts a glass of water with ice cubes. The set's own glass is hidden in this row. |
| s_270 | 16 | `eldhus` | day | A close-up of the saucer: a bluish ice cube with glints and a blue puddle spreading round it (melt 0.55–0.65). |
| s_290 | 18 | `eldhus` | day | Sóley (`stern`) lays the white crystal stone on the table beside the glass. |
| s_310 | 21 | `eldhus` | day | Sóley (`smile`) tips the box over. The coloured blocks (with studs) spill across the table. The set's own box is hidden in this row. |
| s_330 | 25 | `eldhus` | day | Kári (`laugh`) holds the opened soda bottle. Fizz and bubbles rise from its mouth. The set's own bottle is hidden in this row. |

### The `hellisheidi` set (chapter files)

It lives in `src/kaflar/kafli06/` and not in `shared/sets/`. The plan names no later chapter that uses Hellisheiði, which is the same reason Kafli 04's chapter-only sets stayed in its own folder. `shared/sets` is for reusable sets.

**`geo.ts`: the pure contract**
- The heath (`landLow`, `heathH`):
  - broad lava swells and ridges from non-periodic `vnoise` and ridged `vnoise`;
  - hummocks flattened along the pipes' gravel tracks and on the pads;
  - the plant's site levelled.
- Skarðsmýrarfjall (steep-sided, flat-topped), Hengill (a gullied massif) and Húsmúli.
- The wells: HN-02 (injection) and HN-04 (monitoring), 69 m apart, on flat pads.
- The plant's layout and its steam sources.
- Three pipe routes, with expansion arches every 230 m.
- Today's domes.
- The crane: its truck, its boom's foot, and its tip right over HN-04.
- `pumpAt(haul)`, the gauge's `BOX`.
- The cut (`SNEID`, 230 deterministic, non-overlapping `PORES`, and `crystalR`: monotone, 0 at k 0, never filling the pore).
- `FACES`, `ShotDef` (`ar`, `haul`, `shade`, `needle`, `alarm`, `crystal`, `gas`, `melt`, `tip`, `bags`), `KEYS`/`keyOf`, `stateOf`.

**`heidi.ts`**
- The ground (`gradedPolarGround`, out to 30 km) with:
  - grey-green woolly-moss tones in broad soft fields;
  - dark lava in soft masses;
  - gravel on the pads and tracks;
  - mountains with mossy feet, brown-grey scree and dark rock on steep slopes, and summer snow in Hengill's high gullies.
- Winter (2012) is the same land under thin snow, with moss showing through on the crowns. The test proves the positions are identical between the two.
- The pipes (aluminium-clad tubes on H-frames every 8 m), the production wells' huts, and 170 moss- or snow-capped lava boulders as sparse accents.
- `buildPlant`: the power house and turbine hall (wall texture with window bands), the office wing with a teal band, 8 cooling-tower cells with louvres and fan stacks, the separators and the silencers.

**`holur.ts`**
- `wellhead()`, shared with the cut's surface: a cellar, flanges, a master valve with a red handwheel, side arms with yellow wheels, and a cap with a gauge.
- `buildBorhola`: the pad (ragged rim), the white injection hut, and blue water and yellow gas lines.
- `buildMaeli`:
  - the casing;
  - the control box with its door texture;
  - the gauge, and the `needle`, a per-World object;
  - the `alarmLamp`;
  - the cable reel;
  - the pump (steel ends, a lumpy white crust with crystal knobs);
  - the hook and the cable.
- `buildCrane`: a yellow truck with its outriggers, a telescopic boom and its ram.
- `buildDomes`: faceted geodesic domes with doors and vents.
- `maeliPerDraw`: the red lamp's glow and the pump's shadow, set per draw.

**`sneid.ts`**
- The face: a `ShapeGeometry` with the hero pores and the borehole slot cut out of it.
- Inward-lit cups of teal water in the pores.
- The casing and the water in the slot.
- The heath's moss strip on top, with the same wellhead.
- An `InstancedMesh` of calcite prisms, posed per World by `setSneid`.

**Lights:** no new preset. Outdoors uses the daylight pack's `clearday`, including the 2012 snow. The kitchen uses `day`, as Kafli 04 does.

### Cast (`cast.ts`, `fx.ts`)

**Scientists:** four shared bean-head cards in toon's new opt-in `hat: "hardhat"` and `vest`:
- a stout man with a moustache: white hat, yellow vest;
- a woman with braids: yellow hat, orange vest;
- a man with glasses: white hat, yellow vest;
- a fourth: orange hat, orange vest.

**Hands** reach for world points through `handOn`: the valve wheel, the tablet, the pump, the high five, arms up. The gloves are drawn over the reached hands.

**Kids:** Kári and Sóley, from the shared recurring cast. Chapter-only extras:
- the beard (`beardOn`) and the thought bubble (`fxThought`);
- the glass of ice (`glassIce`);
- the bottle's mouth for the fizz, using shared `fxSoda` and `fxBubble`.

**Other fx:**
- the steam (shared `fxPuff`/`fxSteamCol`/`fxSteamWisp`, with ink width kept constant on screen);
- the gas cloud (`fxGas`);
- the flake (`fxFlake`);
- glints (the moved `fxSparkle`).

---

## 2. Shared moves and options

- **Moved:** `fxSparkle`, from `kafli04/fx.ts` to `shared/look/fx.ts`, on its first reuse. Kafli 4 re-exports it, and a test checks it is the same function.
- **`toon.ts` opt-ins** (+17 lines, now 1311):
  - `Outfit.hat: "hardhat"`: a hard hat in `cap`, with a shell, a ridge and a brim;
  - `Outfit.vest?: [vest, bands]`: a high-visibility vest inside the torso clip, with a V-neck showing the jacket, braces and two reflective bands.

  Neither changes anything when unset. A test checks that a recorded draw is identical with `vest: undefined`.
- **`eldhus`: no edits and no new options.** Kafli 6 uses its option object as built in 4.1: `{ table: "sodavatn", view: "sumar", marks: false, stove: false }`.
  - Per row, the chapter hides the set's `glass` (14), `blocks` (21) or `bottle` (25) on its own World's objects, where the cast or the props take that item up.
  - The chapter's own props are a separate group in the set's frame (`props.ts`). This needed no set option.
  - Kafli 04's kitchen stills are cmp-identical (section 4).
- **Reused shared base:**
  - `ChapterFilm`, `applyLook`, `shotSun`, `lightRig`, `aimSun`, `skyDome`, `cloudCard`, `placeClouds`, `daylightDof`;
  - `camera.ts`, `timeline.ts`;
  - `vnoise`, `gradedPolarGround`, `heightfield`, `withMacro` + `DAYLIGHT_FADE`, `budgetMacroTex`;
  - the steam helpers moved in 9076727;
  - `facePts`, `handOn`, `fromCard`;
  - `key("06", …)` for every material and texture.

---

## 3. Tests and TDD evidence

**RED first**, before any implementation file: `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t61/red-1.txt` (03:06 UTC).
- The two Kafli 6 test files failed with "Cannot find module …/kafli06/story".
- The toon test failed: the hard hat (2 calls in the hat's colour expected, 0 found) and the vest (0 vest fills).

**The row-8 shadow test** was written RED (an expected-darker check failed at 1 < 0.6) before `maeliPerDraw`'s shadow existed.

**New tests:**
- `tests/kafli06.world.test.ts` (20):
  - the sampler is contiguous;
  - the Skotlisti's scenes (31 rows: {bord, eldhus, hellisheidi}) are covered, each shot `is3D`;
  - the rows, sub-sets and eras;
  - the lights and keys (row 8 backlit as an exception);
  - 10 builders are deterministic, and the seeded ones change with the seed;
  - the 2012 heath has the same land as summer and is much paler;
  - the pads are flat;
  - the plant is north-east at 700–2000 m with Hengill behind;
  - the pipes run on supports (clearance 0.6 × lift to 12 m) and one passes near the wells;
  - the domes;
  - the crane's tip is over the well, and the pump rises monotonically from inside the casing to clear of it;
  - the pores and the monotone crystal growth;
  - `FACES` per row, the `stateOf` ramps, the blink;
  - the daylight opt-in, through `tests/helpers/daylight.ts`.
- `tests/kafli06.crossfade.test.ts` (6, **two real Worlds**):
  - the red lamp per draw, in both orders;
  - the pump's shadow per draw (rows 8 and 9);
  - the pump, needle and crystal instances are per World;
  - the kitchen items are hidden only in their own row's World.
- `tests/toon-k6.test.ts` (3).
- `tests/shared-moves-k6.test.ts` (1).

**Final run:**
- **vitest: 34 files, 307/307 pass.**
- `tsc --noEmit` and `tsc --noEmit -p tests`: clean.
- **pytest: 129 passed, 2 skipped, 1 xfailed.**
- `python3 tools/still_check.py out/k6w/s_*.jpg`: exit 0 (luma 0.38–0.68).

---

## 4. Regress and cmp

- **`tools/regress.sh` on the final commit 21479ae** (committed 10:31:32 UTC; outputs written from 10:32:07 and kept in `out/regress/`): **all 11 stills byte-identical**. Log: `…/scratchpad/t61/regress-final.log`. It was also identical before the commit: `…/scratchpad/t61/regress.log`.
- **cmp against Kafli 02–05 baselines** rendered at HEAD 4d5c8f7, before any change, from a `git archive` export: `…/scratchpad/k6base/base/`.
  - Re-rendered from the final tree into `…/scratchpad/k6base/new/`: **14/14 identical**.
  - Kafli 04: s_30, s_230 (the sparkle), s_410 and s_430 (the kitchen); s_70, s_110 and s_170 (1930 cast); s_250 (the bike helmet).
  - Kafli 02: s_10, s_90. Kafli 03: s_50, s_210. Kafli 05: s_70, s_270.
- **Kafli 06 stills from the final commit:** s_10 and s_330 were re-rendered after the commit and are cmp-identical to `out/k6w`. The last edit, an import-only cleanup, changes no pixel.

---

## 5. Measurements

Measured with `stats.py` and `haze.py` from `…/scratchpad/k3rev/`. Raw outputs are in `…/scratchpad/t61/{stats,haze}.txt`.

| still | luma | massStd | busy | sat | R−B | pale | mud |
|---|---|---|---|---|---|---|---|
| s_10 r1 heidi | .639 | .111 | .042 | .33 | −.01 | .26 | .16 |
| s_30 r1 sneid | .379 | .073 | .073 | .30 | −.15 | .04 | .00 |
| s_50 r2 | .627 | .194 | .081 | .29 | −.05 | .41 | .00 |
| s_70 r6 | .614 | .105 | .065 | .31 | −.01 | .39 | .07 |
| s_90 r7 | .605 | .125 | .054 | .38 | −.02 | .23 | .10 |
| s_110 r8 | .518 | .106 | .042 | .42 | −.21 | .02 | .09 |
| s_130 r9 | .594 | .111 | .082 | .41 | +.00 | .22 | .12 |
| s_150 r28 | .651 | .124 | .028 | .40 | −.07 | .27 | .17 |
| s_170 r30 | .621 | .070 | .066 | .34 | −.07 | .33 | .06 |
| s_190 r31 | .618 | .069 | .070 | .35 | −.07 | .32 | .06 |
| s_210 r12 | .630 | .142 | .096 | .36 | +.03 | .25 | .01 |
| s_230 r13 | .552 | .159 | .086 | .54 | +.18 | .11 | .02 |
| s_250 r14 | .567 | .189 | .071 | .51 | +.15 | .06 | .01 |
| s_270 r16 | .675 | .057 | .035 | .65 | +.29 | .09 | .00 |
| s_290 r18 | .597 | .161 | .081 | .47 | +.19 | .13 | .01 |
| s_310 r21 | .601 | .139 | .077 | .51 | +.22 | .11 | .01 |
| s_330 r25 | .577 | .183 | .073 | .50 | +.17 | .08 | .01 |
| Geysir 100 / 800 | .655 / .606 | .118 / .140 | .067 / .080 | .27 / .42 | −.05 / −.13 | .32 / .31 | .02 / .01 |

Notes:
- **The outdoors is neutral or cool** (R−B from −.21 to +.00), with low mud (≤ .17; Kafli 03 had .68–.72) and saturation of .29–.42 (Geysir .27–.42).
- **The "pale" share** (.22–.41 outdoors) **is not haze.** It is white steam, the 2012 snow (s_50), sunlit grey gravel pads (s_170, s_190) and white clouds. Geysir's refs measure .31–.32 by the same tool. The actual haze band stays thin: fog is the horizon's colour and is full only at 30 km.
- **The kitchen is warm** (R−B +.15 to +.29) from the set's orange table and yellow walls, as in Kafli 04.
- **Busyness on the heath is low** (.028–.042): broad soft tones.

---

## 6. Stills and sheet

- **Stills:** `natturufraedi/out/k6w/s_{10,30,…,330}.jpg` (scale 0.5, rendered from the final code).
- **Sheet with the pilot row:** `natturufraedi/out/k6w/sheet.jpg`.
  - Row 1 is ours.
  - Row 2 is the Kafli01 refs 50…2470 and Geysir 100 and 800.

---

## 7. World readiness self-check (conservative)

| still | row | verdict | 6.2 framing / note |
|---|---|---|---|
| s_10 | 1 | YES WITH | Bring the lens down to ~10 m and a little nearer, so the wellhead is ≥ 10 % of the height and the cloud visibly sinks into it. Cue "stein". Tilt-shift focus on the wellhead (as now). Risk: the mid-ground moss is (by the texture budget) a calm, broad field that reads a little meadow-like at this height. |
| s_30 | 1 | YES WITH | The descent: start on the cut's surface strip (the same wellhead model as the heath's: a match cut), sink along the borehole slot past the strata at a distance, and come close only inside the hero box (x ±13 m, y −66 to −104), where the face has real pores. Crystal 0 → 1 across the shot. |
| s_50 | 2 | YES WITH | 3/4 so the turning scientist and the tablet are whole; the plant's plume upper right; the "2012" badge clear of the hard hats. |
| s_70 | 6 | YES WITH | The second (nervous, hands at mouth) scientist is out of frame right now. Widen or pan to include him. The gauge in the upper third; the lamp's blink from "bilar". |
| s_90 | 7 | YES WITH | Lower and a little closer, so the boom tip, the cable and the pump rising out of the casing are centred, with the people at the left edge, back. |
| s_110 | 8 | YES | It holds through the prediction pause. Reveal in 9 by a cut, or by ramping `shade` 1 → 0 within one shot (it is per World, so it is crossfade-safe). |
| s_130 | 9 | YES WITH | The second scientist fully in or out; the flake a touch larger on "steinn". |
| s_150 | 28 | YES WITH | The dome lower left as now; a slow push so the plant's plume fills the upper right; room for the counter overlay. |
| s_170 | 30 | YES WITH | Tighter on the ring (scientists ≥ 30 % of the height), the pump in the top third. |
| s_190 | 31 | YES WITH | Tighter on the high five and the pat; the arms-up scientist fully in frame. The cheer reads weakly at the sampler's width. |
| s_210 | 12 | YES | Beard and bubble read; the thought bubble clear of the caption band. |
| s_230 | 13 | YES WITH | The bags drop on "tveir bekkir"; keep the red chair's back out of the bottom edge. |
| s_250 | 14 | YES WITH | The set's block box sits in front of him: stage him left of it, or frame above it. |
| s_270 | 16 | YES WITH | A steeper angle so the bottle is out of the top; melt 0 → 1 over the clause. |
| s_290 | 18 | YES WITH | Sóley left of the block box, so her hand and the stone are both in clear view. |
| s_310 | 21 | YES | — |
| s_330 | 25 | YES WITH | The block box out of the bottom of the frame; the fizz on "sódavatni". |

None is NO by my judgement. The likeliest objections:
- the mid-ground moss looks calm and meadow-like from the air (s_10);
- the steam bank reads as a stacked row of cartoon clouds;
- the cut's teal pores could read as "buttons";
- the set's block box occludes the kids in rows 14, 18 and 25.

---

## 8. Files changed

**New**
- `src/kaflar/kafli06/Kafli06.tsx`;
- `src/kaflar/kafli06/geo.ts` (266 lines), `story.ts`, `world.ts`;
- `src/kaflar/kafli06/heidi.ts`, `holur.ts` (217), `sneid.ts`, `props.ts`;
- `src/kaflar/kafli06/cast.ts` (192), `fx.ts`, `paint.ts`;
- `tests/kafli06.world.test.ts`, `tests/kafli06.crossfade.test.ts`, `tests/toon-k6.test.ts`, `tests/shared-moves-k6.test.ts`.

**Modified**
- `src/Root.tsx`, `src/kaflar/registry.ts`;
- `src/shared/look/fx.ts` (`fxSparkle`) and `src/shared/look/toon.ts` (`hardhat`, `vest`, opt-in);
- `src/kaflar/kafli04/fx.ts` (the move only: a re-export).

Every new file is under 270 lines.

---

## 9. Concerns

1. **Stylisation:** the plant is pulled in from its real ~3 km to ~750 m, so it and its steam read from the wells, as Kafli 03 pulled in Langjökull. The test pins 700–2000 m.
2. **Row 1's cut is its own set** (a cake slice at `SNEID_AT`, not a hole in the heath). "Myndavélin sígur niður í sneiðmynd" in 6.2 is therefore a match cut on the identical wellhead (shared `wellhead()`) followed by a descent of the face.
3. **Row 8's "í skugga"** combines a per-shot backlight (key az 22, outside the daylight rule's ±100–130, as a deliberate and tested exception) with a per-draw darkening of the pump. Row 9 restores the side key.
4. **Persona choices outside the Skotlisti:**
   - row 7 "–" got `curious` (they watch from a safe distance);
   - row 13's Kári `curious` (the Skotlisti names only Sóley).

   The brief's line "scientists (`nervous`, `shock`, `grin`)" lists `grin`, but the Skotlisti gives the scientists `stern`, `nervous`, `shock`, `whistle` and `relief_open`. I followed the Skotlisti; Kári and Sóley grin.
5. **The `eldhus` sodavatn layout** puts its block box in front of a kid standing at the table's right half (rows 14, 18, 25), and its glass is a plain pale cylinder. I reused the layout unchanged and hid items per row, rather than adding layout options. If 6.2 wants them elsewhere, an opt-in `tableAt`-style option is the clean route; Kafli 04 uses `table: "tomt"`, so it would be cmp-safe.
6. **No new light preset.** The 2012 snow uses `clearday`. The daylight pack still has no overcast preset; none was needed.
7. **`toon.ts` is now 1311 lines** (+17, opt-in only). Its split (props / bodies / faces), noted in earlier reviews, is still open.
8. **The cut's face texture** (1024 × 2048 over 46 × 120 m) is only fit for close-ups inside the hero box, where speckles and cracks are kept out. 6.2's descent should pass the strata at a distance.

---

# Fix round 1 (review 1: O1–O4, Ruling 25)

**Status: DONE_WITH_CONCERNS.** The concerns are minor; O5 is untouched, as scoped.

**Commits** (on aa73959, branch `claude/amazing-gauss-pxcxzh`, pushed):
1. `432e1cd` Kafli 06: heimur — lagfæring I1: kapall dælunnar fær eigið efni (umferð 1)
2. `568ea36` Kafli 06: plume og inkPx færð úr Kafla 1 í shared/look/fx-world.ts, hrein tilfærsla (the move alone)
3. `cab1502` Kafli 06: heimur — lagfæringar (umferð 1): gufan, sneiðmyndin, mosinn og hraunhólarnir

Scratch paths below are under `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/`.

## O1: I1, the pump's cable, plus the shared per-draw guard

**RED first.** `tests/kafli06.crossfade.test.ts` gains "the shared per-draw guard", which runs `expectPerDrawSafe` (`tests/helpers/perDraw.ts`) on one World posed on every sampler shot in turn, so every set gets built.
- At aa73959 (whose `kafli06/` is identical to 21479ae: `git diff --stat` is empty) it flagged exactly the reviewer's pair:
  - material `#26232a`;
  - hooked: `maeli-sumar/pump/(unnamed)`;
  - unhooked: `maeli-sumar/(unnamed)` (the power cable) and `maeli-sumar/cable` (the crane's).
- Log: `t61f/red-o1.txt` (12:32 UTC).

**Fix.** The pump's taped cable now has its own key, `k06:pumpCable` (`holur.ts`). Every pump material is used only by hooked pump meshes.
- GREEN: `t61f/green-o1.txt`.
- The test header (M2) now says the hooks are called by hand, and that the guard is what covers the GPU's uniform caching.

## O2: I2, the steam, and the move of `plume` and `inkPx`

**The pure move (`568ea36`, committed alone).**
- `plume`, `inkPx` and `PlumeOpts` were moved from `kafli01/cast.ts` into `shared/look/fx-world.ts` with byte-identical bodies.
- Only the context type changed: it widened to the structural fields the functions read, `InkCtx` (`cam.pos`, `kpx`) and `PlumeCtx` (`+ cam.right`, `t`, `out`).
- `kafli01/cast.ts` imports both and re-exports them (`export { plume, inkPx }`).
- `tests/shared-moves-k6.test.ts` adds two tests:
  - Kafli 1's `plume` and `inkPx` *are* the shared ones (identity);
  - `inkPx` doubles its canvas width at twice the distance.

  They were written right after the cut, not RED-first: it is a move.

**Proof of the move.** I rendered from a `git archive` of the move commit (`move/`), against baselines rendered *before any change* from a `git archive` of aa73959 (`fr1/base/`).
- `tools/regress.sh`: **11/11 byte-identical** (outputs in `out/regress/`, written 12:36, after the 12:35:25 commit).
- `cmp` 17/17 identical: Kafli 01 frames 200, 450 (the eruption harbour's ash plume, made by `plume`), 1618, 2060 and 2100, plus regress's 360 (the eruption with its plume); Kafli 02 s_10, s_90; Kafli 03 s_50, s_210; Kafli 04 s_30, s_250, s_410; Kafli 05 s_70, s_270; Kafli 07 s_50, s_110, s_130 (the sea, `fx-world.ts`).
- Log: `fr1/prove-move.log`.

**The Kafli 06 use (`cab1502`).**
- RED first: a new test in `kafli06.world.test.ts`, "the plant's steam never pops". It steps the plant's steam through 20 s of `stage()` and counts any puff that is gone the next frame (no puff within 1 m) without having faded (opacity > 0.12).
  - On the old sawtooth steam: **60 pops** (`t61f/red-o2.txt`, one per puff wrap).
  - Two weaker first versions passed on the old code: 10 s is shorter than any wrap, and a tolerance of 15 % of the puff's size matched the lattice neighbour. They were tightened before the fix.
- **Now:**
  - two shared plumes over the row of fan stacks (n 18 and 16, H 240 and 210 m, size 64 and 56, rates 0.030 and 0.034);
  - one over the silencers (n 10, H 130, size 30);
  - soft mode, so each puff fades out over its last quarter before it rises again;
  - spread 0.75, lean 1.0;
  - the stacks' soft columns kept at their mouths;
  - `inkFor` deleted, with `kpx` in the cast context for `inkPx`.
- **0 pops** (`t61f/green-o2.txt`). The stills show real billowing columns leaning downwind instead of a cotton-ball lattice (`s_10`, `s_50`, `s_70`, `s_90`, `s_150`).

## O3: W1 and M3/M6, the cut (`s_30`, previously NO)

RED first: four new tests, 4/4 failing (`t61f/red-o3.txt`). Then GREEN.

- **Pores are not buttons.** `geo.ts` `poreR(p, a)` gives each pore its own rim: a slight ellipse (e 0.10–0.20) turned its own way, lumped by three hashed harmonics. `poreRim(p)` gives the rim's `RIM_N` = 40 points.
  - The test requires each rim's radius to vary by ≥ 15 % and to stay ≤ 1.45 r.
  - The pores are placed so their rims never touch (tested for every pair).
- **One tessellation, solid ink (M6).**
  - The face's holes are `Path`s on the rim's own 40 points. Each cup is built from the same points: ring 0 *is* the rim, then 6 rings down to the floor.
  - Tested: every rim point, as float32, is a vertex of both the face and its cup.
  - The borehole slot's long edges carry a point at every height its walls have a vertex (64 + 40 rows).
  - The slot's opening is 4 cm inside the walls' radius. At the same depth the face and the wall tied, and the ink drew that tie dashed; the face's edge now always has the wall behind it.
  - Crops confirm solid rims and a solid slot line (`t61f/s30slot.png`).
- **Crystals are irregular.** `sneid.ts` `XTALS`: 5–14 per pore, at uneven angles, with 55 % placed on the lower wall (tested at > 58 % low overall).
  - Each one's length is a share of the wall's own radius at its foot (0.62–1.0 × `crystalR`), so they close in on the middle and never cross it.
  - The sampler's crystal state is 0.72–0.8.
- **Lining and water.** The cups carry vertex colours: a pale calcite crust (`#b9c4c0`) near the rim, grading into deep, less saturated water (`#2a5f70`). The slot's water plane is narrower (0.9 × r) and darker (`#2f5d74`).
- **The hero face as rock.**
  - Warm-grey basalt (`#5c5955`). A neutral or bluish grey rendered lavender under the daylight shade, and the review's `#3e3f46` rendered near-black navy.
  - Two broad soft tonal masses and small soft pits.
  - No painted vesicles, speckles or cracks where the lens comes close (x within ~15 m, 58–108 m down).
  - The cut's key is az −128 (was −118), still within the rule.
- **M3.** `CLIP.sneid` far is 6000 m (was 2000), past the 3500 m sky dome. Tested.

## O4: X2, the heath reads as moss-covered lava

RED first: two tests, 2/2 failing (`t61f/red-o4.txt`). Then GREEN.

- **Greyer, bluer moss.** `heidi.ts` exports `MOSS`: light `#a4b09a`, mid `#869678`, dark `#5e6a54`, slope `#7c866a`. The far boulders' caps and the cushions are `#8a9a7e`, and the macro's tones are greyed to match.
  - The test checks source hue 78–95° and sRGB saturation ≤ 0.25.
  - **Measured on the renders** (`t61f/moss.py`, median HSV of the greenish pixels in the lower 60 %):

    | still | before | after |
    |---|---|---|
    | s_10 | hue 73, sat 0.46 | **hue 83, sat 0.30** |
    | s_150 | hue 73, sat 0.50 | **hue 83, sat 0.31** |
    | s_90 | hue 71, sat 0.40 | hue 82, sat 0.26 |
    | s_170 | hue 71, sat 0.41 | hue 81, sat 0.27 |
    | s_190 | (not measured) | hue 81, sat 0.28 |

    The target was hue 80–88 and saturation 0.30–0.36; the distant-ground shots sit at 0.26–0.28. A first try at hue 82 in the source rendered at 76, because the look chain pulls about 7° toward yellow. The sources were then moved to about 92°.
- **Moss-capped lava hummocks.** `geo.ts` `HUMMOCKS` (pure): a band of 22 per anchor, from just off each pad and each dome out to ~45 m (6 anchors).
  - Each is 0.4–1.2 m tall, 1.8–3.4 × h wide.
  - None is on a pad, on a track, or within r + 2.5 m of a dome; they never overlap. All of this is tested.
  - `heidi.ts` builds each as a dark lava block whose sides show under a moss cushion (snow in 2012).
  - They read as mossy mounds on lava in `s_90`, `s_110`, `s_150`, `s_170` and `s_190`. The far boulders stay as sparse accents.

## Tests

- vitest: **36 files, 356/356 pass** (was 307: +1 guard, +1 shadow kept, +1 steam, +4 cut, +2 heath, +2 moves, plus Tasks 5.1 and 7.1's tests).
- `tsc --noEmit` and `tsc --noEmit -p tests`: clean.
- pytest: **129 passed, 2 skipped, 1 xfailed**.
- `still_check out/k6w/s_*.jpg`: exit 0.

## Regress and cmp on the final commit `cab1502`

Rendered from the clean tree at that commit. Log: `fr1/final.log`.
- `tools/regress.sh`: **11/11 byte-identical**. Outputs are kept in `out/regress/`, written 12:54:46 onward, after the 12:54:23 commit.
- `cmp` against the pre-change baselines `fr1/base/` (aa73959): **17/17 identical**. That is Kafli 01 ×5 (plume frames), Kafli 02–05 ×9, and Kafli 07 s_50, s_110 and s_130.
- **Kafli 06's kitchen stills** (s_210–s_330) are byte-identical to round 1's (`out/k6w/r0/`). Only Hellisheiði and the cut changed.

## Re-renders and the sheet

- All 17 stills were re-rendered from `cab1502` into `natturufraedi/out/k6w/`. Round 1's are kept in `out/k6w/r0/`.
- The sheet with the pilot row: `natturufraedi/out/k6w/sheet.jpg`.

**Measurements** (`stats.py`, `haze.py`):

| still | luma | massStd | busy | sat | R−B | pale | mud |
|---|---|---|---|---|---|---|---|
| s_10 r1 | .636 | .114 | .043 | .27 | −.04 | .27 | .24 |
| s_30 r1 cut | see the note | | | | | | |
| s_110 r8 | .512 | .104 | .042 | .40 | −.23 | .02 | .09 |
| s_130 r9 | .592 | .111 | .082 | .39 | −.01 | .23 | .13 |
| s_150 r28 | .640 | .135 | .030 | .32 | −.12 | .26 | .28 |
| s_170 r30 | .619 | .069 | .066 | .32 | −.08 | .33 | .07 |
| s_190 r31 | .616 | .069 | .070 | .33 | −.08 | .32 | .07 |

- The full table is in `t61f/stats.txt` and `t61f/haze.txt`.
- **The cut** (`s_30`): warm grey rock with teal water and white crystals. Its numbers are in the same files.
- **Saturation fell** on the heath: s_10 .33 → .27, s_150 .40 → .32.
- **The coarse `mud` share rose** (s_10 .16 → .24, s_150 .17 → .28). The greyer moss now renders at mid luma (Y 0.3–0.62) with saturation 0.2–0.55 and R > B, which that metric counts as olive whatever its hue. Its hue is green (81–83°), not ochre, and the frames are cool (R−B −0.04 and −0.12). See concern 2.

## Readiness self-check (conservative)

| still | row | verdict | note |
|---|---|---|---|
| s_10 | 1 (heidi) | YES WITH | The plumes, the grey moss and the gas into the wellhead all read. 6.2: review section 4's lower, nearer lens; gas cooler grey (fx). |
| s_30 | 1 (cut) | **YES WITH** (was NO) | Uneven lined pores, crystals growing from the lower walls, warm-grey rock, a solid slot edge, the far clip fixed. 6.2: the match cut and descent from the review; crystals 0 → 1. Residual: one soft pit can read as a smudge (concern 3). |
| s_50 | 2 | YES WITH | The steam is now plumes. M4 (the plum cellar) is out of scope (O5). |
| s_70 | 6 | YES WITH | M5 (the lamp) and M7 (the tablet hands) are out of scope (O5). |
| s_90 | 7 | YES WITH | The hummocks show round the pad. Framing per the review. |
| s_110 | 8 | YES WITH | I1 fixed. Framing: lower lens, sky only. |
| s_130 | 9 | YES WITH | Framing per the review. |
| s_150 | 28 | YES WITH | Grey moss with moss-capped hummocks round the dome, and plumes behind. Framing per the review. |
| s_170 | 30 | YES WITH | Framing per the review. |
| s_190 | 31 | YES WITH | Framing per the review. |
| s_210 | 12 | YES | Unchanged. |
| s_230, s_250, s_270, s_290, s_310, s_330 | 13, 14, 16, 18, 21, 25 | YES WITH (s_310 YES) | Unchanged. The block box staging is O5. |

**None is NO.**

## Files changed this round

- `src/shared/look/fx-world.ts`: `plume`, `inkPx`, `PlumeOpts`, `InkCtx`, `PlumeCtx` (the move).
- `src/kaflar/kafli01/cast.ts`: the move only; imports and re-exports.
- `src/kaflar/kafli06/`:
  - `holur.ts` (`pumpCable`);
  - `cast.ts` (the plumes, `kpx`, `inkFor` gone);
  - `geo.ts` (`poreR`, `poreRim`, `RIM_N`, `PORES` spacing, `HUMMOCKS`, the cut's key);
  - `sneid.ts` (`XTALS`, cups on rims, lining, slot rows and lip, water);
  - `paint.ts` (the hero face, the macro tones);
  - `heidi.ts` (`MOSS`, the hummocks, cap colours);
  - `story.ts` (crystal 0.72–0.8);
  - `world.ts` (`CLIP.sneid`).
- Tests: `tests/kafli06.crossfade.test.ts`, `tests/kafli06.world.test.ts`, `tests/shared-moves-k6.test.ts`.

File sizes: `geo.ts` 296 lines (the largest), the world test 311.

## Concerns

1. **The plume's lean is along the lens's right vector (Kafli 1's rule), not a world wind.** Two shots facing different ways see the steam lean "right" in each. The rows facing the plant all look north-east, so it is consistent in this chapter.
2. **`haze.py`'s mud share rose** on the two wide heath stills: .24 and .28, against .16 and .17 before. This is the cost of the greyer, mid-value moss under that metric's definition, not brown ground. The reviewer may want to look at s_10 and s_150 by eye.
3. **The cut's soft pits** (the reviewer's "soft-edged unfilled vesicles") are sparse. In `s_30`'s framing a single one shows, and it can read as a smudge rather than texture. 6.2's descent framing will show more or fewer of them.
4. **The hummocks are domes on blocks.** At the nearest distance (s_150's foreground) one reads a little like a helmet. A lumpier cap would help if 6.2 holds on one close.
5. **The pure move's identity test was written right after the cut**, not RED-first. The RED-first tests are O1's guard, the steam's no-pop, the cut's four and the heath's two.
