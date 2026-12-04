# Task 0.1b report: shared film, timeline, camera, board overlays; cast, glyph and cache-key fixes; tool carry-overs

**Status: DONE.** Every Files bullet and every controller addition is done, tested, committed and pushed. The font
item waited for a ruling and was then applied under ledger Ruling 7 (§ "Font ruling applied" at the end).

Commits (pushed to `claude/amazing-gauss-pxcxzh`, `de1e7aa..092e7e1`):
- `7b39234` Sameiginleg kvikmynd, tímalína, myndavél og spjöld (the moves, brows, keys, CastSheet, vitest tests, fixtures)
- `092e7e1` Verkfæri: render.pid, flock í forathugun, músíktaka staðfest (0.1b) (carry-overs A, B, D, E)

## What I implemented

### Moves (pure: Kafli01's pixels, shots.json and mix unchanged)
- **Move 3, `src/shared/overlays/board.tsx`**
  - Holds `Tag`, `Arrow`, `PenPic`, `BOARD_BG` (was `NAVY`), `pop` and `sh`, moved verbatim from `kafli01/boards.tsx:19-56`.
  - I diffed the moved bodies against HEAD: the only differences are `export` and the rename.
  - kafli01's five `background: NAVY` became `BOARD_BG`.
- **Move 4, `src/shared/camera.ts`**
  - Types `V3`, `Cam`, `Shot` and `Key`.
  - `glide`, `pushK`, `dolly`, `zoom`, `rolled` and `at`.
  - `cameras(CAMS, KICKS)` returns `{ camAt, kickAt }`: the keyed glides and cuts, the kick, and the "no camera" error.
  - Geysir keeps its own copy.
- **Move 4, `src/shared/timeline.ts`**
  - `CUT` and `TAIL`.
  - Types `Anchor`, `Beat`, `Dof`, `Span`, `Timeline<S>` and `AnchorRow`.
  - `anchors(W)` returns `{ A, beat, TOTAL }`.
  - `shotsOf(rows, A, total)`: rows become contiguous shots with their anchors.
  - `lookups(TL)` returns `{ shotAt, layersAt, dofAt }`.
  - `captionDefaults = { noOverlap: true }`.
  - `anchorSnapshot(SHOTS, CUES, words, BEATS?)` returns `[id, "word#nth", Word.i, nextWord|null][]`.
  - `kafli01/story.ts` now builds on these; its exports are unchanged apart from unused re-exports I dropped.
- **Move 5, `src/shared/film.tsx`**
  - `ChapterFilm` with props `{ world, timeline, Overlays, inkFade, bg }`, plus types `FilmWorld`, `FilmTimeline` and `FilmProps`.
  - It holds the post chain, the layer compositor, the flash and the `CARD_K` reset.
  - `Kafli01.tsx` is a 19-line wrapper.
- **Move 6, `src/shared/look/rig.ts`**
  - `applyLook(preset, worldLook, { sky?, fog?, fogRange? })` sets TONE, CHAR, `CARD_K.uGain` (`charGain ?? CARD_GAIN`), the sky stops and the fog colour and range.
  - `skyMaterial()` moved with it, its shader strings byte-identical to the original (checked).
  - `CARD_GAIN = 1.03` is now named once, in `cardshade.ts`.
  - `kafli01/world.ts` passes its storm-blended preset (`lerp3` as before) and `FOG[s.light]`, then applies the storm's sky, fog and clear factors itself.
- **`tests/helpers/chapter.ts`**
  - `shiftedFixture(W, { story, cues, captions? }, s = 1)` asserts the generic +30 checks and returns `{A, B, S}` for chapter-specific fields.
  - `anchorsMatchSnapshot(file, SHOTS, CUES, W, BEATS?)` uses vitest's `toMatchFileSnapshot`, one row per line. A missing file is written outside CI; update with `npx vitest run -u`.
  - `captionsFit(chunks, slams, except = [])`: chunks at `captionSize`, slams at their own size, `size·0.62·len ≤ 1000`. A stale exception fails too.

