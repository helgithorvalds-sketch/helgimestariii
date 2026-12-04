### Task 5: Chapter 1 narration → USER GATE (c)

*Starts only after gate (b).*

**Files:**
- Create: `natturufraedi/tools/voice.py`, generalised from `voice/tts.py`. Usage:
  `python3 tools/voice.py hljod/kafli01 <take>` → `take-<n>.mp3` + `take-<n>.align.json`.
  Constants: `VOICE_ID`, `MODEL="eleven_v4"`, `LANG="is"`, `TEMPO=1.12`.
- Create: `natturufraedi/tools/align_to_words.py`
- Move: `voice/stt_check.py` → `tools/stt_check.py`, taking `narration.txt` from the take's folder.
- Create: `natturufraedi/hljod/kafli01/narration.txt`, written by `raddtexti(handrit/kafli-01.md)`, never hand-edited.
- Create: `natturufraedi/hljod/kafli01/voice.wav`, `voice.mp3` and `natturufraedi/src/kaflar/kafli01/words.json`
- Test: `natturufraedi/tests/test_align_to_words.py`

**Interfaces:**
- Produces: `words_from_alignment(alignment: dict, tempo: float) -> list[dict]`, shaped like `Word` in Task 2.
  - Splits on whitespace and drops `[tag]` tokens.
  - A word's start is its first character's start ÷ tempo; its end is its last character's end ÷ tempo.
  - `i` is sequential.
- Produces: `src/kaflar/kafli01/words.json`. Task 7 consumes it through `wordAt`.

- [ ] **Step 1: Write the failing tests.**
  - The characters of `"[excited] Ég sé hraun."` with known times give 3 words, `"Ég"`, `"sé"`, `"hraun."`, with
    times divided by 1.12 (abs tol 1e-6).
  - `narration.txt == raddtexti("handrit/kafli-01.md")`.
- [ ] **Step 2: Run the tests to verify they fail.** Expected: FAIL.
- [ ] **Step 3: Implement `words_from_alignment`, `voice.py`, and the `narration.txt` writer.**
- [ ] **Step 4: Run the tests to verify they pass.** Expected: PASS.
- [ ] **Step 5: Generate take 1.**
  - Make `voice.wav` with `ffmpeg -i take-1.mp3 -af atempo=1.12 -ar 48000 -ac 1 voice.wav`.
  - Write `words.json`, then run `python3 tools/stt_check.py hljod/kafli01/voice.wav`.
  - Expected: at least 95 % of script words heard correctly.
  - For any misheard term, add a respelling or tag to the Raddtexti, re-run the Task 3 checker and make a new take.
    At most 5 takes.
- [ ] **Step 6: Check the length.** Duration ÷ 1.12 must give a `TOTAL` of 1800–2700 frames. If not, shorten or
  lengthen the script, and bring the change back to the user.
- [ ] **Step 7: Commit and push** (mp3, wav under 50 MB, align, words). Then **USER GATE (c)**: SendUserFile
  `voice.mp3` and ask the user to listen for any wrongly pronounced word. Fix by respelling and re-taking.
  Task 7 waits for the yes.

