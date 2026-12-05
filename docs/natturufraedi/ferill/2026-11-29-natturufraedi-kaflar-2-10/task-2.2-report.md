# Task 2.2 report: Kafli 02 timeline (Recipe T)

Status: DONE_WITH_CONCERNS (see Concerns: two shots self-score 6.5 (rows 6 and 10), several sit at 7 by a thin margin;
two pilot files changed by a pure move to shared/, proven by regress, the pilot's shots.json and its story test).

## Commits (branch `claude/amazing-gauss-pxcxzh`)

- `1f265c8` Kafli 02: heimur — síðustu lagfæringar (the four carried world must-fixes, Ruling 17; own commit, first)
- `deb8ebd` Kafli 02: tímalína, yfirlag og skýringarspjöld

## What was implemented

### Step 1: the four world must-fixes (commit 1f265c8, regress 11/11 before it)

1. `cutaways.ts`: `lake.visible = m > 0.02;` restored (a comment had swallowed it).
2. `berg` (rows 18-19): a rime ribbon along the crack (strips round the flake's outline and both sides of the seams,
   alpha feathered, `alphaTest` driven by frost so it grows with the words); the facets' shade lifted (`kmatLift`,
   twoTone lift 2.2) and the column relief smoothed (0.14 m columns, 0.05 noise) so nothing goes navy; muted grass
   (`#6b8048`, non-casting batch).
