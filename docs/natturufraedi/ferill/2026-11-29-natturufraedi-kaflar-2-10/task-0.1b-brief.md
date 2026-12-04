### Task 0.1b: Shared film, timeline, camera, board overlays and cast fixes (src)

**Files:**
- `src/shared/overlays/board.tsx` (move 3): `Tag`, `Arrow`, `PenPic`, `BOARD_BG` (was `NAVY`), `pop` and `sh`, moved
  from `kafli01/boards.tsx:19-56`. kafli01 imports them.
- `src/shared/camera.ts` (move 4): the camera grammar from `kafli01/story.ts:21-58` and `:273-310` (`dolly`, `zoom`,
  `pushK`, glides, holds, rolls, kicks). Geysir keeps its own copy.
- `src/shared/timeline.ts` (move 4), which holds:
  - the `build(words)` scaffolding: `A`/`beat`; rows → contiguous `SHOTS` with anchors; `layersAt`, `shotAt` and
    `dofAt`;
  - `captionDefaults = { noOverlap: true }` (review Minor 5);
  - `anchorSnapshot(SHOTS, CUES, words) -> Array<[id, ref, wordIndex, nextWord]>` (review Minor 4).
- `tests/helpers/chapter.ts` gives every chapter's story test:
  - `shiftedFixture`;
  - `anchorsMatchSnapshot`;
  - `captionsFit` (every chunk and slam fits 1000 px; Review Focus 4).
- `src/shared/film.tsx` (move 5): `ChapterFilm` with the post chain, layer compositor, flash and the `CARD_K` reset.
  - Props: `{ world, timeline, Overlays, inkFade, bg }`.
  - `Kafli01.tsx` becomes a thin wrapper.
- `src/shared/look/rig.ts` (move 6): `applyLook(preset, worldLook)` sets TONE, CHAR and CARD_K (with charGain), plus
  the sky and fog, from `kafli01/world.ts:221-247`.
- `src/shared/look/toon.ts:340`: fringe brows honour `stern` when dI > dO (review Minor 7; 9a M5). `CastSheet` shows
  Sóley and Kári `stern`.
- `src/fonts-data.ts` subsets gain → ≈ ² ³ ° ₂ ₄ (U+2192, U+2248, U+00B2, U+00B3, U+00B0, U+2082, U+2084).
  `GlyphTest` shows `CO₂ 280 → 415 ≈ 2 °C m²` (review Minor 8).
- Cache keys: a `key(ch: string, name: string)` helper in `shared/kit/batch.ts`; kafli01 keeps `k1:` (review
  Minor 9).
- **Tests:**
  - `tests/kafli01.story.test.ts` uses the helpers, and its anchor snapshot is committed;
  - `tests/timeline.test.ts` covers `frameOf`, `wordAt` nth > 0, and the `captionSize` boundaries (the triage's WHEN
    TOUCHED timing tests).

**Interfaces:**
- Produces, for every N.1/N.2:
  - `ChapterFilm`, `applyLook`, `camera.*` and `timeline.*`;
  - `board.tsx`'s `Tag {f, a, b, text, x, y, col?}`, `Arrow {f, a, b, from, to, col?}` and `PenPic {f, a, b, draw}`,
    with the props kafli01 uses today;
  - `tests/helpers/chapter.ts`.
- Consumes `regress.sh` (0.1a).

- [ ] **Step 1: Write the failing tests.**
  - `timeline.test.ts`.
  - The anchor-snapshot test, with a fixture made from today's kafli01.
  - `captionsFit` over kafli01's chunks.
  - In a brow-geometry unit test:
    - `stern` with dI > dO gives an inner end lower than the outer end;
    - Sóley's `smile`, `whistle`, `curious` and `shock` are unchanged.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Do the moves.** These are pure moves, with no behaviour change for kafli01. Then fix the brows,
  fonts and keys.
- [ ] **Step 4: Run everything.**
  - Run `npx vitest run && npx tsc --noEmit`.
  - `npx tsx tools/export_shots.ts Kafli01` output is byte-identical to the committed `shots.json`.
  - Run `tools/regress.sh`. Expected: Geysir and Kafli01 byte-identical.
  - Render the `GlyphTest` and `CastSheet` stills and view them: every symbol is in the display face, and `stern`
    reads as stern.
- [ ] **Step 5: Commit and push** ("Sameiginleg kvikmynd, tímalína, myndavél og spjöld").


## Controller additions (ledger Rulings 2, 4, 6) — part of this task

- **Ruling 4:** commit `tests/fixtures/kafli01-shots.json`, a byte copy of today's `out/kafli01/shots.json`. Verify it first: regenerate it with `npx tsx tools/export_shots.ts Kafli01` on the current HEAD before any move, and check the output is byte-identical to `out/kafli01/shots.json`. Step 4's byte-identity check compares against this committed fixture.
- **Ruling 2:** `captionsFit` must hold for every kafli01 caption chunk. If a kafli01 slam fails the generic rule, list it as a named exception in kafli01's test. Never change Kafli01 pixels to make it fit. Chapters 2–10 get no exceptions.
- **Ruling 6 carry-overs** (small tool items from the 0.1a re-review):
  - (A) `tools/render_frozen.sh`'s dirty check, and its test's pre-check, also cover `tools/render_chunks.sh` and `tools/tile_check.py`.
  - (B) `render_frozen.sh` writes `<outdir>/render.pid` with its own PID (`$$`) and removes it on exit. Change the README's stop instruction to `kill $(cat out/kafliNN/render.pid)`.
  - (D) Add `flock` to `render_chunks.sh`'s preflight.
  - (E) `mixkit` refuses to mix when the sha256 of `ch.music_path` differs from the chosen take's recorded `sha256` (or `file`), and names both. Kafli 1's mix must stay sha `86e6763bc2302f3c`, so check that Kafli 1's chosen take records the sha of `public/audio/music/kafli01.mp3`. If the record lacks it, add it.
  - Each of A, B, D and E gets a RED-first test.
