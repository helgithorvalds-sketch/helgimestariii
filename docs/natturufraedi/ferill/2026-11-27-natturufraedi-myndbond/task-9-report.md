# Task 9a report: `render_chunks.sh` and the Chapter 1 look pass

Status: DONE_WITH_CONCERNS (see Concerns). Scope per Ruling 30: brief Steps 1–5 only. No full render, no mux, no reviewer dispatched.

Paths are relative to `natturufraedi/` unless stated otherwise.

## 1. `render_chunks.sh` (brief Steps 1–4, TDD)

### Design (`tools/render_chunks.sh`)
- Usage: `tools/render_chunks.sh <comp> <outdir> [chunk=300]`. `set -euo pipefail`. `chunk` must be a positive integer.
- `<outdir>` is resolved to an absolute path first; then the script `cd`s to the project root, so it runs from anywhere.
- **TOTAL is read from the composition**: `npx remotion compositions src/index.ts` (stdout table), column 4 of the row
  whose first field is `<comp>`. A missing composition or non-numeric count fails loudly.
- **Render flags** (Ruling 5): `--gl=${REMOTION_GL:-swangle}` always; `--browser-executable=$REMOTION_BROWSER` when set
  (remotion.config.ts honours it too); `REMOTION_TMP`, when set, becomes `TMPDIR` for the bundles.
- **Per chunk** `a..b` (`b = min(a+chunk-1, TOTAL-1)`, so the last chunk is the remainder):
  - skip when `chunk-<a>.mp4` exists **and** decodes to exactly `b-a+1` frames
    (`ffprobe -count_frames … nb_read_frames`, a real decode, so a truncated or corrupt file counts short or fails);
  - otherwise render `--frames=a-b --muted --codec h264 --crf 16 --overwrite` into `chunk-<a>.part.mp4`, check its frame
    count, and only then `mv` it to `chunk-<a>.mp4`. A render killed by a container restart therefore never leaves a
    file under the final name; the next run deletes the stale `.part` and renders that chunk again.
- **Concat**: `concat.txt` lists exactly the computed chunk names (stale files from another chunk size are ignored);
  `ffmpeg -f concat -safe 0 -c copy` → `picture.part.mp4`; it must decode to **TOTAL** frames, else exit 1; then `mv` to
  `picture.mp4`. The last line proves it: `picture.mp4: N frames = <comp> TOTAL`.
- To redo part of the film after a change (brief Step 7): delete those `chunk-*.mp4` files and re-run.
- Found while going GREEN: ffprobe's CSV writer prints `30,` for Remotion's mp4s (they carry an empty side-data entry),
  so the frame count is read with `-of default=nw=1:nk=1`.

### Test (`tests/test_render_chunks.sh`, run from `natturufraedi/`)
Five phases, on GlyphTest (60 frames) in a `mktemp` dir:
1. First run with `chunk=30`: exactly 2 chunks of 30 frames, `picture.mp4` of 60 frames, both logged as `render chunk-…`.
2. **Resume**: re-run → `skip chunk-0` and `skip chunk-30`, no `render chunk`, and the chunk files' md5 sums are unchanged.
3. **Partial chunk**: `chunk-30.mp4` replaced by a valid mp4 holding only 10 of its frames → `skip chunk-0`,
   `render chunk-30`, back to 30 frames, `picture.mp4` 60.
4. **Corrupt chunk**: `chunk-0.mp4` truncated to 4000 bytes (as after a killed write) → `render chunk-0`, `skip chunk-30`,
   back to 30 frames, `picture.mp4` 60, and no `.part` file is left behind.
5. **Remainder**: `chunk=45` into a fresh dir → `chunk-0` 45 frames, `chunk-45` 15 frames, `picture.mp4` 60.

### RED → GREEN
- RED (script absent):
  ```
  == 1. first run: 2 chunks + picture.mp4
  bash: tools/render_chunks.sh: No such file or directory
  FAIL: render_chunks.sh exited non-zero
  ```
- GREEN (53 s):
  ```
  == 1. first run: 2 chunks + picture.mp4
  GlyphTest: 60 frames, chunks of 30 -> /tmp/tmp.HK6EobvOkB/glyph
  render chunk-0 (frames 0-29)
  render chunk-30 (frames 30-59)
  picture.mp4: 60 frames = GlyphTest TOTAL
  == 2. re-run: both chunks skipped, nothing rendered
  skip chunk-0 (30 frames ok)
  skip chunk-30 (30 frames ok)
  picture.mp4: 60 frames = GlyphTest TOTAL
  == 3. partial chunk (a valid mp4 with 10 of its 30 frames) is re-rendered
  skip chunk-0 (30 frames ok)
  render chunk-30 (frames 30-59)
  picture.mp4: 60 frames = GlyphTest TOTAL
  == 4. corrupt chunk (truncated mid-file, as after a killed render) is re-rendered
  render chunk-0 (frames 0-29)
  skip chunk-30 (30 frames ok)
  picture.mp4: 60 frames = GlyphTest TOTAL
  == 5. a chunk size that does not divide the total: last chunk is the remainder
  render chunk-0 (frames 0-44)
  render chunk-45 (frames 45-59)
  picture.mp4: 60 frames = GlyphTest TOTAL
  PASS test_render_chunks
  ```
- **Mutation check**: with the skip test weakened to "file exists" only, the test fails at phase 3
  (`skip chunk-30` on the 10-frame file; the script's own final guard then exits non-zero:
  `picture.mp4 has 40 frames, expected 60`). Restored afterwards.
- **Join is seamless**: frame timestamps of a 2-chunk `picture.mp4` run 0 → 1.9667 s with a single delta of 1/30 s,
  duration exactly 2.000 s.
- **Kafli01**: `npx remotion compositions` reports `Kafli01 30 1080x1920 2674`, and `render_chunks.sh` will refuse a
  `picture.mp4` that does not decode to exactly that many frames (proved on GlyphTest above; the Kafli01 run is 9b).

## 2. Look pass (brief Step 5)

Hard constraints kept: `npx tsx tools/export_shots.ts` writes a `shots.json` that is **byte-identical** to the base
commit's (32 shots, `TOTAL = 2674`, the same boundaries, cues, flashes and crossfades). No timing, word, cue or mix
change. Shared-code changes are opt-in or Heimaey-only (details under "Files changed"); Geysir 100/800/1500 are
PSNR inf.

Stills: `out/k1t4/` (scale 0.5). File refs are `src/…` at the committed line numbers.

### Triage

