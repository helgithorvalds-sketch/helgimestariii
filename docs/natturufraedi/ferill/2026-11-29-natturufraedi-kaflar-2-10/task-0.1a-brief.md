### Task 0.1a: Tooling for any chapter, and the pilot's final-review fixes (tools, audio, docs)

This task and 0.1b are the pilot's final-review fix wave. The review is in
`.superpowers/sdd/2026-11-27-natturufraedi-myndbond/final-review.md`; I1–I3 are Important.

**Files:**
- `pipeline.json` (new): `{ "fps": 30, "tail": 18, "maxTotal": 2700, "tempo": 1.12, "rate": 2.48 }`.
  `story.ts`, `voice.py`, `handrit_check.py` and the tests read it, so `TAIL` lives in one place (review Minor 6).
- `audio/mixkit.py` (new, move 1):
  - the engine of `audio/kafli01_mix.py`, parameterised by
    `Chapter(nn: str, effects: list, music_sections: list, beds: list, pause: tuple[str, str] | None, loop: dict | None)`;
  - fade-out from `words[-1]`;
  - paths built from `nn`.
  `kafli01_mix.py` becomes Chapter 1's data plus `mixkit.run(CH)`.
- `tools/music.py` (new, move 9). `music.py <nn> plan|generate`:
  - builds the `composition_plan` from `hljod/kafliNN/music.json`'s word- and shot-anchored sections;
  - calls `POST /v1/music`;
  - logs `character_count` before and after;
  - refuses a 3rd generation.
- `tools/export_shots.ts <KafliNN> [out.json]` (move 2):
  - a static registry `src/kaflar/registry.ts` maps the composition id to `{SHOTS, TOTAL, XFADE, FLASHES, FPS, CUES}`;
  - the mix's export call passes the chapter.
- `tools/render_chunks.sh` (I1, Minor 2):
  - writes `<outdir>/render.json` `{comp, total, chunk, src_hash}`, where `src_hash` is the sha256 of the sorted
    files under `src/`, `public/` minus `public/audio/`, and `package-lock.json`;
  - reuses a chunk only when `render.json` matches or the chunk is named in `KEEP=chunk-0,chunk-300`;
  - runs a preflight for ffprobe, ffmpeg, python3 and numpy before any render;
  - the env override is renamed `RENDER_CHUNKS_TILE_CHECK`.
- `tools/tile_check.py`:
  - any import failure exits 2 (Minor 2);
  - the tiled verdict also requires a sharp minimum at the tile offset, so smooth dark skies (K05/K10) don't read as
    tiled (9b M1).
- `tools/mux_final.sh` (I1, Minor 3): fails unless the wav's samples equal the picture's frames × 1600; a trap
  removes `*.part.mp4`. `.gitignore` adds `*.part.*`.
- `tools/render_frozen.sh <Comp> <outdir>` (new). Steps:
  1. refuses (exit 2) if `src/` has uncommitted changes;
  2. `git worktree add --detach /tmp/render-<Comp>-<sha> HEAD` and symlinks `node_modules`;
  3. runs `nice -n 10 tools/render_chunks.sh` from inside the worktree, with `<outdir>` as an absolute path in the main
     tree;
  4. writes `<outdir>/render.sha` and removes the worktree.
- `tools/regress.sh [--bless <Comp>]` + `tools/regress.txt` (I2):
  - renders, per line `<Comp> <frame>...`, stills at scale 0.5 into `out/regress/`;
  - `cmp`s them with the committed refs in `tests/fixtures/regress/<Comp>/<frame>.jpg`;
  - exits 1 naming each changed still.
  The first entries are:
  - `GeysirShort 100 800 1500`;
  - `Kafli01` at the middles of shots 1, 5, 9, 12, 17, 22, 26 and 30.
