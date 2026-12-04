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