| # | Item | DO / SKIP | Why | What changed (file:line) | Still |
|---|---|---|---|---|---|
| 1 | Sóley's hair stroke reads as a cross brow (rows 10, 28, 30) | **DO** | A face reading wrong, recurring in 3+ shots on the series' lead. | Cause: her low fringe puts the brows on the hair, in thick ink with the inner ends low, over a scallop that dips at the centre. New opt-in `Outfit.fringe` (`shared/look/toon.ts:41`), set only on Sóley (`shared/cast/recurring.ts:10`): brows on a fringe are thin dark-auburn tapers with the inner ends raised (`toon.ts:340`), and the scallops lift at the centre instead of dipping (`toon.ts:413`). Row 10 also gets a new additive Expr `curious` (open eyes, inner brows up, small "o"; `toon.ts:270`, used at `kaflar/kafli01/stofa.ts:48`) in place of `whistle`, whose closed dash eyes read sceptical. The Skotlisti's word for row 10 is "forvitin", which `curious` matches. | s_815, s_2362, s_2561 |
| 2 | Hook: wispier vertical steam; strongest first frame | **DO** | The first 3 s decide whether a viewer stays. | New `fxSteamWisp` / `wispLayers` (`kafli01/fx.ts:222`, `:240`): three thin, swaying, blurred strands of different heights that rise from nothing at the foot and fade at the top, replacing row 1's stacked "cotton-ball" billows (opt-in 4th field of `slongur`'s steam tuple, `cast.ts:170`, row 1 at `cast.ts:364`). Each wisp slides 5 m toward the lens along its own line of sight (`cast.ts:208`), which keeps its screen position but puts it in front of the sloping wall; the old columns' feet were cut flat by the wall face (visible in k1t3 s_50 and frame 0). | s_0, s_50 |
| 3 | Greyer hose vs mustard trousers; cooled patches grey-black (rows 1, 2, 22, 23) | **DO** (hose) / **SKIP** (patches) | Hose: in row 2 the khaki hose hung beside the mustard legs like a third leg. Patches: already implemented (the lava shader mixes the crust 88 % toward near-black within 8 m of each hit, `build.ts`, `COOL_SPOTS`) and mostly under steam; low gain. | Hose is cool grey canvas everywhere: side view `shared/look/toon.ts:975` (only Heimaey hose men use `prop: "hose"`), ground lengths `kafli01/fx.ts:132`, row 22's tubes `kafli01/world.ts:213`. | s_133, s_50, s_1892 |
| 4 | Night less magenta; shade Helgafell in row 3 | **DO** | Recurs over the whole 1973 night (shots 3, 5–9, 20). | Row 3's moon key now comes from the moon's side, upper left (`story.ts:90`, sunAz −150 → −70): Helgafell has a lit and a shaded flank. Night and eruption grades pull Cr a little negative (`shared/look/grade.ts:172-182`). Eruption fog, horizon and cloud mid are moved off violet (`shared/look/lights.ts:56`, `:99`, `:101`). The biggest magenta source turned out to be the **fire itself**: the fountain card tint (2.4, 1.7, 1.1) drove the red outer flame so far over 1 that the neutral tone map desaturated it to salmon-pink. The tint is now (1.3, 1.7, 1.1) (`cast.ts:37`): the outer stays red, the mid orange, and only the yellow core blooms. The first night's fissure glows are amber, not red-orange (`cast.ts:78`, `:84`, `:96`): red light added onto the blue sky was what turned the sky round the fire pink. Measured magenta (mean of max(0, min(R,B) − G)): see table below. | s_202, s_360, s_372, s_451, s_623, s_1618 |
| 5 | 5a: fov ~30 on the tear, continuous curtain, varied heights. 5b: pull back, fire reflection on the casement glass | **DO** | Shots 5–6 are the 1973-night key beat, at 10–14 s. | 5a: on the tear the lens pushes to fov 30 (`story.ts:159`). The first-night fissure (cone < 0.3, rows 5–6 only) has 44 fountains instead of 22, alternating low fillers with tall jets of very different heights, so the fire reads as one unbroken curtain (`cast.ts:76-84`). 5b: the lens pulls back 0.3 m and centres on the window (`story.ts:161`), so the head, jamb, sill and the swung-out casement are in frame. The reflection was already at the glass centre, but that is exactly where the mullion and transom cross, and the old framing had the casement out of shot. It is now four small fire reflections in the two lower panes, placed through the casement's own hinge transform (`window.ts:18-24`, `:88`). | s_372, s_360, s_393 |
| 6 | Row 6: mast off-centre, fewer "dazed" faces. Row 8: fewer, more translucent steam columns; houses in the lava path | **DO** (faces, row 8 steam) / **SKIP** (mast, houses) | Faces: spiral (`dazed`) and grimacing (`pained`) faces read comic; the Skotlisti asks for nervous. Steam: stacked puffs on the night shot. Mast: already off-centre (Task 7 LM9 moved it to the frame edge). Houses in the lava path: a new set-piece for a 2.3 s shot, and the stakes board's "enginn bær" already carries the loss; high cost, small gain. | Row 6's crowd cycle is nervous / shock / nervous / neutral / nervous (`cast.ts:145`). Row 8's waterline steam is fire-lit wisps, one every 4th wet-edge point, wider and see-through (`cast.ts:256`). | s_451, s_623 |
| 7 | Map: Heimaey's dot touches the coast; show the sea gap | **DO** | A science read (Heimaey is an island, ~7 km offshore) on a board. | The thick red belts are clipped to the land and the coast is re-inked over their ends (`boards.tsx:181`). Out over the sea, the eastern belt continues as a thin dashed red line to Heimaey (`boards.tsx:180`), so the Skotlisti's "belt runs out to Vestmannaeyjar, Heimaey at its end" holds and the island keeps its strip of open water. | s_905, s_942 |
| 8 | Plates: Iceland halves read as plants; pills ≥ 40 px from the edge | **DO** | 3 shots, 9 s of screen time. | The map now lies flat on the plates in perspective (scaled 0.5 about the grass line, with an ink drop-shadow for thickness; `boards.tsx:250`, `:260`), so it reads as the land surface. The plate names are short stacked pills: NORÐUR- / AMERÍKU- / FLEKINN and EVRASÍU- / FLEKINN. Each is clamped ≥ 40 px inside the frame and clear of the opening rift (`boards.tsx:286-287`). In k1t3, NORÐUR-AMERÍKU- was ~10 px from the edge in row 12 and cut by it in row 14. | s_1012, s_1107, s_1173 |
| 9 | Stakes board: clearer boat silhouette | **DO** | Cheap. | A fishing boat: upswept bow, white sheer stripe, wheelhouse with a roof and windows, mast with a pennant (`boards.tsx:65-72`). I first drew a crosstree, but on a tile that is crossed out a "†" reads as a grave cross, so it became a pennant. | s_664 (before the X), s_712 |
| 10 | Cooling board: clip the glow ellipse | **DO** | Cheap; the flat 32 % disc had a hard edge spilling over the ground line and the sky. | A soft radial halo that fades to nothing (`boards.tsx:412`, `:417`). Clipping the disc literally to the opaque pool would hide it. | s_1714 |
| 11 | Enlarge "≈ 2400 ÓLYMPÍULAUGAR" | **DO** | Unreadable on a phone (33 px). | New opt-in `subSize` on the shared `Slam` (default unchanged, `shared/overlays/Slam.tsx:5-13`); this sub is 56 px (`kafli01/Overlays.tsx:56`), in line with the other Kafli 1 slam subs (59–67 px). | s_1977 |
| 12 | Row 24: hot-front plumes 2007 → front0; jitter the wisps | **DO** | Science: in k1t3 the glowing front met the sea with no steam at all until it started cooling. | Row 24 draws waterline steam for the whole shot (`cast.ts:272-280`): broad, dense wisps while the front is hot (`1 − front` drives width, height and opacity), thinning to small faint wisps as it sets. Spacing (±0.017 of the half-width), set-back (0.5–4.5 m) and height are jittered, so they never stand in a row. | s_2015 (hot), s_2064 |
| 13 | s_1925 ash flake over a splash reads as an eye | **DO** | A shape reading wrong. | Ash flakes are torn grey scraps in three shapes (`fx.ts:47`, `cast.ts:108`), not round near-black dots. On a white splash a grey scrap reads as ash. | s_1925 |
| 14 | Row 31: less haze, break up the toy grid, harbour in frame; empty east of the idag aerial | **DO** (partial) / **SKIP** (east side) | Row 31 is the last image, but its look is at 7. A full re-layout of the town would change every town shot (rows 3, 5, 25, 29, 31). | Less haze (`clear` 1.6 → 2.6, `story.ts:119`); the lens is a touch further north so more harbour shows (`story.ts:215`). A lived-in jitter on the town plan: each block house is turned ±0.08 rad and set back 0–2.5 m, drawn from its own RNG stream so every house keeps its size and colours (`build.ts:299`, `:309`; guarded by a test). The grid still reads because looking east runs straight along the streets (see Concerns). | s_2635 |
| 15 | Armchair texture | **DO** | The armchair is large in 6 stofa shots, and those stills change anyway (Sóley). | A seamless wool-upholstery canvas texture: a fine twill plus light and dark flecks (`build.ts:134`), tiled every 0.25 m on the chair (`build.ts:571`). | s_2362, s_2561 |
| 16 | Code nits | **DO** | Trivial. | `world.ts:8` imports `{ V, kmat }` once. The empty `if (row === 24) {}` branch is gone: `cast.ts:254-259` reads row 8 / `row > 24` / `row < 24` (row 24 draws its own steam). | n/a |
| + | Found in the pass: a **face on the fire fountains** | **DO** | Two pale circles side by side on a fountain's crown, plus an arc under them, read as a smiling face (row 6's nearest fountain, in k1t3 as well). Fountains recur in every eruption shot. | Two sources, both fixed. (1) Spatter: `fountainShape(ph)` (`fx.ts:12`) lifts any blob over the crown above the crown's edge; `fxFountain` draws from it (`fx.ts:35`). (2) The main one, the lava bombs: they launched from 0.75 of the jet's height, on its body, and their HDR tint tone-maps to pale inked rings. They now leave from the crown's top and are drawn only above it or clear of the jet's sides (`cast.ts:38-44`). | s_451 (zoom checked at 440/451/470) |

