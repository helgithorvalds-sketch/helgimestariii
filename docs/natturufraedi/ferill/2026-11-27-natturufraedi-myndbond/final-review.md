# Pilot final whole-branch review (8cdd4b1..de7bcf3): verdict "With fixes"

The reviewer read the package in 5 passes. vitest 39/39 passed and tsc is clean. Paths below are relative to
`natturufraedi/`.

## Important (fix before Chapter 2)

**I1. The last two steps of the chain accept stale input without saying so.**
- **Where:** `tools/render_chunks.sh:76` (the skip rule) and `:15`; `tools/mux_final.sh:22-23`.
- **What's wrong:**
  - A chunk is skipped whenever it decodes to b−a+1 frames and isn't tiled. Nothing records which sources it was
    rendered from.
  - After any change (a note fix, a shared-kit edit, a re-voice), re-running into `out/kafliNN` reuses every old chunk
    whose length still matches. Only the last chunk re-renders when TOTAL changes.
  - `picture.mp4` then still passes the TOTAL check while mixing old and new timelines.
  - mux_final never compares the picture's length with the mix's, so a stale git-ignored mix wav is muxed without
    complaint.
- **Fix:**
  - `render_chunks.sh` writes `<outdir>/render.json` with `{comp, total, chunk, src_hash}`. The hash covers the files
    under `src/` and `public/` (minus audio) plus `package-lock.json`.
  - On a mismatch it refuses to reuse chunks unless they are named explicitly, e.g. `KEEP=chunk-0,chunk-300`.
  - `mux_final.sh` fails unless the wav's sample count equals the picture's frames × 1600. Optionally the mix writes a
    sidecar with `{total, sha1(words.json)}`.
  - New test phases:
    - (a) edit a src file, then no chunk may be skipped;
    - (b) a 29-frame picture with a 1 s wav must fail.

**I2. The shared-kit regression reference isn't durable and doesn't cover the approved pilot.**
- **Where:** `out/baseline/g_*.jpg` and `out/k1t5/` are git-ignored and live in a temporary container.
  `tools/img_diff.py` is only a manual step.
- **What's wrong:** Kafli 1 imports `shared/look`, `shared/cast` and `shared/kit`, so a Chapter 2 edit there can
  silently change the delivered pilot. Spec §8 says the pilot must stay re-renderable on demand.
- **Fix:**
  - Commit the 3 Geysir stills plus about 8 Kafli 1 key stills at scale 0.5 (about 1 MB) under
    `tests/fixtures/regress/`.
  - `tools/regress.sh` renders those frames through bridge-stills and compares them.
  - Run it on every commit that touches `src/shared/`. Renders are byte-deterministic (PSNR was inf).

**I3. The free script checker passes scripts that the paid voice step will reject.**
- **Where:** `tools/handrit_check.py:22-23`, `:138-140` and `:154`; `tools/voice.py:43` and `:230`.
- **What's wrong:**
  - At the measured 2.48 words/s, the 230-word cap is about 93 s; for K04 the checker prints "OK – 227 orð, um 92 s".
  - `pick` rejects TOTAL > 2700 (which includes the 18-frame tail), but only after the take has been paid for.
  - Under that limit, a chapter fits about 221 words with no pause, or about 219 with a 1 s pause.
  - Seven of the nine scripts are over that estimate.
- **Fix:**
  - The estimate is words/2.48 + 0.6 s + the declared pauses. Fail when it is over 90 s, under a `--strict` flag that
    `voice.py take` uses.
  - Remove the stale "(60–90 s)" message text.
  - Trimming an approved script goes back to the user.

## Minor

1. **voice.py writes files before it has checked them.**
   - `pick` (`tools/voice.py:204`) overwrites voice.wav before it resolves `--pause-after` and range-checks TOTAL
     (`:230`). A typo leaves a new wav next to the old words.json.
   - `take` (`:93-97`) writes the mp3 before align.json, so a kill in between loses paid alignment data, and the
     exists-guard then blocks a retry.
   - Fix: compute everything in memory, check it, then write all the files via `.part` and rename. Save the raw API
     JSON first.
2. **tile_check and render_chunks.**
   - `tools/tile_check.py:19-25` catches only `ImportError`. Any other import failure exits 1, which reads as "tiled".
   - Rename the `TILE_CHECK` env var (`render_chunks.sh:46`), e.g. to `RENDER_CHUNKS_TILE_CHECK`.
   - There is no preflight: a missing numpy, or ffprobe (whose `frames()` at `:39-42` swallows the error), costs a full
     chunk render before the run fails. Check the tools at the start.
3. **`.gitignore:6`'s `*.part` doesn't match `*.part.mp4`.** `mux_final.sh:19` leaves `final/<name>.part.mp4` behind
   in a tracked folder when ffmpeg fails. Ignore `*.part.*` and remove the part file with a trap.
4. **Anchors are resolved by occurrence** (`og#7`, `það#4` in `src/kaflar/kafli01/story.ts:87-120`; `cues.ts:14-62`).
   A text edit after timing silently re-targets every later anchor, and the anchor test can't catch it. Fix: snapshot
   `[shot, word#nth, Word.i, next word]` in a fixture.
5. **The `captionChunks` default** (`src/shared/timing.ts:13-32`) keeps Geysir's overlap of up to 5 frames, so every
   chapter must remember `{noOverlap:true}`. Export a chapter default.
6. **`TAIL=18` is duplicated** in story.ts:19, voice.py:42 and test_align_to_words.py. Give it one source.
7. **Sóley's fringe brows can't look stern** (`src/shared/look/toon.ts:340`).
   - The inner end is drawn at `min(dI,dO)-1.5` and the outer at `max(dI,dO)`, so the slant always reads as worried.
   - K05, K06, K09 and K10 need Sóley `stern`.
   - Fix only the dI > dO case; Chapter 1's Sóley uses smile, whistle, curious and shock, so she doesn't change.
   - Add `stern` to CastSheet.
