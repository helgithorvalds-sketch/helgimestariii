# Task 5 report: Chapter 1 narration

Status: DONE_WITH_CONCERNS. Commit `dea328f` "Kafli 1: talsetning" is pushed to `claude/amazing-gauss-pxcxzh`. Take 2 is the chosen take. I sent nothing to the user, because gate (c) is the controller's.

## What I built
- **`natturufraedi/tools/align_to_words.py`**
  - `words_from_alignment(alignment, tempo) -> list[{i, word, start, end}]`. It splits on whitespace and drops `[tag]` spans, including tags that contain a space or touch a word (`hér.[curious]Nú`).
  - A word's start is its first character's start ÷ tempo, and its end is its last character's end ÷ tempo. `i` is sequential.
  - Tokens with no letter or digit (`...`, `–`, a lone `-`) are pauses, not words. This matches `handrit_check.word_count`, so `len(words.json)` equals the script's word count.
  - `display(word)` applies Ruling 10. It strips an ASCII hyphen only when there is a letter on each side, so `fleka-skilum` becomes `flekaskilum`. `Norður-`, `-`, `–` and `suður–norður` are left untouched.
  - `write_words(align_json, dst, tempo)` writes words.json in Geysir's format, with times rounded to 1 ms. There is also a CLI: `align_to_words.py <align.json> <words.json> [tempo]`.
- **`natturufraedi/tools/voice.py`**, generalised from `voice/tts.py`.
  - Constants: `VOICE_ID="vuKNwSXHmXUQ2BKzoJCH"`, `MODEL="eleven_v4"`, `LANG="is"`, `TEMPO=1.12`, and the same voice settings as Geysir (stability 0.5, similarity 0.75, speed 1.0).
  - `voice.py hljod/kafli01 narration` writes `narration.txt` from `raddtexti(handrit/kafli-01.md)`, with no API call. It refuses if `handrit_check.check` finds errors.
  - `voice.py hljod/kafli01 <n>` rewrites narration.txt, then writes `take-<n>.mp3` and `take-<n>.align.json`.
    - It never overwrites an existing take, which guards the budget.
    - Files are written through `*.part` and renamed.
    - The align.json also records the request (voice, model, language, settings and the exact text).
  - `voice.py hljod/kafli01 pick <n> <words.json>` produces three files:
    - `voice.wav` with `ffmpeg atempo=1.12 -ar 48000 -ac 1`, exactly the brief's command;
    - `voice.mp3` with `-b:a 192k` from voice.wav;
    - words.json.
    It then prints the duration and `TOTAL`.
- **`natturufraedi/tools/stt_check.py`** (moved from `voice/` with git mv; nothing imported the old path).
  - It reads `narration.txt` from the audio's folder and sends `tag_audio_events=false`.
  - It saves Scribe's answer as `<audio>.stt.json`, or to `--out`. `--from` re-scores a saved answer offline, with no quota spent.
  - The score compares words with respelling hyphens joined, so `gos-hver` counts as heard when Scribe writes `goshver`.
  - It prints accuracy to 2 decimals plus an explicit "meets/below 95 %". The old one-decimal print showed 207/218 as "95.0%", which is really 94.95 %.
  - It marks two kinds of difference as `[formatting]`: spacing only (`jafn hratt`, `sisvona`) and a spoken number written in digits (`1973`).
- **`natturufraedi/hljod/kafli01/narration.txt`**, written only by `voice.py`.
- **`natturufraedi/.gitignore`** gains `*.part`, for stray partial downloads.
  - `git check-ignore` confirms that the takes, `*.align.json`, `*.stt.json`, voice.wav/mp3 and words.json are not ignored.
  - `__pycache__/` is already ignored, and `.pytest_cache` ignores itself.
- **README**: a 4-line usage block for chapter narration.

## TDD evidence
- **RED:** `python3 -m pytest tests/test_align_to_words.py -q` gave `7 failed`.
  - 5 failed with `ModuleNotFoundError: align_to_words`.
  - 1 failed with `ModuleNotFoundError: stt_check`.
  - 1 failed with `FileNotFoundError: hljod/kafli01/narration.txt`.