- `tools/handrit_check.py` (I3, T3 #13):
  - the length estimate is `words/rate + 0.6 + 1.0 × pauses` s, where pauses is the number of `...` beats in the
    Raddtexti;
  - `--strict` fails above 90 s;
  - bullets with `* ` and URLs on continuation lines parse;
  - the stale "(60–90 s)" text is fixed.
- `tools/voice.py` (I3, Minor 1):
  - `take` runs `handrit_check --strict` first, saves the raw API JSON first, and writes mp3 and align via `.part` +
    rename;
  - `pick` resolves every `--pause-after` and checks `TOTAL ≤ maxTotal` in memory before writing anything.
- `tests/test_mix_kafli01.py` writes to `tmp_path`, not to `public/audio/` (Minor 12).
- `README.md` becomes the chapter runbook (Minor 10):
  - steps from script to final, with the commands;
  - toolchain versions (Minor 11);
  - the Geysir files labelled as the frozen reference;
  - 1.5k characters per take.
- `bridge-stills.mjs` defaults to swangle, and package.json is renamed `natturufraedi`.
- **Tests:**
  - `tests/test_mixkit.py`;
  - `tests/test_music.py` (the plan builder only, with no API call);
  - `tests/test_render_frozen.sh`;
  - `tests/test_regress.sh`;
  - new phases in `tests/test_render_chunks.sh` and `tests/test_mux_final.py`;
  - extended `test_handrit_check.py` and `test_voice.py`.

**Interfaces:**
- Produces:
  - `mixkit.Chapter` and `mixkit.run(ch, out=None) -> str`;
  - `music.py <nn> plan|generate`;
  - `export_shots.ts <Comp>`;
  - `render_frozen.sh <Comp> <outdir>`;
  - `regress.sh [--bless <Comp>]`;
  - `handrit_check.py --strict`;
  - `pipeline.json`.

- [ ] **Step 1: Write the failing tests.**
  - **mixkit:**
    - `mixkit.run(kafli01_mix.CH, tmp)` gives sha256 prefix `86e6763bc2302f3c`;
    - a +1.0 s words fixture makes `check_music` raise, naming the section;
    - a `Chapter` with `pause=None` and `loop=None` mixes a 3 s synthetic fixture without error;
    - an unknown cue id raises, naming it.
  - **render_chunks:**
    - (a) editing a file under `src/` after a run means the next run skips no chunk;
    - (b) with `KEEP=chunk-0`, only chunk-0 is reused;
    - (c) with numpy missing (a fake python on PATH), the run fails before rendering anything.
  - **mux_final:** a 29-frame picture with a 1 s wav fails, and no `.part` is left behind.
  - **render_frozen:**
    - it refuses on a dirty `src/`;
    - run in the background on `GlyphTest` (chunk 30) while `src/dev/GlyphTest.tsx` is edited in the main tree once
      the worktree exists, the decoded md5 still equals a reference render made before the edit;
    - `render.sha` equals HEAD, and the worktree is gone afterwards.
  - **regress:** blessed refs plus an unchanged tree give exit 0; a changed ref gives exit 1 and its name.
  - **handrit_check:**
    - K04 as committed fails `--strict`;
    - a 210-word fixture with one `...` passes;
    - `* ` bullets with URLs on continuation lines pass.
  - **voice:**
    - `pick` with an unknown pause word leaves `voice.wav`, `words.json` and `pick.json` byte-unchanged;
    - a simulated kill between mp3 and align leaves no final files, but does leave the raw JSON.
  - **tile_check:** a smooth dark gradient with stars is not tiled; the 9b tiled fixture still is.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.** Bless the refs from the current tree; renders are deterministic.
- [ ] **Step 4: Run everything.**
  - Run `npx vitest run && npx tsc --noEmit && python3 -m pytest -q` and all `tests/*.sh`.
  - Run `tools/regress.sh`.
  - Expected: all PASS. The Kafli 1 mix sha is unchanged, and Geysir and Kafli01 are byte-identical.
- [ ] **Step 5: Commit and push** ("Verkfæri fyrir alla kafla og lagfæringar eftir lokayfirferð").