### Fixes
- **Brows (`toon.ts`, the brow line plus one exported helper)**
  - `fringeBrow(expr)` returns `[inner, outer]`, and faceFront's fringe branch uses it.
  - **Deviation from the review's literal rule:** the FACE table has `smile [0,-1]` and `whistle [-2,-4]`, so both already have dI > dO. "Fix the dI > dO case" would have flipped Sóley's Kafli 1 smile and whistle, against the brief's "smile, whistle, curious and shock unchanged".
  - The rule is therefore a frown: **dI > 0 and dI > dO**, which only `stern` [3, -2] meets. The frown keeps its slant: the inner end goes lower, and the higher end still gets the fringe's 1.5 u lift.
  - **CastSheet:** Sóley's and Kári's rows get a fourth column, `stern`, at 270 px spacing. A 0.42-scale card is 252 px wide, so nothing is rescaled.
- **Cache keys:** `key(ch, name)` in `shared/kit/batch.ts`.
  - `key("02", "grass")` returns `"k02:grass"`; anything other than two digits throws.
  - kafli01's literal `k1:` keys are untouched. My reading of "kafli01 keeps k1:" is no churn at about 60 call sites.
- **Ruling 4:** I regenerated `npx tsx tools/export_shots.ts Kafli01` on HEAD `de1e7aa` before any move. It was byte-identical to `out/kafli01/shots.json` (sha256 `8ff6cba1…`), and is committed as `tests/fixtures/kafli01-shots.json`.
- **Ruling 2:** `captionsFit` over all 142 kafli01 caption chunks and the 6 slams. Named exceptions in kafli01's test: `"2 cm Á ÁRI"` (1178 px est.), `"1000 °C"` (1042), `"6 MILLJÓNIR TONNA"` (1244), `"+2,2 km²"` (1042). The chunks all fit; `captionSize` guarantees it.
- **Support changes in kafli01, so the tests can read data that used to be inline (DOM identical):**
  - `kafli01/Overlays.tsx` exports a `SLAMS` table. Each slam is still rendered in its original position in the overlay order, through a `SlamAt` wrapper.
  - `kafli01/cues.ts`'s `Cue` records its end anchor (`until?: Anchor`), so the snapshot also pins cue ends.
  - The anchor snapshot's ids follow mixkit's anchor vocabulary: `shot:<id>`, `cue:<id>`, `cue:<id>/b`, `beat:<name>`.
  - The snapshot (`tests/fixtures/kafli01-anchors.json`, 121 rows) was written from today's kafli01 before `story.ts` was moved.

### Tool carry-overs (Ruling 6)
- **(A)** `render_frozen.sh`'s dirty check, and the test's pre-check, also cover `tools/render_chunks.sh` and `tools/tile_check.py`.
- **(B)** `render_frozen.sh` writes `<outdir>/render.pid` (`$$`) once both lock checks pass, so a refused run never touches a running one's file.
  - The EXIT trap is set right after it, and removes the file only while it still holds this run's PID.
  - The README stop instruction is now `kill $(cat out/kafliNN/render.pid)`, and the script's header says the same.
- **(D)** `flock` is in `render_chunks.sh`'s preflight.
- **(E)** `mixkit.check_music_file(ch)`, called first in `mix()`.
  - It refuses when sha256(`ch.music_path`) differs from the chosen take's recorded `sha256`, or from the sha of its `file` when no sha is recorded.
  - The message names both. Kafli 1's chosen take 2 already records `public/audio/music/kafli01.mp3` with the matching sha256 `5bf6f77b…`, so no record change was needed. A test pins this.

## The font conflict (needs a ruling)