- **GREEN:** after the implementation and `voice.py hljod/kafli01 narration`, the same command gave `7 passed`.
- **Scorer test:** I added the formatting-only test after take 1. It went RED (1 failed, 7 passed), then GREEN (8 passed).
- **Narration guard:** after I added the respellings to the handrit, the narration test failed, as it should, until `voice.py` rewrote narration.txt.
- **words.json tests**, added after take 2: words.json equals the script word for word, the count equals word_count, `i`, the order and TOTAL are in range, and words.json must come from a take made from the current narration.txt.
  - With take 1's words.json put back temporarily, the test failed (RED): `[('take-1.align.json', False)]`, because take 1's text is not the current narration.
  - With take 2's words.json restored, it passes: 10/10.
- **Final full run:**
  - `python3 -m pytest tests -q`: 43 passed.
  - `npx vitest run`: 16/16 passed.
  - `npx tsc --noEmit`: exit 0.
  - `handrit_check.py handrit/*.md`: all 10 files OK, exit 0. Chapter 1 is still 218 words.

## ElevenLabs quota
- **Before take 1:** 23,003 of 90,000 characters used, so **66,997 remaining** (starter tier). The counter resets on 2026-11-30 at 14:57 UTC.
- **After both takes:** 24,104 used, so **65,896 remaining**.
  - The counter went up by only 1,101, although the two takes sent 1,314 and 1,316 characters.
  - This may be a v4 billing rate or a lagging counter. I am reporting the numbers as read.
- Scribe ran twice, once per take, on about 88 s of audio each time.

## Takes
### Take 1: the first take, using the approved Raddtexti unchanged (1,314 characters)
- **Length:** the raw mp3 is 99.00 s. voice.wav is 88.359 s, which is 2,651 frames. The last word ends at frame 2,653, so TOTAL = 2,671.
- **Scribe:** 207/218 = **94.95 %, below 95 %**. Counting the 8 formatting words as heard, it is 215/218 = 98.62 %. Every mismatch:
  - `brunaslöngur` heard as `brunuslöngur`. This is a non-word (logprob −0.32).
  - `nítján hundruð sjötíu og þrjú` heard as `1973`. This is formatting; the value is correct.
  - `si svona` heard as `sisvona`. Formatting.
  - `risaflekar` heard as `risableklar`. This is a non-word (logprob −0.33).
  - `jafnhratt` heard as `jafn hratt`. Formatting.
  - `dæla` heard as `bæla` (logprob −0.27).
- **Key terms heard correctly:** Heimaey, Eyjamenn, flekaskilum, kvika ×2, storknar ×2, táneglurnar, hraunlampa, sex milljónum tonna, þrjú hundruð fótboltavelli, þúsund stiga, and all the quoted lines.
- **Alignment:**
  - The characters equal the request text.
  - Tags take 0.04–0.07 s each and are not read aloud.
  - No silence is longer than 0.83 s.
  - The `? ... [excited]` prediction pause is 0.54 s raw, which is 0.49 s after tempo.
- **Judgment:** Scribe produced non-words for two content words, which is strong evidence that the TTS slipped there. `risaflekar` sits in the flekaskil explanation, and the raw score is below 95 %. That is a concrete defect, so I made a new take with hyphen respellings, per brief Step 5. `dæla` cannot be respelled with hyphens alone, so I left it alone.

### Take 2: re-take for the misheard `risaflekar` and `Brunaslöngur` (1,316 characters) — CHOSEN
- **Raddtexti changes**, reported as required: `Vopnin? Brunaslöngur!` became `Vopnin? Bruna-slöngur!`, and `tveir risaflekar færast` became `tveir risa-flekar færast`.
  - These are respellings only, with no change of wording. Ruling 10 makes words.json show `Brunaslöngur!` and `risaflekar`.
  - The checker still passes: 218 words, exit 0.
