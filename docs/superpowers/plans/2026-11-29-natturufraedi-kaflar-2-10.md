# Náttúrufræði shorts – chapters 2–10: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nine more finished 60–90 s vertical Icelandic science shorts (Kafli 02–10), made the way the approved pilot
`final/kafli-01.mp4` was made and matching its look.

**Architecture:**
- Each chapter is a folder `src/kaflar/kafliNN/`, a composition `KafliNN`, a voice folder `hljod/kafliNN/`, a mix
  `audio/kafliNN_mix.py` and a final file `final/kafli-NN.mp4`.
- Tasks 0.1a/0.1b first turn the pilot's chapter-named tools into chapter-agnostic ones and move the shared film, timeline, camera and board code into `src/shared/`.
- A set that a later chapter reuses lives in `src/shared/sets/` (`herbergi`, `eldhus`, `himinn`). The Heimaey world
  is imported from `kaflar/kafli01/` through an explicit API.
- Final renders run from a frozen git worktree, so building chapter N+1 overlaps rendering chapter N.

**Tech Stack:**
- Remotion 4.0.484, three 0.170, @react-three/fiber 9, TypeScript, vitest
- Python 3 (numpy, pytest, PIL), ffmpeg
- ElevenLabs API: TTS `eleven_v4`, Scribe STT, Music

**Spec:** `docs/superpowers/specs/2026-11-27-natturufraedi-myndbond-design.md` (§5 item 4, §6, §7, §9).
The pilot plan `docs/superpowers/plans/2026-11-27-natturufraedi-myndbond.md` is the worked example for every recipe
step below. Its Tasks 5–9 and the code they produced in `src/kaflar/kafli01/` are the reference implementation.

## Global Constraints

Everything in the pilot plan's Global Constraints still holds. These lines restate or add to it:

- **Format:** 1080×1920, 30 fps, 60–90 s per chapter, so `1800 ≤ TOTAL ≤ 2700`. `TOTAL = frameOf(last word end) + 18`.
- **Narrator:**
  - voice `vuKNwSXHmXUQ2BKzoJCH`, model `eleven_v4`, `language_code: "is"`, speed 1.0, then `atempo=1.12`;
  - one prediction pause of about 1.0 s, spliced after the chapter's "Hvað heldurðu …?" question with
    `voice.py pick --pause-after`.
- **Measured speaking rate:** 218 words gave 2674 frames, pause included. A Raddtexti above 218 words is trimmed
  before its first take. Cut whole clauses, never facts the Skotlisti shows on a board.