### Magenta, measured (item 4)
Metric: mean of max(0, min(R,B) − G) × 255, and the share of pixels where min(R,B) − G > 15/255. k1t3 → k1t4:

| Still | Shot (light) | Mean | Pixels > 15 |
|---|---|---|---|
| s_202 | 3 (night) | 0.71 → 0.71 | 1.4 % → 1.2 % |
| s_360 | 5 (eruption, the tear) | 9.42 → 6.31 | 28.9 % → 21.4 % |
| s_393 | 6 (eruption, window) | 5.83 → 3.02 | 14.9 % → 8.5 % |
| s_451 | 7 (eruption, harbour) | 5.89 → 4.47 | 19.6 % → 15.9 % |
| s_540 | 8 (eruption, hold) | 12.13 → 10.37 | 38.1 % → 30.8 % |
| s_623 | 9 (night, lava to the harbour) | 5.06 → 4.05 | 13.3 % → 9.7 % |
| s_1618 | 20 (night, the front) | 3.96 → 3.37 | 13.3 % → 10.9 % |

The hold (s_540) stays the most violet on purpose: Task 7's LM11 asked for "a cool purple fill" there. Before the
amber first-night glows, the fov-30 tear had briefly made s_360 *more* magenta (31.0 %); that is why the glows
changed.

## 3. Key frames (brief Step 5) and stills

Stills in `out/k1t4/` (scale 0.5, `s_<frame>.jpg`), 40 in all. `still_check` exits 0 on all 40 (luma 0.198–0.590).
- `out/k1t4/sheet.jpg`: all 32 mid-shot stills (6 per row, as k1t3's sheet).
- `out/k1t4/keyframes.jpg`: the key frames below, 5 + 5.

The brief names 8 key frames, counting "each board" as one. I rendered every board, so the set is 10:

| Key frame | Still | Why this frame |
|---|---|---|
| The hook | s_0 | The film's first frame (item 2: "the hook's first frame is the strongest it can be") |
| The 1973 night | s_372 | The tear, just after BÚMM: the fire curtain at fov 30 over the street |
| The harbour | s_451 | Crowded boats fleeing, the fire behind (row 6) |
| Board: stakes | s_712 | Harbour and fish crossed out, the town still up |
| Board: map | s_942 | The belts drawn; Heimaey offshore at the eastern belt's end |
| Board: plates | s_1107 | 2 cm Á ÁRI: Iceland flat on the plates, the ruler, the pills |
| Board: lava lamp | s_1376 | The kvika / lamp mapping (unchanged, PSNR inf) |
| Board: cooling | s_1714 | The prediction pause: the drop over the 1000 °C pool |
| The hoses | s_1977 | Row 23: dozens of jets, the steam wall, the 6-million slam with its readable sub |
| The callback | s_2561 | Row 30, "Við unnum stríðið": Sóley hugs Amma |

Evidence frames (not mid-shot): s_664 (the boat icon before its X), s_1925 (no "eye" on the splash), s_2015 (row 24's
hot front steaming), s_2172 (the 25→26 crossfade), s_2672 (the last frame, on "lið").

## 4. Unchanged shots: PSNR against k1t3

`tools/img_diff.py out/k1t3/s_F.jpg out/k1t4/s_F.jpg` for every mid still:

| Shot | Still | PSNR (dB) | Shot | Still | PSNR (dB) | Shot | Still | PSNR (dB) | Shot | Still | PSNR (dB) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | s_50 | 16.61 | 9 | s_623 | 21.92 | 17 | s_1376 | **inf** | 25 | s_2064 | 21.41 |
| 2 | s_133 | 41.84 | 10 | s_712 | 36.26 | 18 | s_1469 | 45.77 | 26 | s_2147 | 36.23 |
| 3 | s_202 | 21.82 | 11 | s_815 | 22.28 | 19 | s_1532 | 40.73 | 27 | s_2197 | **inf** |
| 4 | s_279 | 51.86 | 12 | s_905 | **inf** | 20 | s_1618 | 41.09 | 28 | s_2267 | **inf** |
| 5 | s_360 | 18.09 | 13 | s_1012 | 16.91 | 21 | s_1714 | 33.92 | 29 | s_2362 | 30.97 |
| 6 | s_393 | 14.64 | 14 | s_1107 | 16.78 | 22 | s_1797 | **inf** | 30 | s_2470 | 32.68 |
| 7 | s_451 | 22.13 | 15 | s_1173 | 16.75 | 23 | s_1892 | 30.36 | 31 | s_2561 | 24.73 |
| 8 | s_540 | 40.81 | 16 | s_1263 | **inf** | 24 | s_1977 | 23.85 | 32 | s_2635 | 15.41 |

- **The 6 untouched shots are pixel-identical** (PSNR inf; the files are byte-identical too):
  - 12: map, before the belts draw;
  - 16 and 17: the lava lamp;
  - 22: STORKNAR;
  - 27: the homecoming;
  - 28: the new-land aerial.
- The other 26 changed, each for a reason in the table above:
  - shot 4 (51.9 dB): only the textured armchair at the frame edges;
  - 18 and 19: the armchair;
  - 26 and 30: the town jitter;
  - 8: the eruption grade;
  - 20: the night grade and the ash flakes.

## 5. Geysir regression (Ruling 13)
GeysirShort 100, 800 and 1500 were rendered from the final code to `out/after9/`. All three are **PSNR inf** against
`out/baseline/`. They were also inf on the first render, before the final Kafli-only fixes.

## 6. Tests

Full suite, run once on the final code:
- `npx vitest run`: 4 files, **37 passed** (34 before, plus 3 new guards).
- `npx tsc --noEmit`: exit 0.
- `python3 -m pytest tests -q`: **65 passed**.
- `bash tests/test_render_chunks.sh`: **PASS** (all five phases, as in section 1).

New guards in `tests/kafli01.world.test.ts` ("kafli01 Task 9 look guards"). Each was written before its export
existed (RED: `fountainShape is not a function`, `wispLayers is not a function`) and mutation-checked:
1. **Fountain spatter** never has its centre inside the jet's outline (12 phases).
   - Mutant: the old placement, `y = 30 + 160r`. The test **fails**.
2. **Wisp strands**: every point stays two blur radii inside the 128 × 320 card (seeds 0–15).
   - Mutant: the side clamp removed. The test **fails** at seed 8.
   - The film itself only draws seeds 0–3; those happen to stay inside even unclamped, which is why the test covers 16.
3. **Town jitter**: no two block houses' rotated footprints (as AABBs) overlap, and none pokes more than 0.5 m into a street.
   - Mutant: the setback pushed toward the street. The test **fails** (`house 1 in street z=0`).
   - A ±0.4 rad yaw mutant passes: that much turn is still physically safe, given the ≥ 2 m setbacks and ≥ 3 m gaps.
   - The quay sheds (z = −20) are excluded. Already in the committed layout, they sit across the ends of the
     north–south streets (which run to z = −39); that is unrelated to this pass.

Timeline: `npx tsx tools/export_shots.ts` writes `shots.json` byte-identical to the base commit's (32 shots, 2674
frames, flashes 130 and 347, crossfades 314–324, 2168–2176 and 2218–2228).