- **Length:** voice.wav is 87.860 s, which is 2,636 frames. The last word ends at frame 2,638, so TOTAL = 2,656.
- **Scribe:** 209/218 = **95.87 %, meets 95 %**. Counting formatting words as heard, it is 217/218 = **99.54 %**. Every mismatch:
  - `brunaslöngur` heard as `brunuslöngur`, again (logprob −0.27).
  - `nítján hundruð sjötíu og þrjú` heard as `1973`. Formatting; the value is correct.
  - `si svona` heard as `sisvona`. Formatting.
  - `jafnhratt` heard as `jafn hratt`. Formatting.
  - `risaflekar` and `dæla` are now heard correctly.
  - All the key terms, numbers and quoted lines listed above are heard correctly.
- **Alignment:**
  - Tags take 0.03–0.07 s each, and the transcript contains no English tag words.
  - Neither hyphen made an audible break: each lasts 0.05–0.08 s inside the word.
  - The longest silence is 0.70 s raw, and no span is rushed or stretched.
  - The `...` pauses after fiskur, Bíddu and ári are 0.46, 0.39 and 0.31 s after tempo.
  - The prediction pause after `kólnar?` is **0.38 s after tempo**.
- **Level:** voice.wav measures −18.3 LUFS integrated, with a peak of −0.9 dB. The Task 8 mix masters it.
- **Judgment:** this take clears the bar and fixes take 1's two errors. I did not make a take 3, for three reasons:
  - The only remaining miss, `brunaslöngur`, is not a key term, and the hyphen respelling did not change what Scribe heard. No other hyphen-only respelling is sensible, and letter swaps are ruled out.
  - It may be a Scribe error. Native ears are the right judge.
  - Three takes stay in reserve for corrections at gate (c).

## Final narration
- `hljod/kafli01/voice.wav`: 87.860 s, 48 kHz mono s16, 8.4 MB.
  - round(duration × 30) = **2,636 frames**.
  - Task 7's formula, frameOf(last word end, 87.929 s) + 18, gives **TOTAL = 2,656**.
  - That is within 1800–2700 (88.5 s), with a margin of 44 frames.
- `src/kaflar/kafli01/words.json`: **218 words**, which equals `word_count(Raddtexti)` = 218.
  - The Raddtexti has 222 whitespace tokens. The difference is 3 tags plus 1 standalone `...`, which is a pause and not a word.
  - No word contains a hyphen.
  - `wordAt` can find Heimaey, flekaskilum, risaflekar, kvika (×2), storknar (×2), táneglurnar, hraunlampa, Eyjamenn and brunaslöngur.

## Files committed (dea328f)
| File | Bytes |
|---|---|
| hljod/kafli01/voice.wav | 8,434,664 |
| hljod/kafli01/voice.mp3 | 2,109,933 |
| hljod/kafli01/take-1.mp3 | 1,584,526 |
| hljod/kafli01/take-2.mp3 | 1,575,331 |
| hljod/kafli01/take-1.align.json | 51,644 |
| hljod/kafli01/take-2.align.json | 51,778 |
| hljod/kafli01/take-1.stt.json | 52,832 |
| hljod/kafli01/take-2.stt.json | 52,838 |
| hljod/kafli01/narration.txt | 1,473 |
| src/kaflar/kafli01/words.json | 13,619 |
| tools/voice.py | 5,601 |
| tools/align_to_words.py | 2,985 |
| tools/stt_check.py (moved from voice/) | 3,789 |
| tests/test_align_to_words.py | 7,002 |
| handrit/kafli-01.md (2 respellings) | 17,836 |
| .gitignore (`*.part`) | 60 |
| README.md (usage block) | 3,465 |

Nothing is over 50 MB. Geysir's `voice/tts.py`, `narration.txt` and `words.json` are untouched, and so is `geysir-short/`.