**Facts**
- The embedded faces already have ² ³ ° (Google's latin subset).
- No face, in Inter or Plus Jakarta Sans, had → ≈ ₂ ₄.
- I fetched Google Fonts css2 `text=` subsets of exactly those four characters for Inter (normal) and Plus Jakarta Sans (normal and italic).
  - Same versions as the embedded faces: Inter 4.001, PJS 2.071.
  - Variable in wght, with real outlines, checked with fontTools.
- I added them as a third "symbols" face per family and style, with unicode-range U+2082, U+2084, U+2192, U+2248. The existing six faces are byte-identical.
- With that patch:
  - `tests/fonts.test.ts` goes RED → GREEN.
  - GlyphTest shows `CO₂ 280 → 415 ≈ 2 °C m²` in the display face (caption, and slam text) and in Inter (slam sub).
  - Before/after comparison: the old ₂ and the display-face → ≈ were fallback glyphs from the container's local Inter.

**The conflict**
- Kafli01 already writes → and ≈ in four overlays: the tag "LÉTTARI → RÍS" (frames 1322–1437), the badge "FEB → JÚLÍ" (1909–1947), and the slam subs "≈ 2400 ÓLYMPÍULAUGAR" (1947–2007) and "≈ 300 FÓTBOLTAVELLIR" (2254–2311).
- With the patch, `tools/regress.sh` reports `CHANGED Kafli01/1376.jpg: PSNR 29.08 dB`. Every other still is identical.
- The diff is confined to that tag: bbox (63,559)–(288,625) at scale 0.5. The arrow is now PJS's, narrower, so the centred pill is slightly narrower.
- The plan wants both the glyph fix and Kafli01 byte-identical. The ledger's pre-flight scan did not see this.

**Options**
1. **Accept and re-bless (my recommendation).**
   - Apply the patch and run `tools/regress.sh --bless Kafli01`. Only 1376.jpg changes.
   - Any re-render of Kafli 1 would show the display-face → and ≈ in those four overlays (about 160 frames).
   - The delivered `final/kafli-01.mp4` is untouched.
   - This is the review's own Minor 8 fix. The old glyphs depend on what the render machine has installed (fc-match falls back to the local Inter here).
2. **Opt-in.** Keep Kafli01 on the fallback glyphs.
   - This needs a per-composition font switch threaded through the shared Tag, Badge and Slam (or composition-scoped FontFace registration).
   - It is invasive, for a legacy glyph difference.
3. **Defer Minor 8.** Chapters 2–10 get → ≈ ₂ ₄ from the fallback face.
   - K03's "280 → 415" and the CO₂ boards would then show the off-style subscript seen in the "before" still.

**Ready patch:** `/home/user/helgimestariii/.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-0.1b-fonts.patch`
- It covers `src/fonts-data.ts`, `src/dev/GlyphTest.tsx` and the new `tests/fonts.test.ts`.
- `git apply --check` passes on `092e7e1`.
- GlyphTest keeps `#3a5a8c` and 60 frames, which the render tests rely on.

## Tests and results (final, on `092e7e1`)
| Command | Result |
|---|---|
| `npx vitest run` | 8 files, **63 passed** |
| `npx tsc --noEmit` | clean |
| `python3 -m pytest -q` | **113 passed** (includes the Kafli 1 mix sha `86e6763bc2302f3c` test) |
| `npx tsx tools/export_shots.ts Kafli01 <tmp>; cmp <tmp> tests/fixtures/kafli01-shots.json` | identical |
| `tools/regress.sh` (env as briefed) | `regress: all 11 stills byte-identical` (run after the moves, after brows/keys, and on the committed tree) |
| `bash tests/test_render_frozen.sh` | `PASS test_render_frozen` (60 s) |
| `bash tests/test_render_chunks.sh` | `PASS test_render_chunks`, 18 phases incl. new 13b (3 min 51 s) |
| `bash tests/test_regress.sh` | `PASS test_regress` |

**Extra pure-move proofs beyond regress's 8 Kafli01 stills**
- **Timeline dump:** before any move I dumped, for every frame 0..2673:
  - `shotAt`, `layersAt`, `dofAt` (with focus point) and `kickAt`;
  - `camAt` and `stateAt` for every 3D layer;
  - SHOTS, BEATS, DOF, KICKS and CAMS keys, CUES and CAPTIONS.
  - After the moves the dump is byte-identical (sha256 `e315ac5a…`). The one difference was the new `cue.until`, so I removed that field from the dump before comparing.
- **Extra stills:** six Kafli01 frames, each rendered from a HEAD worktree and from the tree. All six are byte-identical:
  - the BÚMM flash (131);
  - the three crossfades (319, 2172, 2222);
  - Kári's `PenPic` on the plates board (1195);
  - the lava-lamp board (1300).

## TDD evidence
- **RED for the vitest side** (before any src change: `npx vitest run`):
  - `camera.test.ts`, `timeline.test.ts` and `kafli01.story.test.ts`: "Cannot find module ../src/shared/camera" / "../src/shared/timeline" / "./helpers/chapter".
  - `batch.test.ts`: `TypeError: key is not a function` (×3).
  - `brows.test.ts`:
    - `fringeBrow is not a function` (×2);
    - `expected 'f5063a6fa8b73001 3132' not to be 'f5063a6fa8b73001 3132'`, i.e. stern still drew as before.
  - Summary line: `Test Files 5 failed | 3 passed (8); Tests 6 failed | 24 passed (30)`.
  - In the same run, Sóley's smile, whistle, curious and shock already matched their recorded pre-fix canvas-call hashes. Those hashes are the "unchanged" pins.
- **GREEN:** `Test Files 8 passed (8); Tests 63 passed (63)`.
- **timeline.test.ts:** the `frameOf`, `wordAt` nth > 0 and `captionSize` boundary tests target existing `timing.ts` code. They are characterisation tests; the file was RED only for the missing `timeline.ts` import.
- **E:** `python3 -m pytest -q tests/test_mixkit.py -k "not_the_chosen or chosen_take_records"` gave `Failed: DID NOT RAISE SystemExit` (the mix ran on a non-chosen mp3). `test_kafli_1s_chosen_take_records_the_music_file_it_mixes` passed from the start: the record already had the sha. GREEN: `8 passed`.
- **D:** the new phase 13b's command against HEAD's `render_chunks.sh` gave `mkdir: command not found`, `rc=127`, with no flock message. Against the new script: `render_chunks: preflight: not found: flock`, `rc=2`, 0 files. GREEN: the full `test_render_chunks.sh` passes.
- **A:** the new `test_render_frozen.sh`, run with the previous `render_frozen.sh` temporarily in place, gave `FAIL: exit 0 with an edited tools/render_chunks.sh, not 2`. GREEN: `PASS test_render_frozen`.
- **B:** a probe of the previous `render_frozen.sh` gave `RED: no render.pid while the old render_frozen.sh runs`. GREEN: the frozen-render test's sections 3 and 4 check that:
  - the file holds the PID while the render runs;
  - a refused second render into the same folder leaves it alone;
  - `kill $(cat render.pid)` stops everything;
  - the file is gone afterwards.
- **Fonts (parked):** `tests/fonts.test.ts` against the original data gave `expected [ '→', '≈', '₂', '₄' ] to deeply equal []`; with the patch, 3 passed.

## Files changed
- **New:**
  - `src/shared/{camera.ts, timeline.ts, film.tsx}`, `src/shared/look/rig.ts`, `src/shared/overlays/board.tsx`;
  - `tests/{timeline,camera,brows,batch}.test.ts`, `tests/helpers/chapter.ts`;
  - `tests/fixtures/{kafli01-anchors.json, kafli01-shots.json}`.
- **Modified (src):**
  - `src/kaflar/kafli01/{Kafli01.tsx, story.ts, world.ts, boards.tsx, Overlays.tsx, cues.ts}`;
  - `src/shared/look/{toon.ts, cardshade.ts}`, `src/shared/kit/batch.ts`, `src/dev/CastSheet.tsx`;
  - `tests/kafli01.story.test.ts`.
- **Modified (tools):**
  - `tools/{render_frozen.sh, render_chunks.sh}`, `audio/mixkit.py`, `README.md`;
  - `tests/{test_render_frozen.sh, test_render_chunks.sh, test_mixkit.py}`.
- **Not committed (patch):** `src/fonts-data.ts`, `src/dev/GlyphTest.tsx`, `tests/fonts.test.ts`.
- **Untouched:** `geysir-short/`, `final/kafli-01.mp4`, any wav, any `src/kaflar/geysir/` file. No paid API calls were made; the Google Fonts css2 API is free.

## Stills viewed
- GlyphTest with the font patch: `/home/user/helgimestariii/natturufraedi/out/t01b/glyph-30.jpg`
- GlyphTest without it: `/home/user/helgimestariii/natturufraedi/out/t01b/glyph-oldfonts-30.jpg`
- The two side by side: `/home/user/helgimestariii/natturufraedi/out/t01b/glyph-before-after.jpg`
- CastSheet (Sóley and Kári `stern` in column 4): `/home/user/helgimestariii/natturufraedi/out/t01b/cast-0.jpg`
- CastSheet with HEAD's brows: `/home/user/helgimestariii/natturufraedi/out/t01b/cast-oldbrows-0.jpg`
- Sóley smile / stern before / stern after: `/home/user/helgimestariii/natturufraedi/out/t01b/soley-smile-stern-before-after.jpg`
  - Stern used to read as worried (brows up toward the nose). It now reads as stern.
- The Kafli01/1376 tag with and without the patch: `/home/user/helgimestariii/natturufraedi/out/t01b/k01-1376-tag-before-after.jpg`

## Self-review findings (fixed before committing)
- Removed re-exports I had added to `kafli01/story.ts` that nothing used: `CUT`, `glide`, `Cam`, `Beat`, `Dof`. `TAIL` stays; the story test reads it.
- Re-wrapped `boards.tsx`'s header comment after the edit.
- `render_frozen.sh`: moved the EXIT trap to right after `render.pid` is written, so an early failure cannot leave the file behind.
- Fixed my own wrong assertion in the no-sha part of the mixkit test (it compared the same encoding to itself).

## Concerns / notes for review
1. **Fonts:** see above; this needs a ruling (1, 2 or 3).
2. **Interface wording, board parts:**
   - The plan lists `Tag {f,a,b,text,x,y,col?}`, `Arrow {f,a,b,from,to,col?}` and `PenPic {f,a,b,draw}` "with the props kafli01 uses today".
   - kafli01 actually uses `Tag {f,a,x,y,text,size?,bg?,col?,rot?}`, `Arrow {f,a,x0,y0,x1,y1,w?,col?}` and `PenPic {w,h,k,draw,dep,style?}`.
   - I kept kafli01's props: it is a pure move, and adding `b`, `from` or `to` would be new API. Chapters gate a part by its end the way kafli01 does (`f < b && <Tag/>`).
3. **Brow rule:** "dI > 0 and dI > dO", not the review's "dI > dO" (reason above).
4. **`applyLook` signature:** a third optional argument carries the sky material and the fog, because a two-argument function cannot reach them.
5. **`anchorsMatchSnapshot` writes a missing snapshot when not in CI.** That is how Recipe T's "commit the anchor snapshot" happens. It also means a brand-new chapter's first run passes by writing one; with `CI` set, it fails instead.

## Font ruling applied

The controller took option 1 (ledger Ruling 7). I also accepted the brow rule and the pure-move board props as they
are.

Steps, run on `092e7e1` with the render environment as briefed:
1. `git apply .superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-0.1b-fonts.patch` applied cleanly. It changes
   `src/fonts-data.ts` and `src/dev/GlyphTest.tsx`, and adds `tests/fonts.test.ts`.
2. `tools/regress.sh` exited 1. The only changed still is the expected one: `CHANGED Kafli01/1376.jpg: PSNR 29.08 dB`.
   The other 10 were the same: Geysir 100/800/1500 and Kafli01 50/360/623/905/1797/2147/2470.
3. `tools/regress.sh --bless Kafli01` gave `blessed Kafli01 50 360 623 905 1376 1797 2147 2470`. `git diff --stat -- tests/fixtures/regress`
   lists only `tests/fixtures/regress/Kafli01/1376.jpg` (46464 -> 46314 bytes). The other seven Kafli01 refs re-rendered
   byte-identical.
4. `tools/regress.sh` re-run gave `regress: all 11 stills byte-identical`.
5. The GlyphTest still is `/home/user/helgimestariii/natturufraedi/out/t01b/glyph-ruling-30.jpg`, byte-identical to the
   `glyph-30.jpg` I viewed earlier. In the caption and the slam text, ₂ → ≈ ° ² all come from Plus Jakarta Sans. The
   slam's sub line is in Inter. The fallback glyphs seen in `glyph-oldfonts-30.jpg` are gone.
6. Checks: `npx vitest run` gave `Test Files 9 passed (9); Tests 66 passed (66)`, and `npx tsc --noEmit` is clean.
7. Committed `b0ef5ba` "Leturgerð: → ≈ ₂ ₄ í skjáletri (0.1b)" and pushed (`092e7e1..b0ef5ba`). The commit holds the font
   data, GlyphTest, `tests/fonts.test.ts` and the re-blessed `Kafli01/1376.jpg`. Its message says the delivered
   `final/kafli-01.mp4` is unchanged, and that a future Kafli01 re-render differs only in those glyphs, in the four
   overlays that use them.

All commits in this task (`de1e7aa..HEAD`):
- `7b39234` Sameiginleg kvikmynd, tímalína, myndavél og spjöld
- `092e7e1` Verkfæri: render.pid, flock í forathugun, músíktaka staðfest (0.1b)
- `b0ef5ba` Leturgerð: → ≈ ₂ ₄ í skjáletri (0.1b)

## Fix round 1

Ledger Ruling 9; brief `task-0.1b-fix1-brief.md`. Commit `0da4c15` "Prófanir og verkfæri: lagfæringar eftir yfirferð
(0.1b)" is on `origin/claude/amazing-gauss-pxcxzh`. While my test ran, the controller committed and pushed its plan
update `e633d11` on top of it (docs only). I did not touch Task 0.2's paths (handrit/, hljod/, kafli0N/words.json,
test_voice.py).