## 7. Files changed

Commits on `claude/amazing-gauss-pxcxzh`, pushed:
- `d0de0a8` Kafli 1: render_chunks.sh með endurræsingu
- `cd830da` Kafli 1: lokayfirferð útlits

| File | Change |
|---|---|
| `tools/render_chunks.sh` (new) | The chunked, resumable renderer |
| `tests/test_render_chunks.sh` (new) | Its five-phase test |
| `src/kaflar/kafli01/cast.ts` | Fountain tint and bombs; first-night curtain and amber glows; ash flakes; row 6 faces; `steamCol` wisp and tint options; row 1, 8 and 24 steam; the hraun branch nit |
| `src/kaflar/kafli01/fx.ts` | `fountainShape`, `fxFountain` drawing from it, `fxAshFlake`, grey `fxHose`, `wispLayers`, `fxSteamWisp` |
| `src/kaflar/kafli01/boards.tsx` | Boat icon; map belts clipped to the land; plates map in perspective and stacked pills; pool halo |
| `src/kaflar/kafli01/story.ts` | Row 3 moon key; row 5 tear fov 30; row 5b framing; row 31 haze and framing |
| `src/kaflar/kafli01/window.ts` | `CAS_ROT`, `onPane`; the fire reflected in the lower panes |
| `src/kaflar/kafli01/build.ts` | Town jitter (own RNG stream); `woolTex`; armchair |
| `src/kaflar/kafli01/world.ts` | Grey hose tubes; single `shared/kit/batch` import |
| `src/kaflar/kafli01/stofa.ts` | Row 10 Sóley `curious` |
| `src/kaflar/kafli01/Overlays.tsx` | 6-million slam `subSize={56}` |
| `src/shared/look/toon.ts` | Opt-in `Outfit.fringe`; additive Expr `curious`; grey hose for `prop: "hose"` (only Heimaey uses it) |
| `src/shared/cast/recurring.ts` | `SOLEY.fringe = true` |
| `src/shared/look/grade.ts` | Night and eruption Cr tints (Heimaey-only presets) |
| `src/shared/look/lights.ts` | Eruption fog, sky and cloud mid (Heimaey-only preset) |
| `src/shared/overlays/Slam.tsx` | Opt-in `subSize` (default unchanged) |
| `src/dev/CastSheet.tsx` | Sóley's middle cell shows `curious` (dev sheet only) |
| `tests/kafli01.world.test.ts` | The 3 guards |

No file outside `natturufraedi/` changed. `geysir-short/` and `out/` were not touched (out/ is git-ignored), and
no file is over 50 MB.

## 8. Concerns

1. **Row 31 is only a partial fix.**
   - Done: less haze, and a touch more harbour in frame.
   - The houses now sit a little turned and set back, but the grid still reads, because the Skotlisti framing
     (Eldfell over the town and harbour, looking east) runs straight along the east–west streets.
   - I tried a diagonal view from the south-west: it cut Eldfell at the frame edge and filled the middle with the
     moss lava field, so I reverted it.
   - A real fix needs either a different street plan for today or a deliberate reframe; that is the reviewer's call.
2. **The town jitter is world-wide.**
   - It is subtle, but it changes every town shot: rows 3, 5, 25 and 29 as well as 31.
   - Rows 3 and 5 (the 1973 night) look more lived-in to me; the reviewer should confirm.
3. **The night shift is moderate, by design.**
   - Magenta is down 15–43 % on the night and eruption stills; the biggest wins came from the fire itself (the
     fountain tint, and amber glows on the first night), not from the grade.
   - The hold (row 7) keeps the purple fill LM11 asked for.
   - Row 3's Helgafell has a lit and a shaded flank now; there is no separate "darker base" beyond what the shading
     gives.
4. **Wider than the deferred list.** The fountain, bomb, ash and grade changes touch most lava and night shots, so 26
   of the 32 mid stills differ from k1t3. Every one was looked at (sheets in section 3).
5. **Lava bombs are checked by eye only.** The bomb rule (`cast.ts:38-44`) has no unit test, because the bombs are
   staged in 3D in `cast.ts`. The spatter rule has one (`fountainShape`).
6. **Two items were skipped for cost:**
   - houses in the lava path (row 8);
   - the empty east side of the idag aerial (row 27).
7. **Row 10's expression differs from the Skotlisti.** The Skotlisti names `whistle` for Sóley; she now uses the new
   `curious` face, which matches its word "forvitin" better than closed dash eyes did.
8. **For 9b:** `render_chunks.sh` reads `REMOTION_BROWSER`, `REMOTION_TMP` and (optionally) `REMOTION_GL` from the
   environment. Run it as `REMOTION_BROWSER=… REMOTION_TMP=/tmp/remotion-tmp tools/render_chunks.sh Kafli01 out/kafli01`.

## Fix round 1 (review of 9a, Ruling 31)

