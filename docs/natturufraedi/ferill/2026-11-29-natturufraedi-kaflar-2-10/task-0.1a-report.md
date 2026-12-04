# Task 0.1a report: tooling for any chapter, and the pilot's final-review fixes (tools, audio, docs)

Status: DONE_WITH_CONCERNS (the concerns are interpretation choices, listed at the end; nothing is blocked).
Commit: `3840f17` "Verkfæri fyrir alla kafla og lagfæringar eftir lokayfirferð" on `claude/amazing-gauss-pxcxzh`.

## What I implemented

Paths are relative to `natturufraedi/`.

- **`pipeline.json`** `{ "fps": 30, "tail": 18, "maxTotal": 2700, "tempo": 1.12, "rate": 2.48 }` (review Minor 6).
  - Readers: `src/kaflar/kafli01/story.ts` (`TAIL = PIPELINE.tail`), `tools/voice.py` (FPS, TAIL, TEMPO, MAX_TOTAL),
    `tools/handrit_check.py` (rate, tail, 90 s limit), `audio/mixkit.py` (FPS).
  - Tests: `tests/kafli01.story.test.ts`, `tests/test_align_to_words.py`, `tests/test_voice.py` and
    `tests/test_handrit_check.py`.
- **`audio/mixkit.py`** (move 1). The engine of `kafli01_mix.py`, parameterised by
  `Chapter(nn, effects, music_sections, beds, pause, loop, root=ROOT)`.
  - Paths are properties built from `nn`: shots, words, voice, music, music.json, mix, sfx. `root` is a defaulted
    test seam.
  - `pause=None` means no music drop-out and no hush. `loop=None` means no loop.
  - The music fades out from `words[-1]` in both cases. For Kafli 1 that is the old `word:lið#0`, the same frame.
  - Unknown anchors raise `KeyError("no cue:<id> in shots.json")`. That includes a pause cue id.
  - `mix()` resolves every effect anchor before loading any audio.
  - `run(ch, out=None) -> str`.
  - `ensure_shots` passes the composition to the exporter. Its staleness sources now also include
    `src/kaflar/registry.ts` and `pipeline.json`.
- **`audio/kafli01_mix.py`** is now Chapter 1's data only.
  - The old table is split mechanically into `EFFECTS` (49 hits) and `BEDS` (13), with relative order kept. The engine
    sums each bus in list order, so the bytes are unchanged.
  - `music_sections` and `loop` come from its own record, `hljod/kafli01/music.json`.
  - It ends with `mixkit.run(CH, argv[1])`.
  - The mix is byte-identical: sha256 `86e6763bc2302f3c…`.
- **`tools/music.py <nn> plan|generate`** (move 9).
  - `plan(spec, meta, words)` builds the `composition_plan` from music.json's anchored sections. Each section is one
    chunk `"[name]"`, `duration_ms = round(frames to next anchor × 1000/30)`.
    - Top-level `positive_styles`/`negative_styles` are prepended to every chunk.
    - The last section is the `end` anchor.
  - The plan is refused (SystemExit naming the section) before any paid call when:
    - it does not start at frame 0;
    - it does not end at TOTAL;
    - anchors are out of order;
    - a chunk is outside the API's 3–120 s;
    - a chunk lacks "instrumental" or "vocals".
  - `generate`:
    - refuses a 3rd take;
    - logs `character_count` before the call, and after it (re-read every 15 s until it moves, because it lags about
      1 min);
    - writes `hljod/kafliNN/music-take-<k>.mp3` via `.part`;
    - records the take (file, sha256, song id, credits, duration, exact request) and each section's frame in
      music.json;
    - stops with BLOCKED if a take cost more than 10,000 credits.
  - The HTTP calls are `credits()` and `compose()`. They use the header `xi-api-key: proxy-injected`.