3. `skafl` (rows 23-24): kóf sheets near the lens (4, aimed at the house's lower half), 3:1 flake streaks, plumes off
   the ridge, the lee eave and the drift's crest (fxSnowPlume).
4. The log wedge: the pit's walls are built in a non-casting batch, so no cast-shadow wedge; re-judged on a still
   (s_2350 now: the cut face reads as layers under the road, no wedge).

### Step 2-3: the timeline (Recipe T)

- `src/kaflar/kafli02/story.ts` (179 lines): the 29 Skotlisti rows, each on its own word (`wordAt`/`frameOf`
  through `shared/timeline.ts` `anchors`/`shotsOf`), CUT lead 2, TOTAL 2569 (last word end 85.039 s + tail 18).
  Beats (hrifsaði, brætt, heldur, brýst, hverfur, vatn#3, út, brýtur, grjótið, missir, hægir, skafl, brúna), two
  flashes (hrifsaði, brýst), five kicks, two crossfades (into row 12 and row 27, 3D only). Every real shot has its own
  camera (`shared/camera.ts` zoom/dolly/pushK/rolled), its own fov, sky share and DOF focus (`daylightDof`, ground or
  aerial; the cabin close-ups on the speaker's head). The world's story runs on words through a new `ramp` on the
  ShotDef (flood, bridge, wall, melt, crack, frost, ice, drift lerp over [word, word]); `swap` changes a face on a
  word: Sóley `whistle` -> `curious` on "grjótið?" (row 17, the logged deviation), Kári `whistle` -> `shock` on
  "brúna" (row 28).
- `src/kaflar/kafli02/cues.ts` (124): every overlay cue on its word (lead 0-3), the yellow words (numbers, íðorð:
  rof, veðrun, set, skafl...), the two questions on coloured fields (VATN ER MJÚKT? Kári row 12; HVAÐAN? Sóley row 17),
  the prediction pause (HVAÐ HELDURÐU? held over the spliced second after "sér?", i = 140; the reveal "MISSIR" lands on
  its own word), captions via `captionChunks` with the chapter default `captionDefaults` (noOverlap, pilot Minor 5).
- `src/kaflar/kafli02/Overlays.tsx` (96): slams BRÚ?!, 50.000 TONN / Á SEKÚNDU, ≈ 20 ÓLYMPÍULAUGAR, 2× HRAÐAR,
  64× ÞYNGRI; bursts BÚMM! ×2, KRAKK!, MISSIR FARMINN!; calendar badges NÓVEMBER 1996 and 5 VIKUR (pages turning);
  stamp HORFIN; Sóley nodding in an inset (row 24); caption top 1610 on boards, 1390 elsewhere.
- Boards (pilot style: navy BOARD_BG, Tag/Arrow/PenPic, pop; content inside y 300-1560):
  - `boards/magn.tsx` (121): row 8 counter rolling to 50.000 with a stopwatch and tonne blocks streaming; row 9 twenty
    Olympic pools draining and refilling on every tick.
  - `boards/farvegur.tsx` (133): rows 13-15 one continuous river section: the current's arrows, ÍS / GRJÓT / SAND riding
    on their words, a speedometer 1× -> 2× as the arrows stretch, a pebble rolling, a balance with the 64× boulder,
    Kári gaping in an inset.
  - `boards/hugtok.tsx` (152): row 16 ROF (water, ice and wind each carrying chips away; VATN/ÍS/VINDUR tags on
    their icons); row 22 SET (stones sink first, then sand, layer on layer, GRJÓT / SANDUR / SET tags); row 25 the
    analogy (drift panel beside the flood panel; VINDUR = FLÓÐ, SNJÓR = SANDUR, SKAFL = SET).
- Registry: Kafli02 now exports its CUES (the sampler stub is gone); `Kafli02.tsx` mounts the Overlays.
- Shared moves on first reuse (pure moves, "move code, never copy it"):
  - `cuesOf` / `cueLookup` / `Cue` / `CueSpec` from `kafli01/cues.ts` to `shared/timeline.ts`; Kafli 1 imports them.
  - `FieldCaption` from `kafli01/Overlays.tsx` to `shared/overlays/FieldCaption.tsx`; Kafli 1 imports it.
  - Proven by `tools/regress.sh` 11/11 byte-identical and the pilot's story test unchanged and green.

### Look work (my own round 1, against the pilot's stills)

- Cameras reworked after a first full still pass: hlaup lenses lifted out of the waves (rows 1, 2, 7, 10); row 11
  now a long lens down the bridge (standing spans either side, the torn middle gone); cabin rows 12 / 17 / 28 framed
  from the front seats so faces are whole and the fields sit under the chin; row 24 from the east, low, onto the lee
  drift; row 26 close on the car.
- World tweaks for the look (Kafli 02 only): warmer basalt and moss (`sets.ts`), a blizzard of streak flakes near the
  lens (`cast.ts`), the drift's crest inked and its lee face shaded deeper (white on white read as nothing), the kóf
  near the lens and the ground haze thinning with the wind, and row 24's wind 0.55 (the lee: "vindurinn hægir á sér").
- Overlay placement: BRÚ?! moved below the bridge (top 1110) so it no longer covers the truss; Sóley's inset moved
  off the drift (top-right); ROF tags snug to their icons (they had read as labelling the next lane).

## Tests and results

- `npx vitest run`: 37 files, 379 tests, all pass.
- `npx tsc --noEmit`: clean. `npx tsc --noEmit -p tests`: clean.
- `python3 -m pytest -q`: 129 passed, 2 skipped, 1 xfailed.
- `python3 tools/still_check.py out/k2t/*.jpg`: exit 0 (29 stills, `out/k2t/s_<frame>.jpg`).
- `tools/regress.sh`: all 11 stills byte-identical on the final tree (run alone; see Concerns for a run made under load) (outputs kept in `out/regress/`).
- Kafli 03-07 cmp (src/shared touched): Kafli03 150 and 290, Kafli04 210, Kafli05 150, Kafli06 170, Kafli07 250 rendered from a worktree at 1f265c8 (before
  the shared moves) and from the final tree: all 6 byte-identical (cmp). The pilot's shots.json (export_shots Kafli01)
  is byte-identical before and after, and `tests/kafli01.story.test.ts` is unchanged and green.
- `npx tsx tools/export_shots.ts Kafli02` -> `out/kafli02/shots.json`: 29 shots, 2569 frames, flashes 67 and 489, crossfades 851-861 and 2304-2316, 40 cues.

New / changed tests:
- `tests/kafli02.story.test.ts` (257 lines, new): timeline (contiguity, TOTAL, 29 rows/scenes from the Skotlisti, the
  8 boards, anchors 0-3 frames early, own camera and lens key per shot, distinct framings, beats/flashes/kicks on their
  words, crossfades 3D-only, world story follows words); cues and captions (leads, Skotlisti overlays, caption tops,
  no overlap, the fields, the pause, MISSIR on its word); the anchor snapshot (pilot Minor 4); captionsFit for every
  chunk, slam and burst (no exceptions outside Kafli 1); every overlay glyph in the embedded faces (Plus Jakarta Sans /
  Inter); export_shots; per-draw safety (`expectPerDrawSafe`) on one posed World across all 3D shots and on both Worlds
  of each crossfade (the kafli05/06 two-World pattern).
- `tests/fixtures/kafli02-anchors.json` (new): the committed anchor snapshot.
- `tests/kafli02.round2.test.ts` renamed `tests/kafli02.contract.test.ts` (git mv) and updated for the ramp/swap fields;
  `tests/kafli02.world.test.ts` updated to the real timeline (the sampler shots are gone).

## TDD evidence

- RED: `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/scratchpad/t22/red.log` (the story
  test failing to import: no cues.ts / Overlays yet) and `.../t22/red2.log` (23 tests, 15 failing on the stub timeline:
  TOTAL, rows, boards, anchors, beats, world story, cues, fields, pause, MISSIR...).
- GREEN: the same file, 23 tests passing, inside the full suite above.

## Files changed (timeline commit)

- New: `src/kaflar/kafli02/{cues.ts, Overlays.tsx, boards/magn.tsx, boards/farvegur.tsx, boards/hugtok.tsx}`,
  `src/shared/overlays/FieldCaption.tsx`, `tests/kafli02.story.test.ts`, `tests/fixtures/kafli02-anchors.json`.
- Changed: `src/kaflar/kafli02/{story.ts, geo.ts, cast.ts, sets.ts, Kafli02.tsx}`, `src/kaflar/registry.ts`,
  `src/shared/timeline.ts`, `src/kaflar/kafli01/{cues.ts, Overlays.tsx}` (pure moves), `tests/kafli02.world.test.ts`,
  `tests/kafli02.round2.test.ts -> tests/kafli02.contract.test.ts`.
- Every file stays under 400 lines (largest: geo.ts 303, sets.ts 303).

## Per-shot self-score (mid-shot stills, `natturufraedi/out/k2t/s_<frame>.jpg`, sheets `out/k2t/sheet{A,B,C,D}.jpg`)

Mid-shot frames are the rounded middles of the final SHOTS. Scores are against the pilot's stills
(`tests/fixtures/regress/Kafli01/*.jpg`, `GeysirShort/*.jpg`), which sit on the second row of each sheet.

| shot | rows | still | self /10 | what would lift it |
|---|---|---|---|---|
| 1 | 1 hook, the flood out of the arch | s_31 | 7 | the torrent's wave bands read a little terraced; a closer, lower arch |
| 2 | 2 the bridge snatched (BÚMM, BRÚ?!) | s_98 | 7 | the shared Burst (fixed 35 frames, centred y 500) still clips the truss's right end; more spray at the tear |
| 3 | 3 Skeiðarársandur from the air, NÓVEMBER 1996 | s_189 | 7 | the glacier band is pale; a brighter road/bridge line across the black sand |
| 4 | 4 the eruption under the ice (section) | s_287 | 7 | the chamber's glow could carry more of the lower frame |
| 5 | 5 the lake under the shelf, 5 VIKUR | s_378 | 7 | the lake's edge against the ice could read sharper |
| 6 | 6 the ice holds, then cracks | s_454 | 6.5 | still an abstract wall of ice layers; frame the lid lifting over the lake from further out, the cracks bigger |
| 7 | 7 the burst (BÚMM) | s_503 | 7 | the burst covers the lip's falling blocks for its 35 frames |
| 8 | 8 board: 50.000 tonn a second | s_581 | 7 | the top third waits for the slam (it lands at 602) |
| 9 | 9 board: ≈ 20 Olympic pools a second | s_685 | 7 | pools could be larger (fewer per row) |
| 10 | 10 the bergs in the flood | s_759 | 6.5 | the bergs are ~12 % of the frame and the glacier wall fills the top third; a closer lens was tried (the bergs swept into the lens, worse) and reverted |
| 11 | 11 the bridge gone (HORFIN) | s_822 | 7.5 | a span mid-tip at the mid-frame instead of the clean gap |
| 12 | 12 Kári: VATN ER MJÚKT? | s_916 | 7 | Sóley half out of frame at the right |
| 13 | 13 board: the river section, the current | s_1041 | 7 | the lower third is empty until the load arrives (ÍS at 1050) |
| 14 | 14 board: 2× HRAÐAR | s_1129 | 7 | the speedometer could be larger |
| 15 | 15 board: 64× ÞYNGRI, Kári gaping | s_1206 | 7 | Kári's inset arrives late (1217); the balance could be larger |
| 16 | 16 board: ROF | s_1322 | 7 | lower third empty until the ROF tag (1359) |
| 17 | 17 Sóley: HVAÐAN? (curious on "grjótið?") | s_1418 | 7 | her window and what passes it are barely in frame |
| 18 | 18 the cliff: water in the crack freezes | s_1502 | 7 | the rime rim could be brighter against the basalt |
| 19 | 19 KRAKK: the flake breaks off | s_1603 | 7 | the fallen block's blue-grey shade reads a little cold |
| 20 | 20 the flood slows on the sand | s_1701 | 7 | the fan's lobed edge could take more of the frame |
| 21 | 21 MISSIR FARMINN: the load sinks | s_1773 | 7 | murky grey; the stones could be lighter against the bed |
| 22 | 22 board: SET | s_1854 | 7 | the tank's upper half is mostly water; bigger sand grains |
| 23 | 23 the house through the kóf | s_1960 | 7 | the plumes off the ridge are faint against the overcast sky |
| 24 | 24 the drift in the lee, Sóley nodding | s_2066 | 7 | the drift reads by its inked crest and lee shade only; more contrast between the drift and the yard |
| 25 | 25 board: VINDUR = FLÓÐ, SNJÓR = SANDUR, SKAFL = SET | s_2189 | 7 | the panels could be larger still |
| 26 | 26 today: the car on the road | s_2282 | 7.5 | - |
| 27 | 27 the layers under the road | s_2350 | 7 | the cut face could be warmer, the stones larger |
| 28 | 28 Kári: "tók brúna" (shock on "brúna") | s_2420 | 7 | his hat touches the top edge |
| 29 | 29 the end, from the air | s_2510 | 7 | as row 3: a brighter road line |

## Self-review findings

- The diff was read file by file before the commit. Fixed on the way: a stale "sampler" test title (world test), the
  row 11 / 17 / 24 / 26 camera comments after their reframes.
- Shared moves are pure: `cuesOf`/`cueLookup` are the pilot's `build`/`cue` bodies verbatim; Kafli 1 keeps its exports
  (`build`, `cue`, `Cue` re-exported), so nothing that imports `kafli01/cues` changes. `FieldCaption` is the pilot's
  component verbatim, its prop type widened from `K1Chunk` to `{ text, a }` (what it reads).
- `ShotDef.ramp` runs every story lerp over [word, word] but leaves `slow` on the whole shot, because `flowT`
  integrates the slowing over the shot. The story test checks the ramps sit on their words (the +30 shifted fixture
  and the world-story test); slow's whole-shot run has no test of its own.
- `×` and `=` (board tags) are not in GlyphTest; they are Latin-1 / ASCII, inside the embedded faces' ranges (the
  story test checks every overlay string), and they render in the display face on s_1129, s_1206 and s_2189.
- Captions vs faces and labels: checked on every still. Fixed: BRÚ?! lowered off the truss (top 1110), Sóley's
  inset moved off the drift, ROF tags snug to their own icons (they read as labelling the next lane), the cabin
  fields now sit under the chin (rows 12, 17).
- Files: all under 400 lines (largest geo.ts and sets.ts, 303 each); boards split by topic (magn, farvegur, hugtok).

## Concerns

- Rows 6 and 10 self-score 6.5, under the bar; the rest sit at 7 to 7.5, most by a thin margin. The likeliest
  reviewer asks are in the table's last column.
- A regress run made while another still render was running reported Kafli01/905.jpg changed (PSNR 65 dB, max
  difference 11 levels, a strip at the right edge). Re-rendered alone it is byte-identical, and the final regress run
  alone is 11/11. swangle under CPU load does not seem perfectly deterministic: worth running regress on an idle
  machine (no parallel renders).
- Pilot files touched only by the two moves to shared/ (proof above). The pilot's final-review Minor 4 (anchor
  snapshot: committed as `tests/fixtures/kafli02-anchors.json`) and Minor 5 (`captionDefaults` noOverlap) are followed.
- The shared Burst has a fixed 35-frame life and a fixed place (centre y 500); on row 2 it overlaps BRÚ?! for about
  16 frames and the truss's right end. Changing that is a shared-component change (regress) and was left alone.
- Sóley's row 17 expression is `curious` (the logged deviation), cued on "grjótið?" via `swap`.
- Earlier in this task (before the timeline): `setWindowGlow` was dropped for a per-World lit window material
  (per-draw safety), and the must-fix stills were judged on the sampler; both are in commit 1f265c8.

# Look round 1

Fixes for `task-2.2-review-1.md`.

**Commits on `claude/amazing-gauss-pxcxzh`, both pushed:**
- `6cea446`: I1 on its own, a pure move of the caption algorithm into `shared/timeline.ts` `heldCaptions`.
- `55cb6e2` "Kafli 02: tímalína — lagfæringar eftir rýni 1": everything else.

**Where the outputs are:**
- 29 new mid-shot stills: `natturufraedi/out/k2t/s_<frame>.jpg`, with the grid at `out/k2t/sheet.jpg`.
- The previous stills and sheets: `out/k2t/r0/`.
- Motion frames: `out/k2t/mot/`, as `r08_{560,575,590,600,615,635}.jpg` and `r19_{1558,1565,1580,1595,1610,1640}.jpg`, plus `r08_strip.jpg` and `r19_strip.jpg`.

## Per row, before and after

The "before" scores are the review's. The "after" scores are my own, against the new stills.

| row | still | before | after | what changed |
|---|---|---|---|---|
| 1 hook | s_31 | 6.5 | 7 | C1 is low and close: 115 m out, 10 m over the flood, fov 27, pitched down. The arch's mouth and breakers fill about 30 % of the height under the ice lip, with a strip of sky and the torrent below. The focus is on the breakers at the mouth (SNOUT.z + 20), so the arch is within 1 px. |
| 2 bridge | s_98 | 7 | 7 | The BÚMM burst runs 18 frames (67–85), so it is gone before BRÚ?! at 86. |
| 5 lake | s_378 | 6.5 | 7 | C5 is square onto the cut with the lake mid-frame. The lake's lift is 0.7 × I.lift, so it thickens to about 15 % of the height by 415. |
| 6 the ice gives | s_454 | 6 | 7 | C6 is wide on the whole shelf. Five inked cracks each rise from the lake up the cut face, then run on in three 22 m runs over the dome. They grow on "heldur" and widen as they go (5 → 14 m cards), and a new 0.8 kick lands on "heldur". |
| 7 burst | s_503 | 7 | 7 | The burst runs 20 frames and sits higher (cy 250), so the lip's blocks read under it. |
| 8 50.000 tonn | s_581 | 6 | 7.5 | The stopwatch starts on "fimmtíu", and the counter and the sweep run together over 30 frames. The counter rolls like an odometer, so a half-turned digit is a carry, never a wrong number. At 600 the watch is a full disc and the counter reads 50.000, before the slam; the board isn't cut mid-sweep (see `mot/r08_strip.jpg`). |
| 10 bergs | s_759 | 6 | 7 | The lens sits 4.5 m over the water among the repositioned hero bergs (HERO): the near berg is 22 m off, the others 45 m and 110 m. The bergs fill about 45 % of the height, the snout is a band of 15 % or less, and there is no sky. Each berg rocks at its own rate and drifts in yaw, and on "berast" a surge shoves, lifts and rings it (`iceAt`/`setBig` `bump`, zero on every other row) with a 0.5 kick. |
| 11 HORFIN | s_822 | 7 | 7 | Minor 6, in part. The massif material keeps 0.55 of the scene's fog, Öræfajökull's flanks carry radial gullies, and the lens is crisper (cInf 8 → 6). It still reads as a smooth grey wedge; see "Not fixed". |
| 17 HVAÐAN? | s_1418 | 6.5 | 7 | The lens is in the front passenger seat at her eye level, three-quarter on Sóley. The car is staged under Lómagnúpur (carX −3600, was 200), so the mesa's cliffs and green talus fill her window over the sandur, and the headliner is down to a thin band. Her lens cInf is 5, the cabin key. |
| 18 frost | s_1502 | 7 | 7 | Grass is now #6b7057 (was #6a7150) and moss #5a624f (was #59654a). Saturation measured on the render: lit median 0.37 (p90 0.39), shade 0.34 (p90 0.44); before, lit was 0.48 and shade 0.44. Hue is 70°, olive, neither lime nor cyan. |
| 19 KRAKK | s_1603 | 5.5 | 7 | C19 and C19b are low and further out: the flake breaks mid-frame, under the KRAKK! burst at cy 150, and the pieces stay in frame to 1640 (`mot/r19_strip.jpg`). The flake and its pieces get their own material: the same basalt map at a shade lift of 0.8, where the face uses 2.2. Their broken sides are warm grey #a89c84. Frost alpha is 0 inside the flake's bed. Measured: the shaded sides went from #5f5c77 (h 247°, s 0.23) to medians #443a39 and #494249 (s ≤ 0.16). |
| 20 slowing | s_1701 | 7 | 7.5 | Three yellow board arrows lie on the water along the flood's line, projected through the shot's lens (`flowArrows.tsx`). Each is the distance the current runs in a fixed time × slowFactor, so they shorten as the flood slows. |
| 24 drift | s_2066 | 6 | 6.5 | C24 looks from the south-east along the east gable, 5.5 m up. The red gable shows clearly, the inked crest wanders across the yard, and the blue-grey lee face (#7389aa) falls away under it. The near-lens kóf sheets are off when wind < 0.6. The ridge plumes now scale with the wind (0.55 here), so they no longer veil the gable. |
| 25 analogy | s_2189 | 7 | 7 | Board arrows replace "=": VINDUR → FLÓÐ, SNJÓR → SANDUR, SKAFL → SET. |
| 26 car today | s_2282 | 7 | 7 | The massif has more tone (Minor 6, as in row 11). |

The other rows (3, 4, 9, 12–16, 21–23, 27–29) were not touched, and they read the same on the sheet.

## The proofs

### I1, the pure move (`6cea446`, checked when it was committed)
- `tools/regress.sh`: 11/11 byte-identical against the stored references.
- The pilot's `shots.json` sha256 is `8ff6cba1…`, identical before and after. Re-checked now, after `55cb6e2`: still `8ff6cba1…`.
- The Kafli 01 story test is unchanged.
- The Kafli 01 and Kafli 02 caption tables are byte-identical before and after.

### Burst `dur`/`cy` and the kmat `lift` defaults

**This environment no longer reproduces the stored references.** `tools/regress.sh` (run alone) reports 11/11 changed, at PSNR 39.0–47.7 dB. A single ref re-run alone gives the same PSNR, so the difference is deterministic. A clean worktree of HEAD before this commit (`3c99aff`) renders the same 11 frames with the same differences.

My tree renders all 11 regress frames byte-identical to that HEAD worktree's renders (11/11 `cmp`). So the new defaults (Burst `dur = 35`, `cy = 420`; `kmat` `lift = 1`) draw exactly what they drew before. The drift in the references comes from the render host, not from the code. I did not re-bless the references; that needs the user's decision.

### Kafli 02 `shots.json`

Re-exported (`out/kafli02/shots.json`, sha256 `85a09931…`). Shots, flash, xfade and planned are identical to before. Only two cue runs changed:
- `burst-bumm`: 67–102 → 67–85;
- `burst-brystur`: 489–524 → 489–509.

## Tests
- `npx vitest run`: 38 files, 384 tests passed. This includes:
  - the new "a shot's slowing runs over the whole shot, never its ramp; flowT is its integral";
  - the anchor snapshot, updated for the new `berast` beat.
- `npx tsc --noEmit` and `npx tsc --noEmit -p tests`: clean.
- `python3 -m pytest -q`: 129 passed, 2 skipped, 1 xfailed.
- `python3 tools/still_check.py out/k2t/s_*.jpg`: exit 0 on all 29 stills.

## Notes
- **Row 8:** "fimmtíu" starts the watch, through the tonn-count cue. The tonn-tick on "sekúndu" is kept, but only as a pulse on the finished watch.
- **Row 10:** HERO is repositioned to make the water-level corridor: `[[130,-0.3,12],[178,0.32,14],[265,-0.16,12],[240,0.34,11],[85,0.7,8],[60,-0.55,7]]`. `ShotDef.bump` and `stateOf().bump` are new; they are −1, meaning off, on every row but 10.
- **Anchor snapshot:** `tests/fixtures/kafli02-anchors.json` gains `beat:berast` and was updated with `UPDATE_SNAPSHOTS=1`.
- **The daylight rule holds:** outdoor ground shots keep cInf ≥ 6. That is why row 1 focuses on the breakers in front of the arch rather than the arch face: the near torrent then blurs less.

## Not fixed, or only in part
- **Row 1:** the portal is 112 m wide and only about 12 m of it shows above the flood. At any distance where the arch is 25 % of the height, it overflows a 9:16 frame and reads as a wide dark mouth, not a rounded arch. Fixing that means changing PORTAL or the snout cliff, which other rows share. The torrent is also beige under this sun, not brown.
- **Row 17:** the window shows the mountain (Lómagnúpur) but not the glacier. From the road, the glacier is a band no more than about 5° high, and her window faces away from Öræfajökull.
- **Row 19:**
  - The basalt face keeps its 2.2 shade lift, so the flake's shadow on the face as it leaves (1580) is lavender-grey (#64627a).
  - The pieces' shadows on the talus are bluish.
  - The slab and pieces themselves are fixed.
- **Row 24:** the drift is still mostly white on white. It reads as a ridge with a crest and a lee face, but its profile against the wall is not as strong as the review asked.
- **Minor 6 (rows 11 and 26):** the massif's ink fades with distance, and its gullies barely show at 9 km. It has more tone but still no inked form.
- **Regress references:** they no longer reproduce on this host (see above). They need re-blessing once the user decides.

# Look round 2

Fixes for `task-2.2-review-2.md` (Ruling 31).

**Commit:** `ab6d673` "Kafli 02: tímalína — útlitsumferð 2", pushed to `claude/amazing-gauss-pxcxzh`.

**Render env:** every render used the pinned env (`REMOTION_GL=swangle`, `REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, `REMOTION_TMP=/tmp/remotion-tmp`).

**Outputs:**
- 29 new mid-shot stills: `out/k2t/s_<frame>.jpg`, with the grid at `out/k2t/sheet.jpg`.
- The round-1 set (stills, sheet and `mot/`): `out/k2t/r1/`.
- Motion frames: `out/k2t/mot2/`, each row with a `_strip.jpg`:
  - row 1: frames 5, 20, 31, 45, 60;
  - row 10: frames 740, 752, 759, 770, 785;
  - row 17: frames 1390, 1418, 1430, 1445;
  - row 19: frames 1565, 1575, 1590, 1603, 1620, 1640;
  - row 24: frames 2015, 2040, 2066, 2090, 2110, 2122;
  - row 8 (the crown): frames 602, 612, 622.

## Per row, before and after

The "before" scores are review 2's. The "after" scores are my own, against the new stills and motion frames.

| row | still | before | after | what changed |
|---|---|---|---|---|
| 1 hook | s_31 | 5.5 | 7 | The reviewer's C1: `zoom([OUTLET.x+100,32,SNOUT.z+330],[OUTLET.x-4,7,SNOUT.z+40],34,…)`, with DOF focus `[OUTLET.x,8,SNOUT.z+10]` at cInf 6. The white snout fills the top third and the arch's dark mouth and breakers cross the middle. Below, the brown torrent carries 4–5 bergs at the lens. It holds through 5 to 60. The grey band, the blown-up breaker cards and the beige torrent are gone. |
| 8 50.000 tonn | s_581 | 7.5 | 7.5 | The watch group drops 40 px (y 640 → 680) and the slam rises 20 px (top 170 → 150). Through the pulse (612, 622), "Á SEKÚNDU" sits clear of the crown. Only the slam's 2.1× entrance frame (602) still crosses it briefly. |
| 10 bergs | s_759 | 6.5 | 7 | The C10 look is raised to `[37,-3,SNOUT.z+187]`, about 6° down. The bergs now sit across the middle, with the arch and breakers above them and less blurred near water. The surge on "berast" still shoves them (752–785). |
| 17 HVAÐAN? | s_1418 | 6.5 | 7 | C17 looks to z −0.68 at fov 46. Her face is whole from 1390 to 1445. The window on the right shows Lómagnúpur, its green talus and the sand. |
| 19 KRAKK | s_1603 | 6.5 | 7 | `flakeAt` uses `vz = 0.9+0.7·hh(k,21)` and `vx = (hh(k,22)−0.5)·4.0`, so the pieces break at the foot and spread across the talus. Three or four lie side by side from 1620 ("í mola"), all above the caption band. C19b's look y is −4.0. `flake.castShadow = spall <= 0` (`World.update`) removes the lavender patch on the face (1575–1590). |
| 24 drift | s_2066 | 6.5 | 7 | The reviewer's C24: `zoom(at(SKAFL,[27,1.4,5]),at(SKAFL,[9,2.2,-1]),38,…)`. The lee face turns to the lens as a blue-grey bank under its inked crest, the red gable rises out of it, and by 2110 the boards are buried to about half. Three kinds of ground snow drop out in the lee's calm (wind < 0.6, row 24 only; row 23's s_1960 is byte-identical to before): the ground `haze` cards, the `kof` ground bands, and the drift-crest plumes. Those last two were still veiling the wall in my first pass (2066–2122). |

The other rows were not touched. The sheet matches review 2's descriptions for rows 2, 7, 11 and 20, and HERO is unchanged.

## kmat: the cache key now includes `lift`
- **RED first:** I added the test "a key asked for with two shade lifts gives two materials, each its own lift (whichever came first never wins)" to `tests/batch.test.ts`. It failed on the old `kmat` with `expected MeshLambertMaterial … not to be MeshLambertMaterial` (Object.is).
- **The fix:** `kmat` caches by `key` when `lift === 1`, and by `` `${key}|lift${lift.toFixed(3)}` `` otherwise. The default path is the same lookup as before. The test then passes. It also checks the program keys (`twoTone5_2.200`, `twoTone5_1.000`) and that repeated calls return the cached material for each lift.
- **Regress, alone, with the pinned env, on the final tree:** 11/11 byte-identical.

## Other checks
- `out/kafli02/shots.json` is re-exported and unchanged (sha256 `85a09931…`).
- `python3 tools/still_check.py out/k2t/s_*.jpg` exits 0.

## Tests
- `npx vitest run`: 38 files, 386 tests passed.
- `npx tsc --noEmit` and `npx tsc --noEmit -p tests`: clean.
- `python3 -m pytest -q`: 167 passed.

## Not fixed
- **Row 19's blue shadow on the talus** (review 2, Minor 7; optional). I tried the talus at shade lift 0.4 and rendered it. The shadow went darker but stayed blue: (22, 24, 38) against the olive talus at (58, 60, 49). That is because dark shade picks up a blue cast in this light whatever the material's lift, so I reverted the change. It is small: a puddle beside the pieces.
- **Row 8's entrance frame:** at 602 the slam's 2.1× entrance still crosses the crown for a few frames. It is clear from the moment the slam settles.
- **Row 24's gable:** the ridge plumes, at the calm's 0.55 opacity, still pale its top. The wall and the drift below read clearly.
- **Review 2's other optional minors are not taken:** the greener grass (Minor 4) and the bergs touching in row 10 (Minor 5).
