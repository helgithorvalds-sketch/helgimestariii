# Náttúrufræði — vertical Icelandic science shorts for 7th grade

Ten 60–90 s vertical (1080×1920, 30 fps) cartoon shorts, one per chapter (`Kafli 01`–`Kafli 10`; 05, 07 and 09 may
run to about 100 s), each a Remotion 4 + three.js film with Icelandic narration (ElevenLabs), word-by-word captions,
explainer boards, music and sound effects.
Spec: `../docs/superpowers/specs/2026-11-27-natturufraedi-myndbond-design.md`; plan for chapters 2–10:
`../docs/superpowers/plans/2026-11-29-natturufraedi-kaflar-2-10.md`. Kafli 1 is finished: `final/kafli-01.mp4`.

**Start here:** `STADA.md` is the status board (each chapter's stage, open questions to the user, standing
decisions). The project skill `../.claude/skills/natturufraedi-kafli/` runs a chapter from A to Ö: topic, script,
voice, world, timeline, sound, render and delivery, with the gates and the process. The process records (briefs,
reports, reviews, rulings) are archived in `../docs/natturufraedi/ferill/`.

| Path | What |
|---|---|
| `handrit/kafli-NN.md` | A chapter's script: facts with sources, Handrit, Skotlisti and the exact voice copy (Raddtexti) |
| `hljod/kafliNN/` | Its narration (takes, `voice.wav`, `voice.mp3`, `pick.json`) and music record (`music.json`, takes) |
| `src/kaflar/kafliNN/` | Its film: `KafliNN.tsx`, world, cast, `story.ts` (timeline), `cues.ts`, overlays, boards, `words.json` |
| `src/kaflar/registry.ts` | Every chapter's timeline by composition id, for `tools/export_shots.ts` |
| `src/shared/` | Looks, cast, kit, overlays and timing shared by every chapter (a change here must pass `tools/regress.sh`) |
| `audio/mixkit.py`, `audio/kafliNN_mix.py` | The mix engine, and each chapter's mix as data on it |
| `pipeline.json` | fps, the tail after the last word, the longest TOTAL (`maxTotal`; `maxTotalBy` per chapter), the voice tempo, the speaking rate |
| `tools/`, `scripts/` | The pipeline below; `tests/` its tests |
| `final/kafli-NN.mp4` | The delivered films |

## Toolchain

The byte-identical guarantees (a mix's wav, the regression stills) hold within this environment only:
node 22.23.5, Remotion 4.0.484, three 0.170.0, TypeScript 6.0.3, vitest 5.1.2; Python 3.13 with numpy 2.5.3 and
Pillow 13.0.0; ffmpeg 6.1.1 (with libmp3lame); Playwright's Chromium build 1243 (its `--version`: Google Chrome for
Testing 158.0.8127.36; `tools/regress.sh` and `tools/render_frozen.sh` refuse any other build). Rendering is CPU-only:

```bash
export REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp
```

- `REMOTION_GL=swangle` is CPU WebGL (SwiftShader); plain `angle` fails without a GPU ("A WebGL context could not be
  created"). `scripts/bridge-stills.mjs`, `tools/render_chunks.sh` and `tools/regress.sh` default to it.
- `REMOTION_BROWSER` points at Playwright's Chromium (otherwise Remotion tries to download one, or picks another
  browser whose stills differ). `tools/regress.sh` and `tools/render_frozen.sh` refuse to run without it.
- A cold still (bundle + one frame) takes well under a minute at scale 0.5.

## A chapter, from script to final

Commands run from `natturufraedi/`; `NN` is the chapter (`02`), `KafliNN` its composition (`Kafli02`).

1. **Script.** The Raddtexti must fit its chapter's cap with its prediction pause: 90 s (TOTAL ≤ 2700), about 219
   words; or about 100 s (TOTAL ≤ 3000) for 05, 07 and 09 (`maxTotalBy`, ledger Ruling 29). The estimate is
   words / 2.48 + 0.6 s + 1.0 s per pause (each Skotlisti row with "spáhlé").
   ```bash
   python3 tools/handrit_check.py --strict handrit/kafli-NN.md
   ```
2. **Voice** (ElevenLabs; about 530 characters of the monthly quota per take, at most 5 takes a chapter).
   `take` runs the `--strict` check first; a killed take finishes from its saved response without paying again.
   ```bash
   python3 tools/voice.py hljod/kafliNN narration                 # narration.txt = the Raddtexti (no API call)
   python3 tools/voice.py hljod/kafliNN 1                         # take-1.mp3 + take-1.align.json (costs quota)
   python3 tools/stt_check.py hljod/kafliNN/take-1.mp3 --out hljod/kafliNN/take-1.stt.json   # >= 95 % heard
   python3 tools/voice.py hljod/kafliNN pick 1 src/kaflar/kafliNN/words.json --pause-after "<word>#<nth>" <1.0 − natural silence>
           # voice.wav (atempo 1.12, the pause spliced in), voice.mp3, words.json, pick.json; checked before written.
           # The insert tops the natural silence up to about 1.0 s (Ruling 12, rodd.md): pick prints
           # "silence X s -> Y s" for the splice; read X and re-run with 1.0 − X (a flat 1.0 gives 1.4–1.6 s)
   ```