- **`tools/export_shots.ts <KafliNN> [out.json]`** with **`src/kaflar/registry.ts`** (move 2).
  - The registry is a static `REGISTRY: Record<comp, {SHOTS, TOTAL, XFADE, FLASHES, FPS, CUES}>`. It holds `Kafli01`
    now.
  - The default output is `out/<comp lowercased>/shots.json`.
  - An unknown or missing composition exits 2 and lists the known ones.
  - The output is byte-identical to the pre-change `out/kafli01/shots.json`.
- **`tools/render_chunks.sh`** (I1, Minor 2).
  - It writes `<outdir>/render.json` `{comp, total, chunk, src_hash}`.
    - `src_hash` is the sha256 of `sha256sum` lines over every file under `src/` and `public/` (minus `public/audio/`),
      `package-lock.json` and `pipeline.json`, sorted by path.
  - On a mismatch or a missing render.json, every chunk not named in `KEEP=chunk-0,chunk-300` is deleted, with a
    message. Then render.json is written for this run, so a killed run still resumes correctly.
  - A preflight checks ffprobe, ffmpeg and python3, and that numpy imports. It exits 2 before anything else.
  - `TILE_CHECK` is renamed `RENDER_CHUNKS_TILE_CHECK`.
- **`tools/tile_check.py`**.
  - Any exception at import exits 2 (Minor 2).
  - A frame whose best downward shift is under LIMIT but is not a sharp minimum is scored `inf`, so it is not tiled
    (9b M1). Not sharp means `min × SHARP(4) ≥ median` over the 60–140 px shifts.
  - Calibration, measured on the pilot's own `out/kafli01/picture-tiled.mp4`:
    - its 235 tiled frames have median/min ≥ 8.1 down and ≥ 10.1 across;
    - smooth starry skies are about 1.5–1.7.
  - Re-run on the real pictures: 235 tiled frames still found in `picture-tiled.mp4`, and 0 in the final
    `picture.mp4`.
- **`tools/mux_final.sh`** (I1, Minor 3).
  - It fails before muxing unless the wav is 48 kHz with exactly `frames × 1600` samples (ffprobe `nb_read_frames`
    and `duration_ts`).
  - A trap removes `<out>.part.mp4` however the script ends.
  - `.gitignore` adds `*.part.*`.
- **`tools/render_frozen.sh <Comp> <outdir> [chunk]`**.
  1. It refuses (exit 2) when `git status --porcelain -- src` is non-empty, tracked or untracked.
  2. It runs `git worktree add --detach /tmp/render-<Comp>-<sha> <sha>` and symlinks `node_modules`. A leftover
     worktree from a killed run is removed first.
  3. It runs `nice -n 10 bash tools/render_chunks.sh` inside the worktree, with `<outdir>` made absolute in the main
     tree.
  4. It writes `<outdir>/render.sha`. A trap removes and prunes the worktree on exit, including on INT/TERM.
- **`tools/regress.sh [--bless <Comp>]` + `tools/regress.txt`** (I2).
  - It renders each line's stills through bridge-stills at scale 0.5 into `out/regress/<Comp>/`.
  - It `cmp`s them with `tests/fixtures/regress/<Comp>/<frame>.jpg`.
  - It prints `CHANGED <Comp>/<frame>.jpg` with a PSNR for each changed still, and exits 1 naming them all. A missing
    reference counts as changed.
  - `--bless` of a composition not in the list exits 2.
  - Seams: `REGRESS_LIST`, `REGRESS_REFS`, `REGRESS_OUT`.
  - The references are committed (712 KB):
    - GeysirShort 100, 800, 1500: byte-identical to the pilot's `out/baseline/g_*.jpg`;
    - Kafli01 50, 360, 623, 905, 1376, 1797, 2147, 2470 (shot middles; see Concern 2).
  - Per Ruling 3, these replace `out/k1t5/sheet.jpg` as the pilot look reference.