Commit `4682c1d` "Kafli 1: lokayfirferð útlits — lagfæringar (umferð 1)", pushed. Timeline unchanged: `shots.json`
is byte-identical to the base commit's (32 shots, `TOTAL` 2674, same boundaries, cues, flashes and crossfades).

### LOOK MUST-FIX: row 6 crowd (shot 7)
- `cast.ts:146`: the cycle is now nervous / shock / nervous / shock / nervous. There are no half-lidded `neutral`
  faces among the fleeing, matching the Skotlisti's "órólegt".
- Other crowds checked:
  - `neutral` appears nowhere else in a crowd. The only other use is Kári in row 10's stofa (one listener, approved
    in Task 7).
  - The night street folk are shock / nervous.
  - The seasick hold is nervous / pained / dazed, which fits seasickness and was not flagged.
- Still: k1t5/s_451. The woman in red and the man on the right are now shocked ("O" mouths).

### M1: `render_chunks.sh` fails loudly
- `tools/render_chunks.sh:42-50`: the compositions call's stderr goes to a temp file.
- On failure, the script prints the file's last 20 lines and
  `remotion compositions failed: cannot read the frame count of '<comp>'`, then exits 1.
- On success, the noisy memory warnings stay out of the log.

### M4: the real post-kill state is tested
- **New phase 5** (`tests/test_render_chunks.sh:57`): write garbage to `chunk-30.part.mp4`, delete `chunk-30.mp4`,
  then re-run. Expected: `skip chunk-0`, `render chunk-30`, chunk-30 at 30 frames, `picture.mp4` at 60 frames, and
  no `.part` file left.
- **New phase 7** (`:74`): with `REMOTION_BROWSER=/nonexistent/chrome`, expect a non-zero exit, the
  `remotion compositions failed` message, and no `render chunk`.
- **RED:**
  - The pre-fix script passes phases 1–6 and fails phase 7: `FAIL: expected 'remotion compositions failed' in the
    output` (it exited silently).
  - The render-in-place mutant (`part="$file"`, no rename) fails phase 5: `FAIL: the stale .part file was left
    behind`. That same mutant passed every phase of the round-0 test, as the review said.
- **GREEN:** all 7 phases pass and the run ends with `PASS test_render_chunks`.

### M6: lava-bomb rule extracted and tested
- `lavaBomb(u, a, H)` (`fx.ts:38`) is the pure rule, and `cast.ts:38-44` stages from it.
- The test (`tests/kafli01.world.test.ts:100`) maps each shown bomb through the fountain card's real size and
  placement onto `fountainShape(ph)`'s outline:
  - 5 heights (6–150 m), 3 flicker phases, u in steps of 0.01, a in steps of 0.05;
  - it asserts the bomb's centre is never inside the outline, and that > 1000 bombs are still shown.
- **RED:**
  - `lavaBomb is not a function`.
  - Then, with the round-0 rule extracted unchanged, it **failed**: `H 20 ph 0.67 u 0.70 a -1.00`.
  - Cause: the jet's half-width reaches 145/300 of the card (0.145H + 2.9 m), past the old side clearance of
    0.12H + 2.5. A real gap, caught by the test.
- **GREEN:** the side clearance is now 0.15H + 3 (`fx.ts:41`). About 48–61 % of bomb flights are still drawn.
- **Mutation:** the original Task 7 bombs (launched at 0.75H, always drawn) fail at `H 6 ph 0.00 u 0.00 a -1.00`.

### M7: row 5b ash
`window.ts:97` draws the drifting ash with `fxAshFlake` (key `ashflake${k % 3}`), like everywhere else. Still: k1t5/s_393.

### Look nice-to-haves
| | Change | Still |
|---|---|---|
| a. Row 3 | The moon key is at sunAz −100 (`story.ts:90`): the yellow houses read yellow and the white ones white again, and Helgafell keeps a lit left flank and a shaded right one. Helgafell's foot blends 45 % toward a deep green, fading out by 45 m up (`build.ts:389`), so the hill sits in the land. It is visible only in s_202; every other mid still is byte-identical. | s_202 |
| b. Lava bombs | The tint is now T3(1.0, 1.1, 0.8) (`cast.ts:43`), at most ~1, so the tone map leaves them saturated orange with a yellow core. The reviewer's suggested (2.0, 1.0, 0.35) still rendered as pale-pink rings: its red channel is ~2, and the neutral tone map desaturates that. Each bomb is 0.7–1.3× its size, so two in flight never look like a matched pair. Zoomed on s_451 and s_372: orange embers of varied size, none on a jet, no pale pairs. | s_451, s_372 |
| c. Row 22 hose | The tube colour is `#6f7a80` (`world.ts:213`): dark cool grey under the golden key, clearly apart from the mustard trousers. | s_1892, s_1925 |
| d. Row 24 hot wisps | The width factor is `1 + 1.1u` (was `1 + 2.4u`; `cast.ts:279`): narrower, varied steam strands rising off the hot front, no longer even bands like light shafts. | s_2015, s_2064 |

### Stills (`out/k1t5/`, scale 0.5), proof of what changed
- All 40 stills were rendered from the final code. `still_check` exits 0 (luma 0.198–0.590).
- `out/k1t5/sheet.jpg` is the 32-shot sheet.
- Changed against k1t4 (PSNR):

  | Still | PSNR (dB) |
  |---|---|
  | s_202 (shot 3) | 24.94 |
  | s_360 (shot 5) | 43.56 |
  | s_393 (shot 6) | 42.26 |
  | s_451 (shot 7) | 32.86 |
  | s_623 (shot 9, crater bombs) | 54.76 |
  | s_1892 (shot 23) | 32.74 |
  | s_2064 (shot 25) | 32.07 |
  | extra s_372 | 39.55 |
  | extra s_1925 | 32.32 |
  | extra s_2015 | 29.56 |

- **Byte-identical to k1t4** (`cmp`): the other 25 mid stills, which are shots 1, 2, 4, 8, 10–22, 24 and 26–32, plus
  the extras s_0, s_664, s_942, s_2172 and s_2672.
- I looked at every changed still; the zooms are in section b above.

### Checks
- Full suite, run once on the final code:
  - `npx vitest run`: **38 passed** (+1, the bomb guard).
  - `npx tsc --noEmit`: exit 0.
  - `python3 -m pytest tests -q`: **65 passed**.
  - `bash tests/test_render_chunks.sh`: **PASS** (7 phases).
- Geysir 100, 800 and 1500 rendered from the final code (`out/after9/r1_g_*`): **PSNR inf** against `out/baseline/`.

### Concerns
- The bomb tint differs from the reviewer's example, for the reason in b. The tint I used is the one that actually
  stays orange on screen.
- Row 3's lit/shade split on Helgafell is still gentle, kept that way so the house fronts keep their colours (the
  review's main point). The darker foot is in.

## 9b: final render

Commit `a4fc25e` "Kafli 1: lokaútgáfa (kafli-01.mp4)", pushed to `claude/amazing-gauss-pxcxzh`. The file was not sent to
the user (the controller delivers it at gate d). No subagents.

**Result:** `natturufraedi/final/kafli-01.mp4`, 42,957,868 bytes (43.0 MB).