## Concerns
1. **`Brunaslöngur` (the hook, about 4.4–5.5 s in voice.mp3).** Scribe heard `brunuslöngur` in both takes, a non-word with low confidence. The voice may be colouring the `a` towards `u`, or Scribe may be mishearing it. Please ask the user to listen to this word at gate (c). If it is wrong, the fix is a re-take with a respelling the user suggests; no hyphen-only option is left that I trust.
2. **The prediction pause has collapsed.** The `? ...` after "ef það kólnar?" is 0.38 s after tempo. That is no longer than a normal sentence break (0.4–0.6 s), not the Skotlisti's "Ein sekúnda af þögn (spáhlé)".
   - I did not spend a take on it. A pause tag is a speculative fix that could be read aloud, and TOTAL is already at 2,656 of 2,700.
   - Options:
     - (a) Task 7 holds the visual beat over the short pause.
     - (b) Splice about 0.6 s of silence into voice.wav at 57.75 s and add 0.6 s to every later word. That is a pipeline change, so it is the controller's or user's call. TOTAL would become about 2,674.
     - (c) Try a pause tag on a gate (c) re-take.
3. **The speech rate is slower than the checker assumes.** Measured: 218 words in 87.9 s is 2.48 words/s, against the checker's 2.56. The checker said "um 85 s"; the real figure is 88.5 s including the tail.
   - At this rate, TOTAL ≤ 2700 allows about 221 words.
   - Chapters 3, 4, 6, 7, 8, 9 and 10 have 222–227 words. Chapter 4, at 227 words, would be about 91.5 s.
   - Their length check at voice time may fail. Consider lowering `MAX_WORDS` or `WORDS_PER_S` in `handrit_check` (not changed here).
4. **Quote marks in words.json.** Words carry the script's `„` and `“` (`„Bíddu...`, `lið.“`), the same way Geysir's words keep their punctuation. `norm`/`wordAt` ignore them, but Task 7's captions should strip them if they are not wanted on screen.
5. **The respelling changes the approved script file.** The two hyphens are in `handrit/kafli-01.md`'s Raddtexti so that narration.txt == raddtexti holds for the chosen take. The Handrit and Skotlisti tables keep the unhyphenated words. Captions are unaffected.
6. **Smaller points:**
   - `stt_check --from` re-scores against the folder's *current* narration.txt, not the take's own text.
   - The quota counter rose less than the characters sent (1,101 against 2,630).

## Fix round 1 (Rulings 21 and 22): commit `8150f85` "Kafli 1: spáhlé í talsetningu", pushed

Take 2 is still the chosen take. There was no new ElevenLabs take and no Scribe run, because the audio changed only by the silence splice.

### Ruling 21: the prediction pause, as a tested pipeline step
- **New option:** `voice.py <folder> pick <n> <words.json> [--pause-after <word>#<nth> <seconds>]...`. It can repeat, and pauses are applied in order.
  - **Addressing:** `word_at` uses the same `norm` and nth rule as `wordAt` in timing.ts. An unknown word raises `ValueError("word not found: <text>#<nth>")`.
  - **Splice window:** it runs from the end of the word's last letter (`speech_ends()` in align_to_words, from the character alignment) to the next word's start.
    - I did not use words.json's `end` for the window start. That `end` includes the trailing `?`, and ElevenLabs puts the whole pause inside the `?` span (57.50–57.93 s here). Starting at `end` would have left only a 60 ms window right before the onset of "Það".
  - **Splice point:** inside that window, the point with the lowest energy over 20 ms. If several points tie, it takes the middle of the longest tied stretch.
  - **Insert:** exactly `round(seconds × sr)` zero samples go in at the splice point, with a 4 ms linear fade on each side. Every other sample is bit-identical, shifted by n.
  - **Shift:** every word time at or after the splice point moves by n/sr. Earlier times stay.
    - The paused word's own `start` stays.
    - Its `end` moves, because its trailing `?` span now holds the longer pause. In words.json, `kólnar?` runs 57.119–58.549 s.
- **voice.mp3** is re-encoded from the new voice.wav.
- **Persisted:** `hljod/kafli01/pick.json` holds `{take: 2, words, pause_after: [["kólnar#0", 0.62]], splices: [{after, at_sample, samples, sample_rate, fade}]}`.
  - `voice.py hljod/kafli01 pick`, with no further arguments, re-runs the pick from pick.json. I checked that the re-run reproduces voice.wav, voice.mp3, words.json and pick.json byte for byte (sha1).
  - The README records the command.
