### Task 9: Look pass, chunked final render, QA and delivery → USER GATE (d)

**Files:**
- Create: `natturufraedi/tools/render_chunks.sh`. Usage: `<comp> <outdir> [chunk=300]`.
  - Renders `--frames=a-b` into `<outdir>/chunk-<a>.mp4` with `--muted --codec h264 --crf 16`.
  - Skips a chunk whose file exists and whose frame count (ffprobe) equals `b-a+1`.
  - Then concatenates with `ffmpeg -f concat -c copy` into `<outdir>/picture.mp4`.
- Create: `natturufraedi/final/kafli-01.mp4`, muxed with `-map 0:v:0 -map 1:a:0 -c:v libx264 -crf 20 -c:a aac -b:a 192k`.
  Must be under 50 MB.
- Test: `natturufraedi/tests/test_render_chunks.sh` (bash)

- [ ] **Step 1: Write the failing test.**
  Render `GlyphTest` (60 frames) with `chunk=30` into a temp directory; expect 2 chunks and `picture.mp4`
  with 60 frames. Run it again; expect the output to contain `skip chunk-0` and `skip chunk-30`, and no render.
- [ ] **Step 2: Run the test to verify it fails.** Expected: FAIL.
- [ ] **Step 3: Implement `render_chunks.sh`.**
- [ ] **Step 4: Run the test to verify it passes.** Expected: PASS.
- [ ] **Step 5: Look pass.** Render 8 key-frame stills (hook, 1973 night, harbour, each board, the hoses, the callback).
  - A fresh reviewer agent compares them with the Geysir baseline and with the user's reference contact sheet, and
    lists must-fix items.
  - Fix them. At most 3 rounds.
- [ ] **Step 6: Final render.**
  Run `REMOTION_TMP=/tmp/remotion-tmp tools/render_chunks.sh Kafli01 out/kafli01` in the background, followed by a
  Monitor. Expect ~1–1.5 h. Mux with the mix into `final/kafli-01.mp4`.
- [ ] **Step 7: QA.** Run `python3 scripts/short_qa.py final/kafli-01.mp4 out/kafli01/qa out/kafli01/shots.json`.
  - Expected: no unplanned black, white, frozen or pop frames, and loudness within the Global Constraints.
  - Fix and re-render only the affected chunks (delete those chunk files and re-run).
- [ ] **Step 8: Commit, push and deliver.** Commit and push `final/kafli-01.mp4`, then SendUserFile it.
  **USER GATE (d)**: ask the user to watch it on their iPhone and say what to change before chapters 2–10 are made
  the same way.
