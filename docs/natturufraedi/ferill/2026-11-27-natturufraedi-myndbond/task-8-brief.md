### Task 8: Chapter 1 sound

**Files:**
- Create: `natturufraedi/public/audio/music/kafli01.mp3`.
  - Generate with ElevenLabs Music (`POST https://api.elevenlabs.io/v1/music`), length ≈ `TOTAL/30` s, instrumental.
  - Mood: playful Nordic (pizzicato, marimba, light percussion) for the opening; darker suspense under the 1973
    night; curious and bright under the explanation; warm for the callback.
  - If the API refuses on this plan, use the Higgsfield ElevenLabs Music model as the Geysir short did. Tell the user
    it costs credits before generating.
- Create: `natturufraedi/audio/kafli01_mix.py`, modelled on `audio/mix.py`. SFX cues are pinned to cue ids and shot
  starts read from `out/kafli01/shots.json` and `src/kaflar/kafli01/words.json`.
  - SFX to add as needed: rumble, lava hiss and steam, boat horn, hose spray, crowd murmur, wind.
  - New SFX are CC0 Freesound files, recorded in `audio-manifest.json` and `FREESOUND-CREDITS.md`.
- Test: `natturufraedi/tests/test_mix_kafli01.py`

- [ ] **Step 1: Write the failing test.** After running the mix, `public/audio/kafli01-mix.wav` must meet all of these:
  - 48 kHz;
  - sample count = `round(TOTAL/30*48000)` (±1);
  - integrated loudness −14 ± 1 LUFS and true peak ≤ −1.0 dBTP, both parsed from `ffmpeg -af ebur128=peak=true`.
- [ ] **Step 2: Run the test to verify it fails.** Expected: FAIL.
- [ ] **Step 3: Generate the music, choose the SFX, and write `kafli01_mix.py`.**
  Duck the music under the voice as in the Geysir mix, and drop it out for a beat before the key reveal.
- [ ] **Step 4: Run the test to verify it passes.** Expected: PASS.
- [ ] **Step 5: Commit and push** (music, new SFX and manifest, mix script; not the wav).

