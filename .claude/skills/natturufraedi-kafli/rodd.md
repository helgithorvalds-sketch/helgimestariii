# C. Narration (rödd)

**The voice:**
- the user's ElevenLabs voice "Íslensk kennslurödd (kona)", `vuKNwSXHmXUQ2BKzoJCH`;
- model `eleven_v4`, `language_code: "is"`, speed 1.0;
- then sped up with `atempo=1.12` (`natturufraedi/pipeline.json` `tempo`).

The narrator reads every line, the characters' lines included. Never switch voices.

Commands run from `natturufraedi/`. The key is injected by the proxy (header `xi-api-key: proxy-injected`); there is
no `.env` key to look for.

```bash
python3 tools/voice.py hljod/kafliNN narration     # narration.txt from the Raddtexti (free)
python3 tools/voice.py hljod/kafliNN 1             # runs handrit_check --strict first; take-1.mp3 + take-1.align.json (PAID, ~530 credits)
python3 tools/stt_check.py hljod/kafliNN/take-1.mp3 --out hljod/kafliNN/take-1.stt.json   # ≥ 95 % of words heard back
```

## Reading a take before you pick it

**Mishearings.** Check `take-N.stt.json`. Words the STT check didn't hear are the risk words. Typical ones:
- place names: Skeiðarársandur, Gígjukvísl, Þvottalaugunum;
- long compounds;
- a word swapped for a near one ("of hlýtt" read as "heitt");
- stressed made-up words ("Ímyndaða").

Fix them with a respelling in the Raddtexti only (a hyphen at the join, e.g. `Gígju-kvísl`), then take again. A
kill mid-take resumes from the saved response without paying again.

**Length.** TOTAL = floor(last word end × 30 + 0.5) + 18 must be within the chapter's cap: `pipeline.json` `maxTotal`
(2700, i.e. 90 s) unless `maxTotalBy` names the chapter (05, 07 and 09 have 3000, about 100 s, by the user's
"finish this" in Ruling 29). If it is over, trim words, not the pause, and that needs the user's OK (§3 of SKILL.md).
A new exception is the user's call too, and goes into `maxTotalBy`, never into a raised `maxTotal`.

**Budget.**
- At most 5 takes per chapter.
- Log `character_count` (`GET /v1/user/subscription`) before and after each take.
- Stop with BLOCKED if one call costs over 10,000 credits.

## Pick + the prediction pause

```bash
python3 tools/voice.py hljod/kafliNN pick <take> src/kaflar/kafliNN/words.json --pause-after "<word>#<nth>" <seconds>
```

`pick` writes `voice.wav` (48 kHz mono, tempo applied, pause spliced), `voice.mp3`, `words.json` and `pick.json`. It
checks everything before it writes.

**`<word>#<nth>`** addresses the word the way `wordAt` does:
- normalised text, with punctuation and case stripped;
- `nth` counts from 0 over the whole words list.

Example: Kafli 02's pause is after "sér?", the second "sér" in the text, so it is `sér#1`. Look the nth up in the
align or words file. Never guess it.

**`<seconds>` is not 1.0.** The target is about 1.0 s of total silence, so you insert 1.0 minus the natural silence
already there.
- `pick` prints `silence X s -> Y s`.
- Run it, read X, and re-run with `1.0 − X`. Kafli 02 inserted 0.61 s; Kafli 03 inserted 0.42 s.
- Inserting a flat 1.0 s gave 1.4–1.6 s pauses, which was too long.

**After the pick:**
- `python3 -m pytest -q tests/test_voice.py`. Its `CHAPTERS` covers 02–10 and `PAUSE_WORD` names each chapter's
  pause word. Extend both for a new chapter.
- Commit `Kafli NN: rödd` and push.

## Gate (c)

Send the user `hljod/kafliNN/voice.mp3` (SendUserFile), plus a short list of spots worth an ear: the timestamp and
the word, for every risk word.

- **A word they flag:** one respelling and one re-take of that chapter only.
- **A re-voice after the timeline or music exists:** it moves every anchor. Re-run the story tests, export
  `shots.json` again, and the music's `check_music` will name the stale section. It costs a regeneration, within
  the cap.
- **When the user says "go on" / "farðu í hreyfimyndirnar"** without commenting on the voice: treat (c) as passed
  for the recordings they have. Record it in STADA.md, and tell them a word they flag later costs only one re-voiced
  line.