QA found three render defects and I fixed all three. The look is still the reviewed state of `4682c1d`:
- no look parameter changed;
- the only picture change is that row 8's steam no longer jumps (fix 3).

### Preflight
- The working tree was clean at `4682c1d`.
- `npx tsx tools/export_shots.ts` regenerated `out/kafli01/shots.json`. It is byte-identical to the reviewed file
  (32 shots, 2674 frames, flashes 130 and 347, crossfades 314–324, 2168–2176 and 2218–2228). Re-checked at the end:
  identical.
- `public/audio/kafli01-mix.wav` sha256 is `86e6763bc2302f3c033ab6aaaf727722e5b24261c70083b9ee4f46bf80a84347`.
  pytest regenerates it, deterministically: the sha256 was the same before the mux and after the final test run.
- 4 CPUs, 52 GB free.

### Render runs (all UTC; every one used the same command from the brief)
| Run | Time | What happened |
|---|---|---|
| 1 | 06:25:37–06:41:48 | chunk-0 rendered (300 frames, 14.4 min). chunk-300 failed: `Timeout (30000ms) exceeded rendering the component at frame 315`. Frame 315 is inside the 314–324 crossfade, and on CPU it must also build the second world. My own concurrent test encodes made that worse (see Concerns). **Fix 1.** |
| 2 (resume) | 06:42:23–07:55:30 | `skip chunk-0 (300 frames ok)`, then the other 8 chunks were rendered and concatenated: `picture.mp4: 2674 frames = Kafli01 TOTAL`. QA then found the tiled frames. **Fix 2.** |
| 3 (resume) | 08:26:28–09:49:29 | With fix 2, the 8 chunks containing tiled frames were rendered again, and `skip chunk-900 (300 frames ok)` (boards only, clean). `picture.mp4` had 0 tiled frames. QA then found row 8's jumps. **Fix 3.** |
| 4 (resume) | 10:00:37–10:24:36 | I deleted only `chunk-300.mp4` and `chunk-600.mp4` (row 8 is frames 589–656); the script rendered those two and skipped the 7 others. |

Rendering took about 3 h 25 min of wall time in all (16 + 73 + 83 + 24 min); one clean pass is about 1 h 25 min.
There was no container restart. The resumes were deliberate re-runs of the same command, and each skipped every
valid chunk.

### Chunks (final; `ffprobe -count_frames`; `tools/tile_check.py`: 0 tiled in every chunk)
| Chunk | Frames | Bytes (CRF 16) |
|---|---|---|
| chunk-0 | 300 | 14,333,390 |
| chunk-300 | 300 | 18,514,503 (run 4) |
| chunk-600 | 300 | 10,241,164 (run 4) |
| chunk-900 | 300 | 2,398,473 (boards only, from run 2) |
| chunk-1200 | 300 | 4,800,833 |
| chunk-1500 | 300 | 9,204,676 |
| chunk-1800 | 300 | 22,371,443 |
| chunk-2100 | 300 | 16,214,332 |
| chunk-2400 | 274 | 25,443,896 |

`picture.mp4`: 2674 frames = `TOTAL`, 0 tiled.