### What changed
- **M1:** `tests/kafli01.story.test.ts` runs `npx tsx tools/export_shots.ts Kafli01 <tmp>`. It compares the text with
  `tests/fixtures/kafli01-shots.json`, so a failure shows a diff.
- **M2:** `captionsFit(chapter, chunks, slams, except = [])`.
  - Each slam is a `BigText {text, size, letterSpacing?, sub?, subSize?}`, measured at `len·size·(0.62 + spacing)`.
  - A slam's sub line is measured at `subSize ?? size·0.28` with 0.12 em spacing, as `Slam.tsx` sets it.
  - Field chunks are measured at `fieldSize`.
    - `fieldSize(text) = round(captionSize·1.15)` is new in `shared/timing.ts`.
    - kafli01's FieldCaption now calls it; it is the same expression, so the pixels are the same.
  - `except` throws unless the chapter is `Kafli01`.
  - Kafli 1 now lists a fifth exception, the sub line `"SJÓÐANDI VATN: 100 °C"`: 67.2 px × 21 × 0.74 ≈ 1044 px.
  - The failure message names each too-wide line with its estimate, e.g. `KYNÞROSKASKEIÐIÐ BYRJAR (~1144 px)`.
- **M3:** `captionsNeverOverlap(chunks)` asserts `c[k].b ≤ c[k+1].a` and names the pairs that overlap. kafli01's story
  test calls it.