3. **World** (Recipe W): `src/kaflar/kafliNN/` with its `KafliNN.tsx` (a `ChapterFilm` wrapper), registered in
   `src/Root.tsx` and `src/kaflar/registry.ts`. Stills and the regression check:
   ```bash
   COMP=KafliNN node scripts/bridge-stills.mjs out/kNNw/s_ 10,30,50 0.5
   python3 tools/still_check.py out/kNNw/*.jpg
   tools/regress.sh                                               # every finished film byte-identical
   ```
4. **Timeline** (Recipe T): `story.ts`, `cues.ts`, `Overlays.tsx` and boards from `words.json`; then
   ```bash
   npx tsx tools/export_shots.ts KafliNN                          # out/kafliNN/shots.json
   ```
5. **Sound** (Recipe S): write `hljod/kafliNN/music.json` (the sections anchored to shot, cue or word ids, with
   their styles; see `tools/music.py`), then
   ```bash
   python3 tools/music.py NN plan                                 # the request, no API call
   python3 tools/music.py NN generate                             # hljod/kafliNN/music-take-<k>.mp3 (costs quota; at most 2)
   git mv hljod/kafliNN/music-take-<k>.mp3 public/audio/music/kafliNN.mp3   # the take you choose
           # then in music.json: that take's "file" is the new path, and "chosen": <k>
   python3 audio/kafliNN_mix.py                                   # public/audio/kafliNN-mix.wav (git-ignored)
   ```
   Each take in `music.json` keeps the sections and frames it was made on; a call that failed stays there as
   "pending" and still counts toward the 2. `audio/kafliNN_mix.py` is the chapter's data only: a
   `mixkit.Chapter(nn, effects, music_sections=mixkit.chosen_take("NN")["sections"], beds, pause, loop)` and
   `mixkit.run(CH)`. The mix stops, naming the section, when a re-voice has moved the chosen take's boundaries.
6. **Final render** (Recipe R), from the committed tree only (a git worktree of HEAD), in the background:
   ```bash
   setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > out/kafliNN/render.log 2>&1 &
   ```
   Chunks of 300 frames, one browser tab, a tile check on each. `out/kafliNN/render.json` records the sources and
   render flags the chunks came from; after a fix (committed), chunks from other sources render again unless named
   in `KEEP`, which passes through to `render_chunks.sh`:
   ```bash
   KEEP=chunk-0,chunk-300 setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > out/kafliNN/render.log 2>&1 &
   ```
   `kill $(cat out/kafliNN/render.pid)` (TERM) stops the whole render at once and removes its worktree (render.pid
   holds render_frozen.sh's PID while it runs). One render per folder: a second one into `out/kafliNN`, or of the same
   commit, is refused.
7. **Mux, QA and bless.**
   ```bash
   tools/mux_final.sh out/kafliNN/picture.mp4 public/audio/kafliNN-mix.wav final/kafli-NN.mp4   # wav = frames x 1600 samples
   python3 scripts/short_qa.py final/kafli-NN.mp4 out/kafliNN/qa out/kafliNN/shots.json
   tools/regress.sh --bless KafliNN                               # after adding "KafliNN <frame> <frame>" to tools/regress.txt
   ```

Tests: `npx vitest run && npx tsc --noEmit && npx tsc --noEmit -p tests && python3 -m pytest -q`, and with the render
env `bash tests/test_render_chunks.sh`, `bash tests/test_render_frozen.sh` (needs the render's sources committed),
`bash tests/test_regress.sh` and `bash tests/test_browser_guard.sh` (every rendering tool refuses without the
Toolchain's browser: `tools/browser_guard.sh`). A chapter's anchor snapshot (`tests/fixtures/kafliNN-anchors.json`) is written only by
`UPDATE_SNAPSHOTS=1 npx vitest run tests/kafliNN.story.test.ts`, which still fails: review the file, commit it, run again.

## The Geysir short: the frozen reference

This project was seeded from `geysir-short/` (branch `origin/claude/blissful-mayer-7dzw09`, commit **b259498**),
minus `public/audio/mix.wav`, `voice/*.mp3`, `voice/*.align.json` and `final/`. Its files are kept as the frozen
reference and are never edited: `SCRIPT.md`, `voice/` (`tts.py`, `narration.txt`, `words.json`), `audio/mix.py`,
`src/kaflar/geysir/` and `public/audio/music/geysir-music.mp3`. Its composition `GeysirShort` is in
`tools/regress.txt`, so a shared-kit change that alters it fails the regression check. Template licence:
`LICENSE-claude-animated-shorts.txt` (MIT).

Credits: music generated with ElevenLabs Music; sound effects CC0 from Freesound
(`public/audio/sfx/FREESOUND-CREDITS.md`); fonts Inter + Plus Jakarta Sans (OFL).