### Mux
```
ffmpeg -i out/kafli01/picture.mp4 -i public/audio/kafli01-mix.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart final/kafli-01.mp4
```
- **CRF:** CRF 20, as given, came to 57.8 MB, over the 50 MB limit. **CRF 22 gives 43.0 MB.**
- **Is CRF 22 clean?** Measured on the earlier picture against its CRF-16 source:
  - SSIM 0.9916 at CRF 22, against 0.9932 at CRF 20;
  - the weakest frames (row 24's hot steam, the hook steam, the final town aerial) compared at full res show no
    visible blocking or banding.
- **Final file:**
  - Video: h264 **High**, **yuv420p**, 1080×1920, 30/1 fps, 2674 frames, **89.133333 s**, about 3.66 Mb/s.
  - Audio: AAC-LC, 48 kHz stereo, about 190 kb/s, **89.133 s**.
  - Both streams start at 0.000. `moov` comes before `mdat` (faststart), for iPhone playback.

### QA (`python3 scripts/short_qa.py final/kafli-01.mp4 out/kafli01/qa out/kafli01/shots.json`), full output
```
SPECS 1080x1920 30/1 fps, 2674 frames, 89.133 s; audio: aac 48000 Hz 2ch
LOUDNESS I:         -14.2 LUFS | LRA:         4.2 LU | Peak:       -1.4 dBFS
SILENCES silence_start: 57.577; silence_end: 58.5447 | silence_duration: 0.967729
FRAMES 2674; black []; unplanned white []; frozen spans >=12f [(676, 688), (710, 729), (881, 895), (968, 992), (1014, 1038), (1817, 1837)]
POPS (unplanned frame-diff spikes > 3x local median): [188, 189, 270, 278, 334, 557, 689, 690, 691, 699, 700, 730, 731, 865, 876, 877, 878, 879, 896, 897, 898, 903, 918, 919, 947, 948, 958, 959, 960, 961, 993, 994, 995, 996, 1009, 1010, 1011, 1039, 1040, 1051]
MOTION mean diff 3.59; frames with diff<0.3 (held): 380 (14%)

PER SHOT  (luma mean / std / p2 / p98 / saturation mean, medians over the shot)
  shot  1 f0-100: 0.204 / 0.191 / 0.058 / 0.827 / 0.733
  shot  2 f101-164: 0.287 / 0.256 / 0.046 / 0.892 / 0.720
  shot  3 f165-239: 0.251 / 0.188 / 0.087 / 0.992 / 0.669
  shot  4 f240-318: 0.590 / 0.285 / 0.023 / 0.921 / 0.383
  shot  5 f319-374: 0.277 / 0.162 / 0.099 / 0.938 / 0.633
  shot  6 f375-410: 0.525 / 0.163 / 0.182 / 0.825 / 0.683
  shot  7 f411-491: 0.439 / 0.194 / 0.084 / 0.893 / 0.516
  shot  8 f492-588: 0.216 / 0.184 / 0.017 / 0.749 / 0.682
  shot  9 f589-656: 0.228 / 0.194 / 0.042 / 0.773 / 0.665
  shot 10 f657-766: 0.264 / 0.253 / 0.075 / 0.933 / 0.570
  shot 11 f767-863: 0.552 / 0.285 / 0.023 / 0.898 / 0.554
  shot 12 f864-945: 0.224 / 0.225 / 0.075 / 0.742 / 0.650
  shot 13 f946-1078: 0.219 / 0.192 / 0.075 / 0.817 / 0.622
  shot 14 f1079-1135: 0.241 / 0.223 / 0.075 / 0.820 / 0.629
  shot 15 f1136-1210: 0.260 / 0.244 / 0.075 / 0.982 / 0.607
  shot 16 f1211-1314: 0.267 / 0.182 / 0.075 / 0.813 / 0.554
  shot 17 f1315-1436: 0.235 / 0.221 / 0.075 / 0.949 / 0.577
  shot 18 f1437-1501: 0.564 / 0.246 / 0.033 / 0.938 / 0.588
  shot 19 f1502-1562: 0.529 / 0.275 / 0.028 / 0.902 / 0.572
  shot 20 f1563-1672: 0.240 / 0.171 / 0.022 / 0.742 / 0.734
  shot 21 f1673-1755: 0.236 / 0.193 / 0.075 / 0.847 / 0.611
  shot 22 f1756-1837: 0.229 / 0.168 / 0.075 / 0.830 / 0.570
  shot 23 f1838-1946: 0.317 / 0.230 / 0.075 / 0.939 / 0.756
  shot 24 f1947-2006: 0.417 / 0.279 / 0.122 / 0.956 / 0.584
  shot 25 f2007-2121: 0.321 / 0.176 / 0.119 / 0.820 / 0.787
  shot 26 f2122-2171: 0.367 / 0.133 / 0.133 / 0.815 / 0.613
  shot 27 f2172-2222: 0.579 / 0.181 / 0.170 / 0.940 / 0.569
  shot 28 f2223-2310: 0.407 / 0.170 / 0.114 / 0.817 / 0.721
  shot 29 f2311-2412: 0.594 / 0.224 / 0.116 / 0.903 / 0.553
  shot 30 f2413-2526: 0.437 / 0.223 / 0.091 / 0.951 / 0.291
  shot 31 f2527-2595: 0.561 / 0.282 / 0.024 / 0.914 / 0.503
  shot 32 f2596-2673: 0.506 / 0.218 / 0.158 / 0.904 / 0.549
```
- **Loudness** (ebur128 on the final mp4's audio): **I −14.2 LUFS, LRA 4.2 LU, true peak −1.4 dBTP**, within −14 ± 1
  and ≤ −1.0. The AAC encode did not raise the peak; the mix design is untouched.
- **Black / white:** none, and no unplanned white.
- **Silence:** the one silence (57.58–58.54 s) is the planned prediction pause.
- **Frozen spans:** all six are on the flat boards, holding between reveals: 676–688 and 710–729 (stakes),
  881–895 (map), 968–992 and 1014–1038 (plates), 1817–1837 (rock).
- **Pops:** 126 in all; the script prints only the first 40. I matched every one to a planned event within 6 frames
  (caption-chunk pop-ins and exits, cue animations, story beats, cuts). **None is unexplained.**

### Final sheet vs `out/k1t5/sheet.jpg`
- `out/kafli01/final-sheet.jpg` holds the 32 mid frames extracted from the final mp4. The full-res frames are in
  `out/kafli01/final-frames/`.
- Shot for shot, composition, faces, colour and captions match k1t5.
- PSNR against the scale-0.5 stills (final downscaled to 540×960):
  - most shots 30–40 dB;
  - shot 9 at 23.8 dB, which is expected: row 8's wisp points changed (fix 3);
  - the plates boards at 27 dB: thin ink lines rendered at two resolutions;
  - shots 4 and 29 at 21–23 dB. Side by side, the difference is the lens blur: `cInf` is in pixels, so it reads
    softer at full res. It is not a defect.

### Motion checks (from the final mp4)
- **The fov 46→30 crash zoom on the tear** (frames 343–375, every 2nd frame): the white flash at 347, the fade, then
  an even push to 373 as the fire curtain rises and the houses grow, then a clean cut to the window at 375. No step
  or jump.
- **Steam wisp sway:** the hook (0–100) has no pop; the wisps hold their shapes with only a slow opacity breathe.
  - Row 8's wisps did jump (fix 3); now they hold through 594–598 and 651–656, with an even frame-to-frame
    difference of 1.8–2.0.
  - Row 24's wisps hold their places through the shot.
- **Armchair twill on the stofa push-ins** (crops of 2360–2365 and 2575–2580 at full res): a faint, steady texture,
  no moiré and no shimmer between frames. In row 28 it sits under the lens blur.
- **The crossfades and flashes:**
  - 314–324 (photo to night street), 2168–2176 (aerial to homecoming) and 2218–2228 (homecoming to today's aerial)
    blend evenly.
  - Flash 130 is one white frame fading out over 131–134; flash 347 likewise.
  - No tiled or broken frame in any of them.

### Fixes (each found by QA, each now tested)
1. **Per-frame timeout.** `render_chunks.sh` passes `--timeout=240000`. On CPU, a full-res frame that builds a second
   world mid-crossfade exceeded Remotion's 30 s default; the stills bridge already used 180 s.
2. **Tiled frames, a Chrome capture fault.**
   - **Found:** extracting a full-res frame for the CRF check showed frame 58 as a mosaic of one repeated region.
   - **Measured:** `tools/tile_check.py` (new) found **235 tiled frames** in the run-2 picture. That is about 1 in 11
     of every 3D shot, all 23 of them; the flat boards had none. The tile is always 780 × 380 px, and even the HTML
     overlay is tiled, so it is the page capture, not WebGL.
   - **Bisected** on frames 240–299 (7 tiled in run 2):

     | Setting | Tiled / 60 | Time |
     |---|---|---|
     | `--enable-multiprocess-on-linux` | 12 | 260 s |
     | `--chrome-mode=chrome-for-testing` (headless=new) | 4 | 284 s |
     | **`--concurrency=1`** | **0** | **254 s** (two tabs: 260 s) |

     The second tab buys no speed here, because swangle already uses every core.
   - **Fix:** `render_chunks.sh` renders with `--concurrency=1`. A chunk counts as done only when it has the right
     frame count **and** `tile_check.py` finds no tiled frame, so an existing tiled chunk is rendered again. A freshly
     rendered chunk that comes out tiled is deleted and the script stops with a message.
   - **`tile_check.py`:**
     - A frame counts as tiled when it repeats itself both down (shift 60–140 px) and across (150–240 px) at
       270 × 480.
     - Near-uniform frames (grey std < 3: white flashes, empty board pop-ins) are skipped.
     - The threshold of 4.0 sits between tiled frames (≤ 1.87; busy tiles score highest) and real frames (≥ 6.6).
       A first threshold of 1.5 missed frames 115 and 294; I checked them by eye.
   - **Tests:**
     - `tests/test_tile_check.py` uses synthetic frames: busy, tiled, flat, low-contrast, low-contrast tiled, and
       one varying only across.
     - New phase 6 in `tests/test_render_chunks.sh`: chunk-0 is replaced with a 780×380 mosaic of itself and must be
       rendered again. RED on the old script (`skip chunk-0 (30 frames ok)`, then
       `FAIL: expected 'render chunk-0'`); GREEN after.
3. **Row 8's steam jumped at 596 and 653.**
   - **Cause:** as the front advances, `hraun()` re-filtered the waterline points every frame, so the `i % 4` and
     `i % 3` picks and the per-wisp seeds re-indexed. Every wisp, glow and reflection then jumped together. This dates
     from Task 7 (puffs then) and is invisible in stills.
   - **Fix:** `seaEdge(D, D0)` in `build.ts` gives each point one index for the whole shot. A point in the sea at
     the shot's first frame keeps its number from that frame's list; a point that reaches the water later gets
     1000 + its place on the edge.
   - **Other shots unchanged:** only row 8 has a moving wet set (5 sets across the shot; rows 19, 24 and 25 have 1).
     Their stills (s_1618, s_2015, s_2064, s_2147) are byte-identical, and so are stills rendered with the logic
     inline in `cast.ts` and after moving it into `seaEdge`.
   - **Test** (`tests/kafli01.world.test.ts`, "Task 9b render guards"): every hraun shot's points keep their index
     frame to frame, and shots with a constant front number 0, 1, 2, … as before. The old per-frame numbering, as a
     mutant, fails at `shot 9 f596`.
   - Only chunks 300 and 600 were rendered again.

### Checks after the fixes
- Full suite, run once on the final code:
  - `npx vitest run`: **39 passed**;
  - `npx tsc --noEmit`: exit 0;
  - `python3 -m pytest tests -q`: **66 passed**;
  - `bash tests/test_render_chunks.sh`: **PASS** (8 phases).
- Geysir 100, 800 and 1500 from the final code: **PSNR inf**.
- `shots.json` is byte-identical.

### Concerns
- **CRF 22, not 20.** CRF 20 was 57.8 MB, over the limit. CRF 22 is 43.0 MB, with SSIM 0.9916 against the CRF-16 source
  and nothing visibly wrong on the hardest frames. CRF 21 might also have fit, at about 50 MB, but with no margin.
- **Run 1's timeout was partly my doing.** I ran two ffmpeg test encodes while run 1 was rendering. The longer
  per-frame timeout is right for this CPU-only container either way, and I ran nothing heavy beside the render after
  that.
- **Fix 3 is a small picture change after review.** Row 8's wisps sit on stable points, so its mid still differs
  slightly from k1t5 (s_623: three wisps instead of four, same look).
- **Not reviewed in motion:** the reviewer has seen stills only. The motion checks above are mine.
- **For chapters 2–10:** CPU renders must use one tab. `render_chunks.sh` now enforces that, and its tile check
  guards against the fault coming back.

## 9b: fix round 1

Commit `de7bcf3` "Kafli 1: render-verkfæri — lagfæringar eftir yfirferð (9b)", pushed to `claude/amazing-gauss-pxcxzh`.
- No pixel change and no re-render.
- `final/kafli-01.mp4` is untouched: its sha256 begins `ce40993223dd4e18`, the same as the committed file.
- The mix sha256 still begins `86e6763bc2302f3c`.
- `src/` is unchanged, so the timeline and `shots.json` are untouched. No TS changed, so vitest and tsc were not
  needed.

### I1: exit codes no longer conflated
- **`tools/tile_check.py`:**
  - Exit **0** means no tiled frame, **1** means tiled frames were found (and nothing else), and **2** means the check
    itself failed.
  - `main` runs inside a catch-all: any exception exits 2 with `tile_check: error: …` on stderr. For an ffmpeg failure
    the message includes ffmpeg's own error.
  - A failed `import numpy` exits 2 when run as a script.
  - A file that decodes to zero frames counts as an error.
- **`tools/render_chunks.sh`:** one `tiles` function wraps the checker.
  - **Exit 0:** clean.
  - **Exit 1:** tiled. The tiled list goes to stderr; a tiled finished chunk is rendered again; a freshly tiled `.part`
    is deleted and the run fails with the tiled message.
  - **Any other exit:** the run stops with `tile_check failed (exit N) on <file>` and the checker's own code. The file
    stays where it is and is never treated as tiled.
  - `TILE_CHECK` names the checker (default `python3 tools/tile_check.py`); it is the seam the tests use.

### Tests (RED, then GREEN; every guard mutation-checked)
- **`tests/test_tile_check.py`** (2 new tests):
  - **Exit 1 means only tiled:** a clean 2-frame video exits 0, and a tiled frame exits 1 with `tiled 0`.
  - **Any error exits 2 with `tile_check: error`:** an undecodable file, a non-numeric first_frame, and a missing numpy
    (a `numpy.py` that raises ImportError, put first on `PYTHONPATH`).
  - **RED** on the 9b code: `assert (1 == 2)`; the undecodable file exited 1, the "tiled" code.
  - **Mutant** with the numpy import guard removed: `assert (1 == 2)`.
- **`tests/test_render_chunks.sh`**, 11 phases:
  - **Phase 7 (M2):** a fake checker calls every freshly rendered `.part` tiled. Expected: `render chunk-30`, then
    `came out with tiled frames`; no `.part` left; no `chunk-30.mp4` promoted; non-zero exit.
  - **Phase 8 (I1, after a render):** a fake checker crashes (exit 3) on the fresh `.part`. Expected:
    `tile_check failed (exit 3)`, no tiled message, the `.part` **kept**, no chunk promoted, non-zero exit.
  - **Phase 9 (I1, skip path):** a fake checker always crashes. Expected: `tile_check failed (exit 3)` on chunk-0 and
    no `render chunk` (the crash does not force a re-render); chunk-0's md5 is unchanged. Then a run with the real
    checker renders chunk-30 again and clears the stale `.part`.
  - **RED** on the 9b script: phase 7, `FAIL: render_chunks.sh exited 0`.
  - **Mutant (a)**, post-render tile check removed: **phase 7 fails**, `render_chunks.sh exited 0`.
  - **Mutant (b)**, any non-zero exit counted as tiled (the old behaviour): **phase 8 fails**,
    `expected 'tile_check failed (exit 3)'`.
  - GREEN: all 11 phases pass and the run ends with `PASS test_render_chunks`.
- **`tests/test_mux_final.py`** (M4, 2 tests, on 1 s of synthetic 1080×1920 `yuvj420p` picture and a 48 kHz stereo
  sine):
  - **The output** is h264 High, yuv420p, 30 frames, AAC 48 kHz stereo, with `moov` before `mdat`, and no `.part` is
    left.
  - **The size limit:** with `MUX_MAX_BYTES=1000` the run fails with a "limit" message and leaves neither the output
    nor a `.part`.
  - **RED:** the script was absent.
  - **Mutant** with no size limit: the limit test fails.
- **Final run of the affected suites:**
  - `python3 -m pytest tests -q`: **70 passed**;
  - `bash tests/test_render_chunks.sh`: **PASS**, all 11 phases.

### M3: docstring
`tile_check.py` lines 6–9 now read: "Kafli01 picture: its 235 tiled frames score <= 1.9, busy tiles highest; real
frames score >= 6.6, the lowest being a board just popping in. A near-uniform frame (a white flash, an empty board)
repeats itself too and is not counted…". The module docstring also documents the exit-code contract.

### M4: `tools/mux_final.sh <picture.mp4> <mix.wav> <out.mp4>`
- **Command:** exactly the one used for the delivered file:
  `ffmpeg -v error -y -i <pic> -i <mix> -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart`.
- **Preset:** libx264's default (medium), since no `-preset` was passed for kafli-01.mp4.
- **The header comment** gives the reason for CRF 22: CRF 20 came to 57.8 MB, over the 50 MB limit; CRF 22 gave 43.0 MB
  with SSIM 0.9916 against 0.9932 at CRF 20.
- **Size check:** the script writes `<out>.part.mp4` and fails at 50,000,000 bytes or more, leaving no file at the
  output path. `MUX_MAX_BYTES` overrides the limit for the test.
- **Not re-run on the film** (per the instruction), so it has not been shown to reproduce kafli-01.mp4 byte for byte.
  The flags are identical to the command recorded in "9b: final render".

### Not done (deferred, as instructed)
M1 (hardening `tile_check` against false positives on sparse content) and M5 (identity assertions for other
moving-front hraun shots).