- `pick` raises an error if TOTAL falls outside 1800–2700. The artefact tests assert the range too.

### Result
| | Before | After |
|---|---|---|
| Splice point | – | **57.743 s** (sample 2,771,666 at 48 kHz) |
| Silence after "kólnar?" (ffmpeg silencedetect −40 dB) | 0.38 s (57.56–57.94) | **1.00 s** (57.561–58.561) |
| Silence after "kólnar?" (`quiet_run`, 10 ms frames, −40 dBFS) | 0.40 s | 1.02 s |
| Samples inserted | – | 29,760 = 0.620 s exactly |
| voice.wav | 87.860 s | **88.480 s** (4,247,053 samples) |
| round(duration × 30) | 2,636 | 2,654 |
| Last word end, then TOTAL = frameOf + 18 | 87.929 s, then 2,656 | 88.549 s, then **2,674** (≤ 2700) |

- The 20 ms on each side of the splice peaks at 2 and 1 (16-bit), so the splice cannot click.
- The first later word, "Það", moved from 57.99 to 58.612 s.

### Ruling 22: speech rate
- `handrit_check.WORDS_PER_S` changed from 2.56 to 2.48. The 230-word cap stays; the comment now notes that 230 words is about 93 s.
- No existing test pinned the old figure. A new test pins the new one: the fixture prints "168 orð, um 68 s".
- The CLI now reports chapters 1–10 at 88, 89, 90, 92, 88, 90, 90, 90, 90 and 90 s, and still exits 0. No chapters were trimmed.

### Test evidence
- **RED:** `python3 -m pytest tests -q` gave `8 failed, 42 passed`.
  - The 5 new `tests/test_voice.py` tests failed with `ImportError: pause_after`.
  - The 2 artefact tests failed because pick.json and `shift_words` did not exist yet.
  - The rate test failed: the CLI still printed "um 66 s".
- **New and changed tests:**
  - `test_voice.py` checks these on synthetic tones:
    - the splice lands in the quiet stretch, the inserted length is exact in samples and all zero, and the audio before and after the splice is untouched;
    - `quiet_run` measures the pause before (1.20–1.62 s) and after (+0.62 s);
    - all later words shift by n/sr, no earlier word moves, and the paused word keeps its start;
    - `word_at` follows norm, nth and the default nth of 0;
    - an unknown word raises "word not found: storknar#1" or "word not found: hraun#0".
  - In `test_align_to_words.py`, the old provenance test is replaced by two tests:
    - words.json equals take 2's words with pick.json's splices applied, and take 2 was made from the current narration.txt;
    - voice.wav holds 29,760 zero samples at the recorded splice, with 0.9–1.2 s of quiet around it.
  - The old unit tests still pass after the `_tokens` refactor in align_to_words.
- **GREEN, final run:**
  - `python3 -m pytest tests -q`: **50 passed**.
  - `npx vitest run`: 16/16 passed.
  - `npx tsc --noEmit`: exit 0.
  - `handrit_check.py handrit/*.md`: exit 0.

### Files changed in this round
- New: `tests/test_voice.py` and `hljod/kafli01/pick.json`.
- Changed:
  - `tools/voice.py`, `tools/align_to_words.py` and `tools/handrit_check.py`;
  - `tests/test_align_to_words.py` and `tests/test_handrit_check.py`;
  - `src/kaflar/kafli01/words.json`;
  - `hljod/kafli01/voice.wav` (8,494,150 B) and `voice.mp3` (2,124,909 B);
  - `README.md`.

### Remaining concerns
- Concern 1, `Brunaslöngur`, still stands for gate (c).
- Concern 2, the prediction pause, is resolved.
- Concern 3 is now visible in the checker's honest estimates: chapters 3, 4 and 6–10 come out at 90–92 s. They get their trims at their own voice step, as the controller logged.
- `handrit_check`'s word-count error message still says "(60–90 s)" as the target range. I left it unchanged.
