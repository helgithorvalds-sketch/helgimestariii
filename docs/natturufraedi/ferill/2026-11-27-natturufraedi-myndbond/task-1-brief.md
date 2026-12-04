### Task 1: Seed `natturufraedi/` from the Geysir short and prove it renders here

**Files:**
- Create: `natturufraedi/**`, copied from `git show origin/claude/blissful-mayer-7dzw09:geysir-short/…` at the branch's
  latest commit. Record the hash in `natturufraedi/README.md`.
  - Leave out `public/audio/mix.wav`, `voice/*.mp3`, `voice/*.align.json` and `final/`.
  - Copy every SFX file that `audio/mix.py` loads, including the ones it reads from `promo-video/public/audio/sfx/`,
    into `natturufraedi/public/audio/sfx/`, and merge the two `audio-manifest.json` and `FREESOUND-CREDITS.md` files.
- Create: `natturufraedi/.gitignore` (`node_modules/`, `out/`, `public/audio/mix.wav`)
- Create: `natturufraedi/tools/still_check.py`
- Create: `natturufraedi/LICENSE-claude-animated-shorts.txt` (MIT text from the template repo)
- Modify: `eslint.config.js:8`, so ignores becomes `["dist", "natturufraedi"]`
- Test: `natturufraedi/tests/test_still_check.py`

**Interfaces:**
- Produces: `still_check.py <jpg>...` prints `path mean_luma` per file and exits 1 if any mean luma is < 0.08 or
  > 0.92. Also `mean_luma(path: str) -> float` in 0..1.
- Produces: baseline stills `natturufraedi/out/baseline/g_{100,800,1500}.jpg` of `GeysirShort`, kept for Task 2.

- [ ] **Step 1: Write the failing test.**
  `test_black_frame_fails`, `test_white_frame_fails` and `test_mid_grey_passes` each make a 64×64 PIL image.
  Assert `mean_luma` ≈ 0.0, 1.0 and 0.5 (±0.02), and that the CLI exit codes are 1, 1 and 0.
- [ ] **Step 2: Run the test to verify it fails.**
  Run `cd natturufraedi && python3 -m pytest tests/test_still_check.py -q`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement `mean_luma` and the CLI** in `tools/still_check.py`.
  Use Rec.709 luma on an RGB→float array.
- [ ] **Step 4: Copy the project.**
  Set `COMP=GeysirShort` as the stills default and keep `scripts/bridge-stills.mjs` unchanged.
  Then run `npm ci` and `npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 5: Render the baseline stills.**
  Run `REMOTION_TMP=/tmp/remotion-tmp COMP=GeysirShort node scripts/bridge-stills.mjs out/baseline/g_ 100,800,1500 0.5`,
  then `python3 tools/still_check.py out/baseline/*.jpg`. Expected: 3 lines, exit 0.
  Look at one still to confirm it is the Geysir scene.
- [ ] **Step 6: Run all tests.** Run `python3 -m pytest tests -q`. Expected: PASS.
- [ ] **Step 7: Commit and push** (`natturufraedi/`, `eslint.config.js`), with the message
  "Náttúrufræði: verkefni byggt á Geysis-myndbandinu".

