### Task 2.3: Kafli 02 sound (Recipe S)
- **Music:** a playful opening, then low brass and rumble under the jökulhlaup, bright and curious from shot 13, and
  warm for the road callback.
- **SFX:** flood roar, ice crack, bridge snap, car interior, frost crackle, rock crack, wind and snow.


## Recipe S (from the plan), which this task follows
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


## Controller additions (ledger), part of this task

- **Inputs are final.** Kafli 02's timeline is at or near its look gate; its word-anchored boundaries are fixed. `out/kafli02/shots.json` (re-export it first with `npx tsx tools/export_shots.ts Kafli02` and confirm it matches the committed story), `src/kaflar/kafli02/words.json`, `hljod/kafli02/voice.wav` (take 3, pause after `sér#1`, word i = 140). TOTAL 2569.
- **The pilot is the model.** Read `tests/test_mix_kafli01.py`, `audio/kafli01_mix.py`, `audio/mixkit.py`, `hljod/kafli01/music.json` and `tools/music.py` (its docstring is the music.json contract) before writing anything. The mix is data on `mixkit`; no new engine code unless a chapter truly needs it, and then it goes into `mixkit.py` with Kafli 01's mix staying byte-identical (its test proves it).
- **Music (standing approval, no need to ask).** At most 2 generations for Kafli 02; a pending one counts. `python3 tools/music.py 02 plan` first (free); then `generate`. Instrumental only. The mood map (plan Task 2.3): playful opening; low brass and rumble under the jökulhlaup; bright and curious from the Skotlisti's "Tónlistin skiptir um gír" row (row 13, the `bord` board "Málið er nefnilega að…"); warm for the road callback at the end. Music drops out through the pause and comes back on the reveal. Log `character_count` before and after (header `xi-api-key: proxy-injected`).
- **SFX.** Reuse `public/audio/sfx/` first (see `audio-manifest.json`). New ones are CC0 Freesound HQ previews (`cdn.freesound.org/previews/...-hq.mp3`, found through each sound's page), recorded in `audio-manifest.json` and `FREESOUND-CREDITS.md` with author, page and licence. Needed: flood roar, ice crack, bridge snap, car interior, frost crackle, rock crack, wind and snow. Every SFX is anchored to a cue id or a word that exists; none under the narration's words at a level that masks them.
- **Outputs.** `public/audio/music/kafli02.mp3` (git mv of the chosen take), `hljod/kafli02/music.json` with `"file"` and `"chosen"`, `audio/kafli02_mix.py`, `tests/test_mix_kafli02.py`, `out/kafli02/mix-preview.mp3` (not committed). `public/audio/kafli02-mix.wav` is git-ignored: never commit it.
- **Checks.** −14 ± 1 LUFS, ≤ −1.0 dBTP, exact sample count `round(2569/30*48000)`, second run byte-identical, pause window exactly 0 for music and SFX, `check_music` against shots.json, Kafli 01's mix test still green.
- **Concurrency (Ruling 33).** A picture implementer (Kafli 03 timeline) IS working in the same tree, and a reviewer may render stills. Your paths are disjoint from theirs. Commit with a pathspec (`git add <your paths> && git commit -m ... -- <your paths>`) so nothing they staged is swept into your commit; if git reports an index.lock, wait a few seconds and retry. Run your own tests and `tests/test_mix_kafli01.py`, not the render tests (`test_render_frozen.sh` step 4 counts every chrome on the machine and fails while they render). Don't render video. `git add` your own paths only; leave `.claude/`, `docs/`, `natturufraedi/STADA.md` and `out/` alone. No model names in any file or commit. Commit "Kafli 02: hljóð" in Icelandic with the attribution trailer, and push.
- **Report.** `.superpowers/sdd/2026-11-29-natturufraedi-kaflar-2-10/task-2.3-report.md`: the music plan and the chosen take (why), credits, the SFX table (id, anchor, gain), the loudness numbers, the tests, and anything you'd want a listener to check.
