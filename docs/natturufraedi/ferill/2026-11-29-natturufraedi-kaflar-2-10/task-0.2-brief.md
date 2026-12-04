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

