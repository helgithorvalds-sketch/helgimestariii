# F–G. Sound (hljóð, N.3) and final render, QA, delivery (útgáfa, N.4)

Commands run from `natturufraedi/`. Recipes S and R in the chapters 2–10 plan are the step lists.

## F. Sound: Recipe S

Inputs: `out/kafliNN/shots.json` (from N.2), `words.json`, and the Skotlisti's "Tónlistin skiptir um gír" row.

1. **Test first.** Write `tests/test_mix_kafliNN.py`, modelled on `tests/test_mix_kafli01.py`. It checks:
   - 48 kHz with the exact sample count `round(TOTAL/30*48000)`;
   - −14 ± 1 LUFS and ≤ −1.0 dBTP, via `ffmpeg ebur128=peak=true`;
   - a byte-identical second run;
   - music and SFX exactly 0 in the pause window;
   - every SFX anchored to a cue id or word that exists;
   - `check_music` passes against `shots.json`.

   The fixture writes to `tmp_path`, never the production wav.
2. **Music plan.** Write `hljod/kafliNN/music.json` by hand, with the shape documented at the top of
   `tools/music.py`:
   - instrumental only;
   - sections anchored to `shot:<id>`, `cue:<id>` or `word:<text>#<nth>`;
   - the series mood: a playful opening, tension under the stakes, bright curiosity from the gear-change shot, and
     warmth for the callback.

   Then:
   ```bash
   python3 tools/music.py NN plan        # free: shows the request and the section frames
   python3 tools/music.py NN generate    # PAID (~1.1k credits); at most 2 per chapter, a failed "pending" one counts
   git mv hljod/kafliNN/music-take-<k>.mp3 public/audio/music/kafliNN.mp3   # then music.json: "file" + "chosen": <k>
   ```
   Music within the cap is a standing approval. Don't ask.
3. **Mix.** `audio/kafliNN_mix.py` is data only:
   `mixkit.Chapter(nn, effects, music_sections=mixkit.chosen_take("NN")["sections"], beds, pause, loop)`, then
   `mixkit.run(CH)`.
   - The voice sits on top, with the music ducked under it, and the music drops out through the pause.
   - SFX come from `public/audio/sfx/` first. New ones are CC0 Freesound HQ previews, recorded in
     `audio-manifest.json` and `FREESOUND-CREDITS.md`.
   ```bash
   python3 audio/kafliNN_mix.py          # public/audio/kafliNN-mix.wav (git-ignored, never committed)
   ```
   Also write `out/kafliNN/mix-preview.mp3`.
4. **Commit** `Kafli NN: hljóð`, with no wav, and push.

**A re-voice after the music exists:** `check_music` stops and names the moved section. Regenerate within the cap,
or ask the user if the cap is spent.

## G. Final render: Recipe R

**The controller starts the render.** Implementers don't. It runs only from a clean, committed tree:
`render_frozen.sh` renders a git worktree of HEAD and refuses a dirty `src/`.

```bash
export REMOTION_GL=swangle REMOTION_BROWSER=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome REMOTION_TMP=/tmp/remotion-tmp
mkdir -p out/kafliNN
setsid nohup tools/render_frozen.sh KafliNN out/kafliNN > out/kafliNN/render.log 2>&1 &
```

- **What it does:** chunks of 300 frames, one tab, a 240 s frame timeout, and a tile check on each chunk.
  `render.json` records the sources and flags.
- **How long:** about 1–1.5 h on CPU. Watch `render.log` with Monitor, and do other work, such as the next
  chapter's world task, meanwhile.
- **Stopping it:** `kill $(cat out/kafliNN/render.pid)` stops the whole render and removes its worktree.
- **After a committed fix:** `KEEP=chunk-0,chunk-300 setsid nohup tools/render_frozen.sh …` re-renders only the
  chunks whose sources changed. One render per folder.
- **Regress only on an idle machine.** A concurrent render once made a ref differ (PSNR 65), and alone it was
  identical.
- **If the session or container ends mid-render,** start the same command again from the same commit. Chunks whose
  `render.json` sources match are reused, so only the missing ones render.

### Mux, QA, bless (task N.4, dispatched when the render is done and no implementer is running)

```bash
python3 audio/kafliNN_mix.py                                                                # fresh mix for this TOTAL
tools/mux_final.sh out/kafliNN/picture.mp4 public/audio/kafliNN-mix.wav final/kafli-NN.mp4  # wav must be frames×1600 samples
python3 scripts/short_qa.py final/kafli-NN.mp4 out/kafliNN/qa out/kafliNN/shots.json
```

- **Mux checks:** under 50 MB, CRF 22, AAC 192k, faststart. ffprobe shows 2 streams of equal duration and TOTAL
  frames.
- **QA:**
  - no unplanned black, white, frozen or popping frames;
  - −14 ± 1 LUFS and ≤ −1.0 dBTP;
  - compare a final-frame sheet with the N.2 stills;
  - spot-check motion at every crossfade, flash and camera whip.
- **A defect:**
  - Fix it in `src/kaflar/kafliNN/` only, and commit.
  - Re-render only the affected chunks, then re-mux and re-run QA.
- **Bless:**
  - Add `KafliNN <3D frame> <board frame>` to `tools/regress.txt`.
  - Run `tools/regress.sh --bless KafliNN`.
  - Commit `final/kafli-NN.mp4`, `regress.txt` and `tests/fixtures/regress/KafliNN/` as `Kafli NN: lokaútgáfa`,
    then push.
  - Update STADA.md.

### Deliver (gate d, non-blocking)

**Send `final/kafli-NN.mp4` itself to the user** with SendUserFile, as soon as it lands. Write one or two Icelandic
sentences: what the chapter is, its length, and anything you know is weak.

Notes the user gives on a delivered chapter become a fix task before the series ends. Re-render only the affected
chunks, then re-deliver.