- **Look:**
  - The bar is the pilot: every shot scores ≥ 7/10 from the controller's look reviewer (pilot Rulings 12/23).
  - Reference frames: `out/k1t5/sheet.jpg`, `out/baseline/g_*.jpg`, and the user's reference sheet
    `/tmp/claude-0/-home-user-helgimestariii/2dbc3185-b2f5-5cbe-b009-028c92dcd458/images/1.webp`.
  - At most 3 look rounds per task.
  - **Daylight look rules (Task 0.3), for every daylight world:**
    - opt into the daylight pack;
    - simplify with DOF, not with fog;
    - haze = horizon colour, never white, ≤ 10 % of the frame;
    - texture budget: ground is 2–3 broad tones plus sparse accents; macro α ≤ 0.15; ink rims only on near-lens detail;
    - the subject takes ≥ 25–30 % of the frame height in every non-aerial outdoor shot;
    - the outdoor key is `sunAz` ±(100–130), `sunEl` 22–32, so lens-facing faces are lit; aerials over flat land use a low key
      (`sunEl` 14–18).
    - How to opt in (`src/shared/look/`): outdoor shots take a `DAYLIGHT` light (`clearday`, `warmday`, or `mist` for a
      weather shot); the world passes its `scene` to `applyLook` (the light's ink fog reaches the ink pass) and gives
      each set a fog far at its horizon; ground materials use `withMacro(…, { fade })` with a macro painted by
      `budgetMacroTex` (the sandur kit: `daylight: <fade>`); every outdoor shot's lens key is `daylightDof(…)`.
- **No silent regressions:**
  - Shared-kit and shared-set changes are opt-in.
  - `tools/regress.sh` (Task 0.1a; committed refs in `tests/fixtures/regress/`) must report every finished chapter,
    and `GeysirShort`, byte-identical before every commit that touches `src/shared/` or another chapter's folder.
  - Move code, never copy it. A chapter builds on `ChapterFilm`, `applyLook`, `camera`, `timeline`, `board.tsx` and
    `mixkit` (Task 0.1b). A helper a second chapter needs moves to `src/shared/` on that first reuse.
  - Material and texture cache keys are prefixed per chapter (`kNN:`).
- **Captions and overlays:**
  - the shared `Captions`/`Slam`/`Burst`/`Stamp`/`Badge`/`Tag`/`Arrow`/`PenPic`;
  - caption top 1390 on 3D shots and 1610 on boards;
  - every reaction lands 0–3 frames before its word;
  - only terms the narrator says appear on screen.
- **Mix:**
  - 48 kHz; sample count exactly `round(TOTAL/30*48000)`;
  - −14 ± 1 LUFS; ≤ −1.0 dBTP;
  - byte-deterministic;
  - music and SFX exactly 0 through the pause window.
- **Render:**
  - `tools/render_chunks.sh`: chunks ≤ 300 frames, 1 tab, 240 s frame timeout, tile check;
  - finals via `tools/mux_final.sh` (CRF 22, AAC 192k, faststart, < 50 MB);
  - `REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp`.
- **ElevenLabs budget:**
  - at most 3 voice takes and 2 music generations per chapter;
  - log `character_count` (`GET /v1/user/subscription`) before and after every paid call;
  - stop (BLOCKED) if one call costs more than 10,000 credits;
  - header `xi-api-key: proxy-injected`;
  - the quota resets 2026-11-30 14:57 UTC.
- **Repo:**
  - branch `claude/amazing-gauss-pxcxzh`; commit and push at the end of every task;
  - never edit `geysir-short/`;
  - no file over 50 MB; never commit `out/`, `node_modules/` or `public/audio/*-mix.wav`;
  - commit messages in Icelandic, like the pilot's.
- **Chapter 9 tone (spec §6):** everyone always fully clothed; no body shown except the height mark and a head in
  profile.
- **User gates:**
  - **(c2)**: all nine narrations by ear, sent together after Task 0.2. Chapter N's timeline task (N.2) waits for the
    user's yes on that chapter. World tasks (N.1) do not wait.
  - Each finished chapter is sent to the user as it lands. This is non-blocking: notes on a delivered chapter become a
    fix task before the series ends.

## Review Focus

1. **A shared change for chapter N silently alters a finished chapter**, for example a reused `herbergi` lit for
   December changing Chapter 3's October room. Expected: every finished chapter's key stills stay byte-identical.
   The test is `tools/regress.sh` (Task 0.1a), run in every N.1 and N.2 task.
2. **A narration that comes out over 90 s once the pause is spliced in.** Expected: caught before gate (c2), not at
   render time. The test is the per-chapter `TOTAL ≤ 2700` assertion in Task 0.2.
3. **A final render that picks up half-edited code**, because Remotion re-bundles each chunk while the next chapter is
   being built in the same tree. Expected: the render uses exactly the committed sha. The test is the frozen-worktree
   phase in Task 0.1a.
4. **Long new Icelandic compounds**, such as `GRÓÐURHÚSAÁHRIF`, `LJÓSTILLÍFUN` and `KYNÞROSKASKEIÐIÐ`, in captions and
   slams. Expected: they shrink to fit 1000 px. The test is `captionsFit` (Task 0.1b), called in every N.2.
5. **A re-voice after the music was generated.** Expected: `check_music` fails loudly and names the moved section; it
   never mixes music against stale boundaries. The test is in Task 0.1a (mixkit).
   The same applies to stale render chunks and a stale mix wav at mux time: the `render.json` and sample-count tests
   in Task 0.1a.

---

## Chapter recipe

Every chapter N (02–10) runs four tasks, N.1–N.4. Each chapter's task section below gives only that chapter's
parameters. The steps are here.

### Recipe W: world, sets, cast, lights (task N.1)

**Files:**
- Create `src/kaflar/kafliNN/{KafliNN.tsx, world.ts, build.ts, cast.ts, story.ts}`, plus a `geo.ts` when the world
  has a layout contract.
  - `KafliNN.tsx` is a `ChapterFilm` wrapper; `world.ts` lights through `applyLook`.
  - Register the chapter in `src/kaflar/registry.ts`.
- Create reusable sets in `src/shared/sets/<set>.ts` as `build<Set>(opts): THREE.Group` with option objects
  (season, time of day, props), never edits for a later chapter.
- Modify `src/Root.tsx` to register `KafliNN`.
- New light presets go in `shared/look/lights.ts` and `grade.ts` (opt-in), with a test.
- Test: `tests/kafliNN.world.test.ts`.

**Interfaces:**
- Produces `World.update(id, f, cam, scene)` (the pilot's contract) and the chapter's scene ids from its Skotlisti.
- Until N.2, `story.ts` is a sampler: one 20-frame shot per 3D scene, with its light.

- [ ] **Step 1: Write the failing test.**
  - Sampler `SHOTS` are contiguous from 0 to `TOTAL`.
  - Every 3D scene id in the chapter's Skotlisti appears in `SHOTS`, and `is3D` is true for it.
  - Every new set builder is deterministic for a fixed seed.
- [ ] **Step 2: Run it.** Run `npx vitest run tests/kafliNN.world.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the sets, world, cast use and lights from the chapter's parameters. Follow the Skotlisti
  ("Á skjá" and "Persóna – tilfinning") of `handrit/kafli-NN.md`.
- [ ] **Step 4: Run the tests and the typecheck.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5: Render the stills and run the regression check.**
  - Render one still per scene at scale 0.5 into `out/kNNw/` and make a sheet with `scripts/sbs_sheet.py`.
  - Run `python3 tools/still_check.py out/kNNw/*.jpg`. Expected: exit 0.
  - Run `tools/regress.sh`. Expected: all byte-identical.
- [ ] **Step 6: Commit and push** ("Kafli NN: heimur, persónur og ljós"). The task reviewer scores the stills /10
  per scene.

### Recipe T: timeline, cues, overlays, boards (task N.2; needs gate (c2) for chapter N)

**Files:**
- Modify `src/kaflar/kafliNN/story.ts` (the real timeline, `build(words)`).
- Create `cues.ts`, `Overlays.tsx`, and `boards/*.tsx` (one file per board family, each ≤ 400 lines).
- Test: `tests/kafliNN.story.test.ts`.
- Output: `out/kafliNN/shots.json` via `npx tsx tools/export_shots.ts KafliNN`.

**Interfaces:**
- Consumes `src/kaflar/kafliNN/words.json` (Task 0.2) and the pilot's `timing.ts`.
- Produces `SHOTS`, `TOTAL`, `XFADE`, `FLASHES` and `CUES` (the pilot's `Cue` type), plus `shots.json` for N.3 and
  N.4.

- [ ] **Step 1: Write the failing tests.** These are pilot Task 7's tests with chapter N's values, using
  `tests/helpers/chapter.ts` (`shiftedFixture`, `anchorsMatchSnapshot`, `captionsFit`):
  - contiguity and `1800 ≤ TOTAL ≤ 2700`;
  - cue `0 ≤ lead ≤ 3`;
  - scenes within the set;
  - board caption top 1610;
  - the shifted fixture: +1.0 s moves every word-anchored boundary and cue by exactly +30 frames.
  Plus:
  - **Pause:** the `HVAÐ HELDURÐU?` caption holds through the spliced pause, and the reveal lands on the first word
    after it.
  - **Caption fit:** for every caption chunk and slam text, `captionSize(t) * 0.62 * t.length ≤ 1000`, or the slam's
    own size rule fits 1000 px.
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Use `shared/camera.ts`, `shared/timeline.ts` and `shared/overlays/board.tsx`. The board style follows
    `kafli01/boards.tsx`.
  - Every boundary comes from `wordAt`/`frameOf`.
  - Commit the anchor snapshot.
- [ ] **Step 4: Run the tests and the typecheck.** Expected: PASS.
- [ ] **Step 5: Render the stills and run the regression check.**
  - Render a mid-shot still of every shot at scale 0.5 into `out/kNNt/`, then make a sheet. Run `still_check.py`.
    Expected: exit 0.
  - Fix any caption or slam covering a face or a board label.
  - Run `tools/regress.sh`. Expected: identical.
- [ ] **Step 6: Export the shots, then commit and push** ("Kafli NN: tímalína, yfirlag og skýringarspjöld").
  The task reviewer scores every shot /10. The bar is ≥ 7.

### Recipe S: sound (task N.3)

**Files:**
- `public/audio/music/kafliNN.mp3`.
- `hljod/kafliNN/music.json`: the composition plan and the section boundaries it was made for.
- `audio/kafliNN_mix.py`: chapter data only (a `mixkit.Chapter`: effects table, music sections, beds, pause pair) on
  `audio/mixkit.py`.
- New SFX, recorded in `audio-manifest.json` and `FREESOUND-CREDITS.md` (CC0 Freesound HQ previews).
- Test: `tests/test_mix_kafliNN.py`.

- [ ] **Step 1: Write the failing test.** These are pilot Task 8's assertions with chapter N's paths:
  - 48 kHz and the exact sample count;
  - −14 ± 1 LUFS and ≤ −1.0 dBTP, via `ffmpeg ebur128=peak=true`;
  - a byte-identical second run;
  - music and SFX exactly 0 in the pause window;
  - every SFX anchored to a cue id or word that exists;
  - `check_music` passes against `shots.json`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Generate the music.**
  - Write `hljod/kafliNN/music.json` (sections anchored to shot and word ids, in the chapter's music mood).
  - Run `python3 tools/music.py NN generate`. Instrumental only; at most 2 generations; the credits are logged.
- [ ] **Step 4: Write the mix.**
  - Choose the SFX and write `kafliNN_mix.py`.
  - Duck the music under the voice; drop it out through the pause; let it "skipta um gír" at the Skotlisti's marked
    shot.
- [ ] **Step 5: Run the test.** Expected: PASS. Write `out/kafliNN/mix-preview.mp3`.
- [ ] **Step 6: Commit and push** (no wav), with the message "Kafli NN: hljóð".

### Recipe R: final render, QA, delivery (task N.4)

The **controller** (not an implementer) starts the render as soon as N.3 is committed:
`setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > out/kafliNN/render.log 2>&1 &`.
It then watches the render with Monitor and may dispatch chapter N+1's N.1 meanwhile. N.4 is dispatched when the
render is done and no implementer is running.

- [ ] **Step 1: Check the picture.** `out/kafliNN/picture.mp4` has `TOTAL` frames, and `tools/tile_check.py` is clean
  on every chunk.
- [ ] **Step 2: Mux and measure.**
  - Run `python3 audio/kafliNN_mix.py`.
  - Run `tools/mux_final.sh out/kafliNN/picture.mp4 public/audio/kafliNN-mix.wav final/kafli-NN.mp4`.
  - Expected: under 50 MB; ffprobe shows 2 streams of equal duration and `TOTAL` frames.
- [ ] **Step 3: Run QA.**
  - Run `python3 scripts/short_qa.py final/kafli-NN.mp4 out/kafliNN/qa out/kafliNN/shots.json`.
  - Expected: no unplanned black, white, frozen or pop frames; −14 ± 1 LUFS; ≤ −1.0 dBTP.
  - Make a final-frame sheet and compare it with the N.2 stills.
  - Spot-check the motion at every crossfade, flash and camera whip.
- [ ] **Step 4: Fix any defect.**
  - Fix it in `kafliNN/` only.
  - Re-render only the affected chunks (delete them, then re-run `render_chunks.sh` in the foreground), re-mux and
    re-run QA.
- [ ] **Step 5: Bless and commit.**
  - Add `KafliNN <frame> <frame>` (one 3D shot, one board) to `tools/regress.txt` and run
    `tools/regress.sh --bless KafliNN`.
  - Commit and push `final/kafli-NN.mp4`, `regress.txt` and `tests/fixtures/regress/KafliNN/` ("Kafli NN:
    lokaútgáfa"). The controller sends the MP4 to the user.

---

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

### Task 0.3: Daylight pack (shared, opt-in) — added after Kafli 02/03 world reviews

The daylight worlds have no simplification layer (`.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-3.1-review-1.md`,
"Daylight pattern"). The pilot simplifies with darkness; Geysir does it with DOF and smooth, saturated ground. Chapters
2–10 are mostly daylight, so this is a shared fix. Everything is opt-in: Kafli01 and Geysir never opt in, and
`tools/regress.sh` stays byte-identical.

**Files:** `src/shared/look/macro.ts`, `ink.ts`, `lights.ts`, `grade.ts` and `rig.ts`; `src/kaflar/kafli02/*` and
`kafli03/*` (opt in); `tests/daylight.test.ts`; this plan's Look rules.

- [ ] **Step 1: Write the failing tests.**
  - `withMacro({fade})` returns a material whose micro and macro contribution reaches the mean colour beyond `far`.
  - `InkPass` reads `inkFog` per frame. The default 0.3 leaves the current output unchanged.
  - For every daylight preset, fog colour equals the sky's horizon stop. Its luminance ≤ 0.8 and saturation ≥ 0.15.
  - Kafli 02/03 outdoor sampler shots have `cInf` 6–10, and aerials about 6.
  - The new daylight presets keep the key near-neutral (|r − b| ≤ 0.08), and shade is lifted to ≥ [0.40, 0.40, 0.48].
- [ ] **Step 2: Run them.** Expected: FAIL.
- [ ] **Step 3: Implement the pack.**
  1. **Ground detail fade.** Add `fade?: { micro: [near, far]; macro: [near, far] }` (for example 25 → 60 m and 600 m → 2 km). Distant ground becomes smooth tone.
  2. **Ink fog per light.** Add `LightPreset.inkFog?` (daylight about 0.85, mist 1.0), plus per-frame `fadeNear`/`fadeFar` via `scene.userData.ink`. The default stays 0.3.
  3. **Haze rule.**
     - Fog uses the horizon sky stop: a mid-saturated blue, never white.
     - Full fog only at the horizon, except in mist shots.
     - The haze band takes ≤ 10 % of the frame.
  4. **DOF by default outdoors.** Every non-aerial outdoor shot gets `cInf` 6–10 focused on its subject; aerials get a tilt-shift look with `cInf` about 6.
  5. **Daylight palette.**
     - A near-neutral key, with the warmth in the grade highlights.
     - Cool-grey and true-green albedos.
     - Lifted shade.
     - A per-shot low key (el 14–18) for aerials over flat land.
  6. **Opt-in and cleanup.** Opt Kafli 02 and 03 in. Kafli 03's row-1 mist wall is replaced by ink fog.
- [ ] **Step 4: Run the tests and regress.** Run all suites and `tools/regress.sh` (11 identical; keep the outputs).
  Re-render every `out/k2w/` and `out/k3w/` still and its sheet. Expected: PASS, and Geysir and Kafli01 byte-identical.
- [ ] **Step 5: Commit and push** ("Dagsbirtupakki: einföldun í dagsljósi (sameiginlegt, val)"). The task reviewer
  re-scores the Kafli 02 and 03 stills.

### Task 0.2: Narration for chapters 2–10 → USER GATE (c2)

**Files:**
- Modify `handrit/kafli-NN.md` (Raddtexti trims only, with the Handrit and Skotlisti rows kept in step).
- Create `hljod/kafliNN/{narration.txt, take-*.mp3, take-*.align.json, voice.wav, voice.mp3, pick.json}` and
  `src/kaflar/kafliNN/words.json` for NN = 02…10.
- Test: extend `tests/test_voice.py`.

**Interfaces:**
- Consumes `tools/voice.py` (`narration`, `<take>`, `pick … --pause-after`) and `tools/stt_check.py`, all unchanged.
- Produces each chapter's `words.json`, consumed by N.2.

- [ ] **Step 1: Write the failing test.**
  `test_chapter_lengths` is parametrised over 02–10. For each chapter that has a `words.json`:
  - `narration.txt == raddtexti(handrit)`;
  - `round(last.end*30)+18 ≤ 2700`;
  - exactly one pause entry in `pick.json`.
  It is skipped for chapters without a `words.json`, so it goes RED one chapter at a time.
- [ ] **Step 2: Trim.**
  - Trim each Raddtexti until `python3 tools/handrit_check.py --strict handrit/kafli-NN.md` passes (≤ 219 words with
    one pause). Expect about 02 → −1, 03 → −3, 04 → −8, 06/07/09 → −5, 08 → −3, 10 → −4.
  - Keep each chapter's Handrit and Skotlisti rows in step with its trimmed Raddtexti.
  - Run the checker. Expected: exit 0.
  - List every trimmed sentence, before and after, in the report.
- [ ] **Step 3: For each chapter, in order 02…10, make the takes.**
  - Run `voice.py hljod/kafliNN narration`, then `voice.py hljod/kafliNN 1`, then `stt_check.py`. Expected: ≥ 95 %
    of words heard.
  - Respell misheard terms with hyphens (`Gígju-kvísl`) and re-take. At most 3 takes.
  - If the measured `TOTAL` is above 2700, trim `ceil((TOTAL − 2700) / 12) + 1` more words and re-take. This counts
    toward the 3 takes.
  - Run `voice.py hljod/kafliNN pick <best> src/kaflar/kafliNN/words.json --pause-after <the chapter's pause word> 1.0`.
  - Make `voice.mp3`.
  - Run the test. Expected: that chapter PASSES.
  - Commit and push after each chapter ("Kafli NN: rödd").
- [ ] **Step 4: Run the full suite** (`python3 -m pytest -q`). Expected: PASS with no skips.
- [ ] **Step 5: GATE (c2).** The controller sends the nine `voice.mp3` files in one message. The user listens for
  wrong pronunciations. A fix means a respelling and one re-take of that chapter only.

---

## Chapters

Each chapter's four tasks follow the recipes above, with the parameters in its section.
- "New sets" are built in its N.1; "reused sets" come from `src/shared/sets/` or the named chapter.
- **Pause** is the word to pass to `--pause-after`, as `text#nth`. Check `nth` against `words.json`.
- **Music** is the mood brief for `composition_plan`. Every chapter has a playful opening, then tension under the
  stakes, bright curiosity under the explanation (from the "Tónlistin skiptir um gír" shot), and warmth for the
  callback.

### Task 2.1: Kafli 02 world (Recipe W)
- **New sets:**
  - `hlaup`: brown flood with tumbling icebergs, black sandur, a steel Ring Road bridge that breaks away;
  - `jokull`: Vatnajökull aerial, plus a cutaway under the ice with a subglacial eruption and the lifting ice shelf;
  - `bill`: today; Kári and Sóley belted in a car's back seat, the sandur passing outside;
  - `berg`: a cliff close-up with a crack, freezing water, frost creep, flakes spalling;
  - `skafl`: a red bárujárnshús in drifting snow, with a lee-side drift; uses the shared `barujarnshus`;
  - `sandur`: today's sandur and road, with a camera descent into a sediment-layer cutaway.
- **Lights:**
  - day for `hlaup`/`sandur`/`jokull`;
  - overcast-winter for `skafl` (new preset);
  - interior car daylight for `bill`.
- **Cast:** Kári (`grin`, `shock`, `whistle`) and Sóley (`whistle`, `smile`), both belted.
- **Look note:** the flood must read as heavy and fast: foam, debris, ice chunks rolling, spray at the bridge.
- **Shared kit (spec §7.5):** black sand and the glacier tongue go in `src/shared/kit/` (`sandur.ts`, `jokull.ts`)
  as they are first built; chapters 3 and 4 reuse them.

### Task 2.2: Kafli 02 timeline (Recipe T)
- 29 shots and 8 boards: 50,000 tonnes/s, 20 pools, the river cross-section, 2× speed, 64× heavier, ROF, SET, and
  the drift analogy.
- **Pause:** after "sér?", in "Hvað heldurðu að gerist þegar flóðið hægir á sér?".

### Task 2.3: Kafli 02 sound (Recipe S)
- **Music:** a playful opening, then low brass and rumble under the jökulhlaup, bright and curious from shot 13, and
  warm for the road callback.
- **SFX:** flood roar, ice crack, bridge snap, car interior, frost crackle, rock crack, wind and snow.

### Task 2.4: Kafli 02 render and delivery (Recipe R)

### Task 3.1: Kafli 03 world (Recipe W)
- **New sets:**
  - `ok`: Mount Ok in August 2019, people, the stone with the plaque, and Ok as a glacier "before" (a dissolve
    between the two);
  - `skjoldur`: a close-up of the copper plaque;
  - `herbergi` → `src/shared/sets/herbergi.ts`: Sóley's room, with bed and duvet; Kári visiting.
    - Options: `{ season: "haust" | "vetur", city: "akureyri", lamp: boolean, radiator: boolean, torch: boolean }`.
    - Chapters 5 and 10 reuse it.
- **Lights:** golden-day for `ok`; interior evening for `herbergi`.
- **Cast:** Sóley and Kári (`pained`, `whistle`, `grin`), plus adults and children at the ceremony (shared cards).

### Task 3.2: Kafli 03 timeline (Recipe T)
- 31 shots and 13 boards: Earth and sun, heat arrows, the gas-duvet layer, the ppm counter, the thermometer.
- **Pause:** after "sæng?".

### Task 3.3: Kafli 03 sound (Recipe S)
- **Music:** a solemn, gentle opening (the funeral), curious under the duvet analogy, and hopeful at the end.
- **SFX:** wind on the mountain, a quiet crowd, the plaque being fixed, a duvet rustle, a thermometer tick.

### Task 3.4: Kafli 03 render and delivery (Recipe R)

### Task 4.1: Kafli 04 world (Recipe W)
- **New sets:**
  - `bad`: Sóley's bathroom, the shower and steam;
  - `eldhus` → `src/shared/sets/eldhus.ts`: Kári's kitchen in Akureyri.
    - Includes the sink, a table, a window onto the town, and a door frame (with options for chapter 9's pencil
      marks).
    - Options: `{ marks: boolean, stove: boolean, table: "tomt" | "sodavatn" | "pankokur", people: … }`.
    - Chapters 6, 8 and 9 reuse it.
  - `laugar`: Þvottalaugar 1930, steam, laying the pipe;
  - `skoli`: Austurbæjarskóli 1930 and a hot radiator;
  - `baer`: Reykjavík 1930 aerial, roofs and chimneys, coal smoke; built from shared houses;
  - `brekka`: Sóley on a bike, with a helmet, down a long hill;
  - `virkjun`: the reservoir, the penstock, the underground machine hall.
- **Lights:** day, interior, and a warm-sepia 1930 grade (new preset).
- **Cast:** Sóley and Kári (`pained`, `grin`, `shock`, `laugh`) and 1930 workers.

### Task 4.2: Kafli 04 timeline (Recipe T)
- 32 shots and 11 boards: the energy chain stöðuorka → hreyfiorka → raforka → varmi.
- **Pause:** after "bremsurnar?".

### Task 4.3: Kafli 04 sound (Recipe S)
- **Music:** a playful opening, a 1930s ragtime colour under the history, curious under the chain, and warm at the
  end.
- **SFX:** shower, steam hiss, pipes, bike freewheel and brakes, turbine hum, tap.

### Task 4.4: Kafli 04 render and delivery (Recipe R)

### Task 5.1: Kafli 05 world (Recipe W)
- **Reused sets:** `herbergi` (winter, frosty evening, a door with a metal handle, a light switch, a window to the
  sky).
- **New sets:** `himinn` → `src/shared/sets/himinn.ts`: Akureyri at night with snow-covered houses, Eyjafjörður and
  aurora.
  - Options: `{ time: "kvold" | "hadegi-vetur" | "jonott", aurora: boolean, sunBehindHills: boolean }`.
  - Chapter 10 reuses it.
- **Lights:** a new `"aurora"` preset (spec §7.5 "aurora green"), plus interior evening.
- **Cast:** Sóley (`pained` at the static shock, then `whistle`, `shock`) and Kári.
- **Look note:** the spark on the door handle must read at phone size.

### Task 5.2: Kafli 05 timeline (Recipe T)
- 30 shots and 16 boards: electrons in the spark, Earth from space, the magnetic field, the ring around the pole.
- **Pause:** after "sjái?".

### Task 5.3: Kafli 05 sound (Recipe S)
- **Music:** a playful opening, wonder (shimmering pads) under the aurora, and bright under the explanation.
- **SFX:** wool rustle, static zap, door handle, a frosty-night ambience, a soft magnetic hum.

### Task 5.4: Kafli 05 render and delivery (Recipe R)

### Task 6.1: Kafli 06 world (Recipe W)
- **New sets:** `hellisheidi`: the plant on mossy lava, white steam clouds, pipes, the injection well and the
  monitoring well with a small crane, in 2012–13 and today.
- **Reused sets:** `eldhus` (a table with a soda-water bottle, a glass with ice, a box of blocks).
- **Cast:** scientists (`nervous`, `shock`, `grin`; shared cards), Sóley and Kári.

### Task 6.2: Kafli 06 timeline (Recipe T)
- 31 shots and 15 boards: the borehole and basalt cutaway, atoms and molecules, the blocks analogy, hamskipti versus
  efnabreyting.
- **Pause:** after "hana?".

### Task 6.3: Kafli 06 sound (Recipe S)
- **Music:** a playful opening, suspense at the clogged pump, curious and bright under the atoms.
- **SFX:** steam, pump hum, fizz from the soda bottle, ice clink, a click as the blocks snap together.

### Task 6.4: Kafli 06 render and delivery (Recipe R)

### Task 7.1: Kafli 07 world (Recipe W)
- **Reused sets:** the Heimaey world from `kaflar/kafli01/`, imported through an explicit export, today's version:
  - `nott` is the town today with street and harbour lights;
  - `stofa` is Amma's living room, with a cardboard box in a calm dark spot;
  - `idag` is the puffin colony on Heimaklettur's grass slope at dusk, plus Höfðavík beach by day.
  - `stofa` moves to `src/shared/sets/stofa.ts` (from `kafli01/build.ts:551-617`, `stofa.ts` and the STOFA
    constants).
  - Heimaey-today (island, town, harbour, green Eldfell) becomes importable through `kaflar/kafli01/heimaey.ts`
    rather than being copied.
  - The sea, wake and steam effects move to `shared/look/fx-world.ts` on this first reuse.
  - Kafli01's pixels must not change (`regress.sh`).
- **New sets:** `haf`: underwater off the islands, with a sunlit surface, phytoplankton, zooplankton, a sand-eel
  school, a diving puffin and a sand bottom.
  - Uses a new `"underwater"` light preset with caustics.
- **Cast:** Sóley and Kári (`nervous`, `whistle`, `pained`), Amma (`gomul`), and a puffin chick (pysja) card.

### Task 7.2: Kafli 07 timeline (Recipe T)
- 34 shots and 10 boards: the food chain, the pyramid, the scale.
- **Pause:** after "sig?".

### Task 7.3: Kafli 07 sound (Recipe S)
- **Music:** a tender night opening (the lost pysja), underwater wonder, then tension when a row gives way, and warm
  for the release.
- **SFX:** town night ambience, cardboard box, puffin chick peeps, underwater bubbles, waves, gulls.

### Task 7.4: Kafli 07 render and delivery (Recipe R)

### Task 8.1: Kafli 08 world (Recipe W)
- **New sets:** `hlid`: the hillside above Akureyri in June, ploughed rows of birch seedlings, spades, buckets and
  gloves, with a view over the town and Eyjafjörður in bright June light. Used from start to end.
- **Reused sets:** `eldhus` (Kári's pabbi at the stove with a pancake pan).
- **Cast:**
  - Sóley's class and Kári (`grin`, `whistle`, `shock`);
  - a new recurring `drawPabbi(pen, expr)` in `shared/cast/recurring.ts`, which chapter 9 reuses.
- The settlement age and the 1600s are drawn on boards, not as new worlds.

### Task 8.2: Kafli 08 timeline (Recipe T)
- 28 shots and 17 boards: the Iceland birch map, the willow experiment, inside the leaf, the pancake analogy.
- **Pause:** after "mikið?".

### Task 8.3: Kafli 08 sound (Recipe S)
- **Music:** a bright outdoor opening, curious at the willow experiment, playful for the pancakes.
- **SFX:** spade in soil, birds, wind in grass, pan sizzle, a pancake flip.

### Task 8.4: Kafli 08 render and delivery (Recipe R)

### Task 9.1: Kafli 09 world (Recipe W)
- **Reused sets:** `eldhus` (the door frame with pencil marks and years; Kári's pabbi and mamma).
- **New sets:** none.
- **Cast:** a new recurring `drawMamma(pen, expr)`, and Kári measuring himself (`grin`, `whistle`, `shock`).
- **Tone:** follow the Global Constraints line for chapter 9. The task reviewer checks every still for it.

### Task 9.2: Kafli 09 timeline (Recipe T)
- 29 shots and 15 boards:
  - a head in profile with the pituitary gland;
  - hormones in the blood;
  - the puberty timeline;
  - a cell and its DNA;
  - the card-deck analogy;
  - siblings;
  - height.
- **Pause:** after "spil?", in "Hvað heldurðu: fá systkini sömu spil?".

### Task 9.3: Kafli 09 sound (Recipe S)
- **Music:** warm and light throughout, playful at the card shuffle, never dramatic.
- **SFX:** pencil on wood, card shuffle and deal, kitchen ambience, a soft heartbeat-like pulse for the hormones.

### Task 9.4: Kafli 09 render and delivery (Recipe R)

### Task 10.1: Kafli 10 world (Recipe W)
- **New sets:** `myrkvi`: an open grassy hill in Reykjavík on 12 August 2026 in the afternoon.
  - Families with eclipse glasses, cloud cover with thinner patches, the town and sea below.
  - The same place in a December version at noon, with snow and the sun just above the horizon.
  - Uses a new `"eclipse"` light (the sky darkening "like night", rökkur, not black).
- **Reused sets:**
  - `herbergi` in December, with a radiator under the window, a light switch and a torch;
  - `himinn` at noon in January and December in blue twilight with the sun behind the hills, and in the bright June
    night.
- **Cast:** Sóley and Kári (`shock` …), and families (shared cards, wearing glasses).

### Task 10.2: Kafli 10 timeline (Recipe T)
- 29 shots and 14 boards: Earth's orbit, the distances, the axial tilt, the torch beams, the day-length clocks.
- **Pause:** after "ekki?".

### Task 10.3: Kafli 10 sound (Recipe S)
- **Music:** expectant at the eclipse, hushed wonder at totality, curious under the tilt, and a warm series ending.
- **SFX:** crowd hush and cheer, wind, a torch click, a radiator tick.

### Task 10.4: Kafli 10 render and delivery (Recipe R)
- The controller also sends the user all ten finals in one message, as the series ending.