8. **GlyphTest checks letters only** (`src/dev/GlyphTest.tsx:9`).
   - Overlays already use → ≈ ² °; K03 shows "280 → 415", and the boards will show CO₂.
   - The embedded font subsets lack U+2192, U+2248 and U+2082, so those glyphs fall back to another face.
   - Extend the subsets and GlyphTest.
9. **Material and texture cache keys are prefixed `k1:`** (build.ts:143+, hold.ts). Copy-pasted into a new chapter,
   they collide in Studio. Prefix keys per chapter.
10. **README and seed leftovers.**
    - README.md:1-30 still describes Geysir, and there is no chapter runbook.
    - `scripts/bridge-stills.mjs:1,12` defaults to `angle`, while render_chunks uses swangle.
    - package.json is still named "geysir-short".
    - The Geysir leftovers (voice/, SCRIPT.md, audio/mix.py) aren't labelled as the frozen reference.
11. **Toolchain versions aren't recorded** (numpy 2.5.3, Pillow 13.0.0, ffmpeg 6.1.1, node 22). The byte-identical mix
    is only guaranteed within one environment.
12. **`tests/test_mix_kafli01.py:214-217`'s `mixed` fixture writes the production wav.** Write it to `tmp_path`.
13. **Repo growth.** This range added about 80 MB of blobs, and nine more chapters add about 0.5–0.7 GB.

## Deferred-minor triage (FIX NOW items)

- README into a chapter runbook; the bridge-stills header and gl default; "1.3k vs 1.5k characters" in the README.
- handrit_check: the T3 #13 bullet and URL parsing; the stale "(60–90 s)" text; the K04 length (I3).
- voice.py: `pick` overwriting before its checks, and the mp3 being written before align.json (Minor 1).
- Minor 12 from Task 7: Tag/Arrow/PenPic move to shared.
- The TILE_CHECK env name; a non-ImportError on import reading as "tiled".

## Deferred-minor triage (WHEN TOUCHED)

- Burst length `n`.
- Timing tests (frameOf, nth>0, size boundaries).
- Splitting build.ts island/stofa at Ch.7.
- TTS risk words at the voice step.
- Shared-sets rule.
- Asserting the splice position.
- `--pause-to`.
- 9a M5 fringe brows, before K05.
- 9b M1: a tile_check sparse-content guard before the K05/K10 skies (require a sharp minimum at the tile offset).

Everything else is DROP. That includes 9a M10 (no hoses in 2–10), M2, M3, M8 and M9.

## Shared-kit moves (rule: move code, never copy it; Geysir keeps its own files)

1. **`audio/mixkit.py` (engine) + `kafli01_mix.py` (data only).**
   - **Why:** `pause_window` is called unconditionally with `cool-hover`/`cool-snap` (`:232-248`, `:274-286`,
     `:422-428`), and `music_track` requires `callback_loop` and "lið#0" (`:321-336`).
   - **Shape of the engine:** an optional pause pair, an optional loop, a fade-out from `words[-1]`, and paths built
     from the chapter id.
   - **Test:** the Kafli 1 mix stays byte-identical (sha 86e6763b…). The tests split into generic contract tests,
     parametrised by chapter, plus the Ch.1 specifics.
2. **`tools/export_shots.ts <chapter>`.**
   - Each chapter exports `SHOTS`, `TOTAL`, `XFADE`, `FLASHES`, `FPS`, `CUES` and `COMPOSITION`.
   - The mix's `EXPORT` passes the chapter.
3. **`src/shared/overlays/board.tsx`.**
   - **What moves:** `Tag`, `Arrow`, `PenPic`, `NAVY` (as `BOARD_BG`), `pop` and `sh`, from `kafli01/boards.tsx:19-56`.
   - **Later:** `Thermo` on its first reuse.
   - **Risk:** a pure move; the DOM stays identical.
4. **`src/shared/camera.ts` + `src/shared/timeline.ts`.**
   - **camera.ts:** the camera grammar, today duplicated in Geysir and in `kafli01/story.ts:21-58` and `:273-310`.
   - **timeline.ts:** the `build(words)` scaffolding (the `A`/`beat` helpers, rows → contiguous SHOTS with anchors,
     `layersAt`/`shotAt`/`dofAt`) and a shared shifted-fixture test helper.
   - **Test:** shots.json and the story test stay identical.
5. **`src/shared/film.tsx` (ChapterFilm).**
   - **What it replaces:** the post chain, layer compositor and flash; `Kafli01.tsx` is about 90 % `Geysir.tsx`.
   - **Parameters:** the World, the timeline functions, Overlays, the ink fade distances and the background colours.
   - **Also:** the `CARD_K` reset happens in this one place.
6. **`src/shared/look/rig.ts`.**
   - **What it does:** applies LightPreset/WorldLook to TONE, CHAR and CARD_K (with the charGain default), plus the
     sky and fog — the code at `kafli01/world.ts:221-247`.
   - **Why:** a world copied from Geysir otherwise ignores charGain.
7. **Shared sets from first use:** `eldhus`, `herbergi` and `himinn`. At Ch.7, move `stofa` and make Heimaey-today
   importable.
8. **Spec §7.5 world-kit pieces go into `shared/kit/` when first built.** Black sand and the glacier tongue are needed
   in Ch.2.
9. **`tools/music.py`.** It generates the composition plan from music.json's anchored sections and logs credits, so
   check_music's "regenerate" becomes a command.
10. **The kafli01/fx.ts world effects** move to `shared/look/fx-world.ts` on first reuse (K04 steam, K07 sea), not
    before.