- **M4:** `render_frozen.sh` holds `.frozen.lock` for the whole run.
  - Right after the dirty check, before `render.pid` is written, it runs `exec 9>> "$outdir/.frozen.lock"; flock -n 9`.
    The render under it inherits fd 9.
  - On refusal it exits 2 with "another frozen render is running into <outdir> (it holds .frozen.lock there; its PID
    is in render.pid)".
  - Test section 4 now checks the lock is held while the render runs and free after the stop.
  - The new section 5 simulates a frozen render of another commit: it holds `.frozen.lock` and owns `render.pid`. A
    frozen render into that folder must exit 2, leave `render.pid` intact, make no worktree and render nothing.
- **M6:** `anchorSnapshot(SHOTS, CUES, W, { beats?, extra? })`.
  - `extra` rows come under their own keys, after the cues and before the beats.
  - `kafli01/cues.ts` exports `CAPTION_ANCHORS`: the 43 yellow words, `field-q` (af#0), `field-q/b` (málið#0), `pause/b`
    (það#3) and `reveal#0/1` (storknar#0/1). `captions()` reads them from this table, so the table cannot drift from the
    code.
  - The story test passes them as `caption:<key>`.
  - Fixture diff: `48 0`, i.e. 48 rows added, none removed, no existing row changed.
- **M7:** `check_music_file` refuses a chosen take that records no `sha256`, naming the take, its file and the music
  path. The "hash the take's own file" fallback is gone. `tools/music.py` records `sha256` for every take.
- **M8:** Type-checking the tests.
  - New `tests/tsconfig.json`: extends the root, includes `../src`, `helpers` and `*.ts`, and sets `types: ["node"]`
    (TypeScript 6 includes no `@types` by default).
  - `@types/node` is pinned at exactly `26.6.11`, the version already installed. This is one line in `package.json` and
    one in `package-lock.json`.
  - Because `package-lock.json` is part of `render.json`'s src hash, the next chunked render re-renders from scratch.
  - `kafli01.story.test.ts:50` uses `s.row ?? -1`: a missing row now fails the set check.
  - The README's test line gains `npx tsc --noEmit -p tests`, and the `UPDATE_SNAPSHOTS=1` flow.
- **M9:** `anchorsMatchSnapshot` is now synchronous and does its own comparison; vitest's `toMatchFileSnapshot` no
  longer writes it.
  - A missing file fails: "run the test with UPDATE_SNAPSHOTS=1 …".
  - With `UPDATE_SNAPSHOTS=1`, a missing or changed snapshot is written and the test still fails: "review it, commit
    it, and run the test again".
  - A mismatch fails with the same instructions.
- **Tests:** new `tests/chapter-helpers.test.ts` (M2, M3, M9); the `anchorSnapshot` unit test in `tests/timeline.test.ts`
  is updated for the options object.

### RED-first evidence
- **vitest, all new tests written first:** 12 failed.
  - **M2:** `chunks.filter is not a function` (the old signature), and the KYNÞROSKASKEIÐIÐ BYRJAR sub line not caught.
  - **M3:** `captionsNeverOverlap … is not a function`.
  - **M9:** `expected [Function] to throw an error` ×3, because the old async helper wrote the missing snapshot.
  - **M6:** `Cannot convert undefined or null to object` and `reading 'toLowerCase'`.
- **M1:** the test passed on today's tree. RED was a mutation: slam-hose's lead changed from 2 to 3 in `cues.ts` gave
  `× npx tsx tools/export_shots.ts Kafli01 writes exactly …`. Restored, it gave `1 passed`.
- **M7:** `pytest tests/test_mixkit.py -k not_the_chosen` gave `Failed: DID NOT RAISE SystemExit`.
- **M8:** the new config against HEAD's unchanged tests, in a temporary worktree, exited 2 with
  `tests/brows.test.ts: Cannot find name 'node:crypto'` and `tests/kafli01.story.test.ts(50,70): error TS2345: 'number
  | undefined'`.
- **M4, the full test:** the new `test_render_frozen.sh` with the previous `render_frozen.sh` in place gave `FAIL:
  .frozen.lock is not held while the frozen render runs`.
- **M4, a probe of section 5's scenario:**
  - The old script was not refused. It overwrote the holder's `render.pid` (17378 vs holder 17375) and went on to make
    a worktree and render.
  - The new script exited 2 with the refusal message, and `render.pid` kept the holder's PID.

### GREEN
| Check | Result |
|---|---|
| `npx vitest run` | 10 files, 75 passed |
| `npx tsc --noEmit` | clean |
| `npx tsc --noEmit -p tests` | clean |
| `python3 -m pytest -q` | 129 passed, 2 skipped (Task 0.2's test_voice: K05 and K07 have no picked voice yet); the Kafli 1 mix sha test `86e6763bc2302f3c` passes |
| `export_shots Kafli01` vs fixture | byte-identical |
| `tools/regress.sh` | all 11 stills byte-identical |
| timeline/captions dump vs the pre-0.1b reference | identical (sha `e315ac5a…`, cue.until aside) |
| `bash tests/test_render_frozen.sh` | `PASS test_render_frozen`, sections 1–5 |

The first GREEN run of `test_render_frozen.sh` failed: "the worktree never appeared at /tmp/render-GlyphTest-0da4c15…".
HEAD moved to the controller's `e633d11` mid-run, so the test waited under the old sha. Run again with HEAD stable, it
passed. `render_chunks.sh` and its test are unchanged in this round, so I did not re-run that test.