- **`tools/handrit_check.py`** (I3, T3 #13).
  - `estimate(path) -> (seconds, words, pauses)` is `words/rate + tail/fps + 1.0 × pauses`. Per Ruling 1, pauses is
    the number of Skotlisti rows containing "spáhlé", not the Raddtexti's `...`.
  - `check(path, strict)` with `--strict` fails above `maxTotal/fps` = 90 s.
  - `* ` bullets are facts, and indented continuation lines join their bullet, including the URL.
  - The "(60–90 s)" text is gone. The OK line now reads e.g. "OK – 218 orð og 1 spáhlé, um 89.5 s". Without
    `--strict`, it appends a warning when the estimate is over 90 s.
  - `--strict handrit/*.md` today:
    - 01 and 05 pass;
    - 02 (90.3 s), 03, 04 (93.1 s), 06, 07, 08, 09 and 10 fail.
  - That is exactly the trims Task 0.2 expects (≤ 219 words with one pause).
- **`tools/voice.py`** (I3, Minor 1).
  - **`take`:**
    - runs `handrit_check --strict` before the API;
    - saves the raw response as `take-<n>.response.json` first;
    - writes the mp3 and align as `.part` files, renames both, then deletes the response.
    - **Retry:** a retry of the same take number finishes from the saved response, using the `narration.txt` that was
      sent, with no API call. A finished take is still never overwritten.
  - **`pick`:**
    - decodes into `voice.wav.part`;
    - resolves every `--pause-after` and checks `1800 ≤ TOTAL ≤ maxTotal` before any final file exists;
    - then writes `voice.mp3`, `words.json` and `pick.json` as `.part` files and renames all four;
    - removes the `.part` files on any failure.
  - `pick.json` records a words path outside the project as an absolute path. The old code crashed there.
- **`tests/test_mix_kafli01.py`** (Minor 12):
  - ported to the engine API;
  - the `mixed` fixture mixes into `tmp_path_factory`;
  - a new test asserts the production wav's mtime is unchanged.
- **`README.md`** is now the chapter runbook (Minor 10, 11). It has:
  - the steps from script to final with every command (script check, voice, world, timeline, sound/music, frozen
    render with KEEP, mux, QA, bless);
  - the toolchain versions: node 22.23.5, Remotion 4.0.484, three 0.170.0, TS 6.0.3, vitest 5.1.2, Python 3.13,
    numpy 2.5.3, Pillow 13.0.0, ffmpeg 6.1.1, Chromium 1243;
  - the Geysir files labelled as the frozen reference;
  - 1.5k characters per take.
- **Seed leftovers.**
  - `scripts/bridge-stills.mjs` defaults to `swangle`. Its header now documents the env; the Windows C:/D: notes are
    removed.
  - `package.json` and `package-lock.json` are renamed `natturufraedi`.

## Tests and results

All from `natturufraedi/` with the render env.

| Suite | Result |
|---|---|
| `npx vitest run` | 39/39 passed |
| `npx tsc --noEmit` | clean |
| `python3 -m pytest -q` | 105 passed (was 55 + mix tests) |
| `bash tests/test_render_chunks.sh` | PASS, 14 phases (3 new) |
| `bash tests/test_render_frozen.sh` | PASS |
| `bash tests/test_regress.sh` | PASS |
| `tools/regress.sh` | all 11 stills byte-identical |

Invariants:
- **Kafli 1 mix:** `mixkit.run(kafli01_mix.CH, tmp)` sha256 starts `86e6763bc2302f3c` (test_mixkit).
- **Production files:** `public/audio/kafli01-mix.wav` was never written (mtime 10:50:10, unchanged; sha unchanged).
- **shots.json:** `out/kafli01/shots.json` is byte-identical to a backup taken before any change. It was re-exported
  through the new registry because story.ts became newer.
- **Renders:** GeysirShort stills are byte-identical to the pilot baseline. All 8 Kafli01 stills are byte-identical to
  stills I rendered from the untouched tree (3868e52) before the first edit. Frame 360 is also byte-identical to
  `out/k1t5/s_360.jpg`.
- **Untouched:** `geysir-short/` (not in this checkout) and `final/kafli-01.mp4`.

## TDD evidence

RED, each command run before its implementation:

- **pipeline:**
  - Commands: `npx vitest run tests/kafli01.story.test.ts` and `pytest tests/test_align_to_words.py`.
  - Output: vitest "Test Files 1 failed … no tests" (the import of `../pipeline.json` failed); pytest
    `FileNotFoundError … FAILED test_words_json_is_the_script_word_for_word`.
  - Expected: the file did not exist yet.
- **mixkit:**
  - Command: `pytest tests/test_mixkit.py`.
  - Output: `ModuleNotFoundError: No module named 'mixkit'`.
  - Expected: the engine did not exist.
- **music:**
  - Command: `pytest tests/test_music.py`.
  - Output: collection error, no module `music`.
- **tile_check:**
  - Command: `pytest tests/test_tile_check.py`.
  - Output: `assert np.float64(1.7417…) >= 4.0` (the starry sky read as tiled), and `assert (1 == 2)` (a RuntimeError
    at `import numpy` exited 1, "tiled").
  - Expected: both are the review's faults.
- **mux_final:**
  - Command: `pytest tests/test_mux_final.py`.
  - Output: the 29-frame picture with a 1 s wav muxed fine (`assert 0 != 0`, "final.mp4: 916856 bytes"). A failing
    ffmpeg left `final.part.mp4` (`… / 'final.part.mp4').exists` True).
- **render_chunks** (new phases 11–13, run against the old script with `fail` non-fatal; logs in the scratchpad):
  - phase 11 (src edit): `RED: expected 'render chunk-0'`, `RED: expected 'render chunk-30'`,
    `RED: did not expect 'skip chunk'`;
  - phase 12 (KEEP): `RED: expected 'render chunk-30'`;
  - phase 13 (no numpy): the old script printed `render chunk-0 (frames 0-29)` and rendered it in full, then failed in
    the tile check. Lines: `RED: did not expect 'render chunk'`, `RED: something was rendered without numpy`. That is
    the review's exact cost.
- **render_frozen:**
  - First run, with the script absent: `FAIL: exit 127 on a dirty src/, not 2`.
  - Second run, with a mutant that runs render_chunks in the main tree instead of the worktree:
    `FAIL: the frozen render is not the committed GlyphTest (it picked up the edit)`. This proves phase 3 catches an
    unfrozen render.
- **regress:**
  - Command: the test with the script absent.
  - Output: `bash: tools/regress.sh: No such file or directory`, then `FAIL: bless failed`.
- **handrit_check:**
  - Output: `9 failed, 32 passed` (constants, estimate, K04 strict, K01 strict, 210/219-word strict, cap message,
    `* ` bullets with URL continuation, `* ` bullet without URL).
  - Note: `[220-False]` passed on the old code only because `--strict` was read as a missing file.
- **voice:**
  - Output: `6 failed, 5 passed`:
    - `MAX_TOTAL` missing;
    - "a paid API call was made" (no strict check before tts);
    - `take-1.mp3` existed after the kill;
    - pick overwrote `voice.wav` before resolving `nope#0`;
    - pick crashed after writing (path outside the project).

GREEN:
- `python3 -m pytest -q` → `105 passed in 54.25s`
- `npx vitest run` → `Tests 39 passed (39)`
- `npx tsc --noEmit` → clean
- `bash tests/test_render_chunks.sh` → `PASS test_render_chunks`
- `bash tests/test_render_frozen.sh` → `PASS test_render_frozen`
- `bash tests/test_regress.sh` → `PASS test_regress`
- `tools/regress.sh` → `regress: all 11 stills byte-identical`
- Re-run on the committed, clean tree (3840f17) before the push: test_regress, test_render_chunks and
  test_render_frozen all exit 0 with PASS, and `tools/regress.sh` exits 0, all 11 byte-identical. Pushed to
  `origin/claude/amazing-gauss-pxcxzh`.

## Files changed

New:
- `pipeline.json`
- `audio/mixkit.py`
- `tools/music.py`
- `tools/render_frozen.sh`
- `tools/regress.sh`
- `tools/regress.txt`
- `src/kaflar/registry.ts`
- `tests/test_mixkit.py`
- `tests/test_music.py`
- `tests/test_render_frozen.sh`
- `tests/test_regress.sh`
- `tests/fixtures/regress/GeysirShort/{100,800,1500}.jpg`
- `tests/fixtures/regress/Kafli01/{50,360,623,905,1376,1797,2147,2470}.jpg`

Modified:
- `audio/kafli01_mix.py`
- `tools/export_shots.ts`
- `tools/render_chunks.sh`
- `tools/tile_check.py`
- `tools/mux_final.sh`
- `tools/handrit_check.py`
- `tools/voice.py`
- `src/kaflar/kafli01/story.ts` (TAIL only)
- `scripts/bridge-stills.mjs`
- `package.json`
- `package-lock.json`
- `.gitignore`
- `README.md`
- `tests/kafli01.story.test.ts`
- `tests/test_align_to_words.py`
- `tests/test_handrit_check.py`
- `tests/test_mix_kafli01.py`
- `tests/test_mux_final.py`
- `tests/test_render_chunks.sh`
- `tests/test_tile_check.py`
- `tests/test_voice.py`

## Self-review findings (fixed before committing)

- **`take`'s resume path:** it re-derived the narration from the script, which may have been edited after the paid
  call. Now it uses the `narration.txt` written just before the call and skips the strict check.
- **`voice.py` usage text:** the slice was one line short after the Usage block grew.
- **Test header:** `test_render_chunks.sh` named the wrong phases after renumbering.
- **Stray file:** a `pip download` left a wheel in the project; it was removed and not committed.

## Concerns and interpretation choices

1. **`Chapter.music_sections`.** The brief gives no shape. I made it the list of `{name, at, frame}` that
   `check_music` compares with the picture.
   - Kafli 1 passes its record's `sections`, and its `loop` comes from the record's `callback_loop`.
   - For chapters 2–10, `hljod/kafliNN/music.json` is both the hand-written plan (sections with styles, per
     `music.py`'s docstring) and the generation record; `generate` fills in the frames and takes.
   - So `kafliNN_mix.py` passes `mixkit.music_record("NN")["sections"]`.
   - Kafli 1's music.json predates this format: it has no styles. So `music.py 01 plan` refuses it.
   - `test_music.py` instead rebuilds take 2's exact request from a spec made from that record.
2. **Kafli01 shot 5's still is frame 360, not its middle 347.** Frame 347 is the planned white BÚMM flash (FLASHES 347–351). It rendered as a 3.8 KB all-white jpg, useless as a regression still or as the Ruling 3 look reference. 360 is mid-shot after the flash and is the pilot's own `k1t5/s_360`. This is noted in `regress.txt`.
3. **`src_hash` also covers `pipeline.json`.** It is beyond the brief's list, but `story.ts` now imports it.
4. **`render_chunks.sh` deletes stale chunks.** On a render.json mismatch, every chunk not in `KEEP` is deleted.
   - That is safe, but costly if KEEP is forgotten.
   - The existing `out/kafli01/` has no render.json, so re-running into it without `KEEP=…` re-renders all 9 chunks.
5. **Music level.** `MUSIC_DB`/`DUCK_DB` stay module constants in mixkit, as in the pilot.
   - A chapter whose music file is much louder or quieter would need a per-chapter level: a new Chapter field.
   - `test_mixkit`'s sha test would guard Kafli 1 through that change.
6. **`tile_check` sharpness is required of the downward curve only.** A tiled but horizontally uniform frame, such as
   a plain gradient sky, has a flat across curve, so requiring both would miss it.
7. **`music.py generate` saves takes to `hljod/kafliNN/music-take-<k>.mp3`.** Using one is a manual step, documented
   in the runbook and the script: `git mv` the take to `public/audio/music/kafliNN.mp3`, then set "chosen" and the
   take's "file" in music.json. Tested: plan, its refusals, the 3rd-take refusal, and one mocked generate with no API
   call. I added the mocked happy path because otherwise the first real (paid) run would be its first execution.
8. **`take-<n>.response.json`** (about 2 MB) exists only after a crash and is not git-ignored. Do not commit it; the
   retry consumes it.
9. **For Task 0.1b:** `out/kafli01/shots.json` is not committed. I compared it against a backup. 0.1b's "byte-identical
   to the committed shots.json" has no committed file to compare against unless one is added as a fixture.
10. **`test_render_frozen.sh` needs a clean `src/`.**
    - Before committing, I ran it with my two `src/` changes stashed (`git stash -u -- src`, then restored and verified
      with `cmp` against backups).
    - After the commit, I ran it again on the clean committed tree.

## Fix round 1

Commit: `de1e7aa` "Verkfæri: lagfæringar eftir yfirferð (0.1a)", pushed. Paths are relative to `natturufraedi/`.

### What changed

**IMPORTANT 1: a TERM now stops a frozen render at once, and a folder or worktree is never shared.**
- First I checked the process tree. node runs remotion, but the chrome it starts runs detached, in its own session
  (pgid = sid = chrome's pid), and its crashpad handlers are reparented to init.
- A TERM to the render's process group made node close chrome: nothing was left after 3 s.
- `tools/render_frozen.sh`:
  - `render_chunks.sh` now runs as its own process group (`set -m`, `< /dev/null`) in the background, and the script
    `wait`s on it. The INT/TERM trap `stop()`:
    1. collects the job and every descendant by ppid, chrome included;
    2. sends TERM to the group and to each process;
    3. waits up to 10 s (zombies count as gone), then sends KILL;
    4. reaps the job, and exits 130. The EXIT trap then removes and prunes the worktree.
  - Refusals, all exit 2 and all before anything is touched:
    - the outdir is busy (`flock -n <outdir>/.render.lock true`);
    - the same commit is being rendered: a lock on `/tmp/render-<Comp>-<sha>.lock`, held on fd 8 by the script and,
      by inheritance, by the render under it. So even if render_frozen itself is SIGKILLed, a same-sha relaunch is
      refused while its render lives, instead of deleting that worktree.
- `tools/render_chunks.sh`:
  - It holds `flock -n` on `<outdir>/.render.lock` from just after the preflight to the end, inherited by its children.
    A second render into the folder exits 2 with "another render is writing into <outdir>", before `remotion
    compositions`.
  - `.gitignore` adds `.render.lock`.

**Minors:**
- **M1:**
  - `remotion.config.ts` is now among the `src_hash` inputs.
  - render.json has a `flags` key, `{codec, crf, gl, concurrency, timeout}`, and it is part of the match key.
  - The render command uses the same variables.
- **M2:** the dirty check is `git status --porcelain --untracked-files=all -- src public ':(exclude)public/audio'
  package-lock.json pipeline.json remotion.config.ts`.
- **M3:**
  - `<outdir>/render.sha` is removed at start, after the refusal checks.
  - `git worktree prune` now runs unconditionally before the leftover check and `git worktree add`.
- **M4:** the README's after-fix command is
  `KEEP=chunk-0,chunk-300 setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > … &`. The README also explains
  TERM and the one-render-per-folder rule.
- **M5:** `regress.sh` exits 2 when the list is missing, or when there are 0 stills to compare outside `--bless`.
- **M6:** music.json and `music.py`.
  - **Pending record:** `generate` writes a pending take to music.json before `compose()`. It holds `take`,
    `pending: true`, `generated_at`, `credits_before`, `sections` and `request`. On success the record is completed;
    on failure it stays, with a message.
  - **3rd-take guard:** it counts pending takes too, and the message says how many are pending.
  - **Frames per take:** each take keeps its own `sections` `[{name, at, frame}]`, and the top-level plan is no longer
    written to.
  - **`chosen`:** a take number, set by a person. `mixkit.chosen_take(nn)` returns the chosen take. It refuses a
    missing choice, or a pending one.
  - **Kafli 1:**
    - `kafli01_mix.py` uses `chosen_take("01")["sections"]`;
    - `hljod/kafli01/music.json` is migrated: each take gets the sections and frames both were made on, the frames
      leave the top-level sections, and `"chosen": 2` replaces the old descriptive string;
    - its mix sha is still `86e6763bc2302f3c` (the test_mixkit sha test passed).
- **M7:** `voice.py take` logs `character_count before/after` around the paid `tts` call.
  - The shared helpers moved to the new `tools/elevenlabs.py`: `API`, `HEADERS`, `request`, `credits` and
    `credits_after(before, read)`. voice.py and music.py import them instead of duplicating them. The tests patch
    `voice.credits` / `music.credits`, which are looked up at call time.
- **M8:**
  - `take-<n>.response.json` is now `{"text", "credits_before", "response"}`, and the resume path uses its `text`.
  - `.gitignore` adds `hljod/*/take-*.response.json`.
- **M9:**
  - New `test_the_music_fades_out_from_the_last_word`. It checks `music_track` alone: full level at 1.1 s, half level
    at 2.1 s (before the last 30 frames), and an earlier last word moves the fade.
  - `test_tile_check`'s sky test is parametrised lossless / default-libx264 (`_video(..., lossless=False)`).
- **M10:**
  - `voice.total_frames(words) = floor(round(end, 3) × fps + 0.5) + tail`. At 88.55 s it gives 2657 + 18; Python's
    `round` gave 2656.
  - `src/shared/timing.ts` reads the last caption's tail from `pipeline.json`. A vitest test asserts the contract, and
    regress stays byte-identical.

### RED (before each fix; full logs in the scratchpad `red/fix1_*`)
- **IMPORTANT 1, TERM deferral.**
  - Run: the old `render_frozen.sh` on GlyphTest, TERM sent 3 s after `render chunk-0`.
  - Result: `old render_frozen exit 130 after 12 s`. `render chunk-30 (frames 30-59)` and
    `picture.mp4: 60 frames = GlyphTest TOTAL` both happened after the TERM.
  - Phase 4 against the old scripts (a harness with non-fatal `fail`):
    - `RED: a second render into the same folder was not refused (exit 0)`;
    - `RED: the second render's refusal gives no reason`;
    - `RED: a second frozen render of the same commit was not refused (exit 0)`;
    - `RED: the second frozen render removed the running render's worktree`;
    - `RED: a stale render.sha was kept while a new render runs`;
    - `RED: exit 1 after TERM, not 130` (the relaunch had pulled its worktree away);
    - `RED: render.sha was written for a stopped render`.
- **M1 and the lock** (test_render_chunks phases 1, 14–16 against the old script):
  - `RED: render.json is not {comp, total, chunk, src_hash, flags}`;
  - phase 14 (config edit): `RED: expected 'render.json does not match'` and `'render chunk-30'`;
  - phase 15 (crf 20): the same two, plus `RED: render.json does not record this run's flags`;
  - phase 16 (lock): `RED: exit 0 into a locked folder`, `RED: expected 'another render'`,
    `RED: did not expect 'frames, chunks of'`.
- **M2** (phase 1, old script):
  - `RED: exit 0 with an untracked file in public/, not 2`, with "something was rendered";
  - the same for an edited pipeline.json.
- **M3** (phase 3, old script, with a worktree registered but gone from /tmp):
  - `RED: the worktree never appeared`, `RED: render_frozen.sh exited 128`, `RED: the worktree is still registered`.
- **M5** (old regress.sh):
  - `RED: an empty list did not exit 2`, `RED: expected 'no stills'`, `RED: a missing list did not exit 2`.
- **M6:**
  - `ERROR tests/test_music.py - KeyError: 'sections'` (no per-take sections);
  - `AttributeError: module 'mixkit' has no attribute 'chosen_take'`;
  - `StopIteration` in the Kafli 1 sections test (no `chosen` take).
- **M7, M8, M10:** `4 failed`:
  - `voice` had no `credits`, in both the strict test and the kill/resume test;
  - no `total_frames`;
  - `git check-ignore` returned 1 for a response file.
- **M9:** both tests passed at once, because the behaviour was already right. Mutants show that they bite:
  - with the `words[-1]` fade removed from `music_track`:
    `AssertionError: assert 0.1343… == 0.0672… ± 0.0034` (no fade before the last 30 frames);
  - with `SHARP = 0`: the starry sky scores `1.74 >= 4.0` → tiled, in both the lossless and the h264-default case.
- **M10 timing.ts:** a pure refactor. 18 equals `pipeline.tail`, so no RED is possible without a test-only parameter,
  which I did not add. The evidence is regress byte-identity.

### GREEN
- **Commands:** `npx vitest run` and `npx tsc --noEmit`; `python3 -m pytest -q`; `tools/regress.sh`; then
  `bash tests/test_regress.sh` and `bash tests/test_render_chunks.sh` before the commit, and
  `bash tests/test_render_frozen.sh` on the committed tree de1e7aa.
- **Results:**
  - `Tests 40 passed (40)`, TSC clean;
  - `111 passed in 54.33s`;
  - `regress: all 11 stills byte-identical`;
  - `PASS test_regress` (5 phases) and `PASS test_render_chunks` (17 phases);
  - `PASS test_render_frozen` (4 phases). Its log shows:
    - `render_chunks: another render is writing into …/killed (it holds .render.lock there)`;
    - `render_frozen: GlyphTest at de1e7aa… is being rendered already (it holds /tmp/render-GlyphTest-de1e7aa….lock)`;
    - `render_frozen: stopped; the worktree is removed and no render.sha is written`.
  - The test asserted:
    - the script exited within 10 s, with code 130;
    - no process with the outdir in its command line, and no new chrome pids;
    - the worktree gone and unregistered;
    - no new file after 5 s;
    - the folder lock free.
- **Why the frozen test ran after the commit:** before the commit, phase 4 could not pass, because `render_frozen.sh`
  runs the worktree's, i.e. HEAD's, `render_chunks.sh`. That is intended: a frozen render also uses frozen tools. So I
  committed, ran it on the clean committed tree, and pushed only after it passed.
- **Invariants:**
  - the Kafli 1 mix sha is `86e6763bc2302f3c` (test_mixkit);
  - `public/audio/kafli01-mix.wav` was not written (mtime 10:50:10);
  - `out/kafli01/shots.json` is byte-identical to the original backup;
  - regress is byte-identical;
  - no paid API calls (all ElevenLabs functions mocked); no leftover processes or worktrees.

### Notes
- `render_frozen.sh` runs the committed `render_chunks.sh` from the worktree. A change to render_chunks therefore
  only reaches frozen renders once it is committed.
- **Music choice is still manual.** After `generate`: `git mv` the take to `public/audio/music/kafliNN.mp3`, then set
  that take's `"file"` and `"chosen": <k>` in music.json (README step 5, and the script prints it).
- **Removed from this round's diff:** an extra `captionChunks` parameter I had added only for a RED. It changed a
  shared API purely for a test.
