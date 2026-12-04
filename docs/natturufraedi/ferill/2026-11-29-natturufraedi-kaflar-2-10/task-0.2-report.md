# Task 0.2 report — narration for chapters 2–10

**Status: BLOCKED (for chapters 05 and 07 only).** Seven chapters (02, 03, 04, 06, 08, 09, 10) are voiced, tested,
committed and pushed. Chapters 05 and 07 cannot fit 90 s with the pause unless content the rules protect is cut, so
I stopped them after one take each. Measured options for both are below; each needs the user's choice.

Base b0ef5ba → HEAD 86cdba4, branch `claude/amazing-gauss-pxcxzh`, pushed.

## Test evidence

**RED, before the trims** (Step 1). These are the new `test_chapter_script_passes_strict` (02–10) and
`test_chapter_lengths` (02–10) tests:
```
8 failed, 1 passed, 9 skipped
FAILED test_chapter_script_passes_strict[02|03|04|06|07|08|09|10]   (05 passed: 218 words)
SKIPPED test_chapter_lengths[02..10]: "Kafli NN has no picked voice yet"
```
- `test_chapter_lengths` asserts five things:
  - `narration.txt == raddtexti + "\n"`;
  - the picked take's `align.json` request text equals the Raddtexti;
  - the `words.json` word count equals `word_count`;
  - `1800 ≤ frameOf(last end) + 18 ≤ 2700`;
  - exactly one pause, `[<PAUSE_WORD>#n, 1.0]`, with one splice, landing on a word that ends in "?" and has
    "heldurðu" within the 12 words before it.
- This test went from skipped to GREEN per chapter. It was never RED on its own, because `pick` refuses a take over
  2700. That refusal happened 3 times: 02 take 1 at 2724, 03 take 1 at 2767, 09 take 3 at 2701.
- To show it can fail, I mutated Kafli 02's committed files, then restored them; each mutation is RED:
  - an extra line in narration.txt fails the narration assertion;
  - removing the pause fails with `0 == 1`;
  - moving the last word's end to 89.5 s fails with `2703 <= 2700`;
  - moving the pause to `sér#0` fails the "?" assertion.

**GREEN** (Step 4, `python3 -m pytest -q`):
```
129 passed, 2 skipped — SKIPPED test_chapter_lengths[05], [07] (no picked voice: BLOCKED)
```
Also: `python3 tools/handrit_check.py --strict handrit/kafli-*.md` exits 0 for all ten scripts.

Two existing tests relied on Kafli 4 being too long as committed, and they would have broken once it was trimmed:
- `tests/test_handrit_check.py::test_kafli_04_as_committed_fails_strict` is now `test_kafli_04_untrimmed_fails_strict`;
- `tests/test_voice.py::test_take_runs_the_strict_check_before_it_pays` is updated the same way.

Both now pad the trimmed script back to its original 227 words, keeping the original assertions ("93.1 s",
"227 orð, 1 spáhlé"). The first test file is outside the brief's file list. 0.1b did not touch it.

## What I learned about length

- The strict estimate (2.48 words/s) fits Chapter 1, but chapters with longer words run longer. Measured pace
  follows letters more than words: 0.081–0.088 s per letter after tempo.
- Take-to-take variance is large. Chapter 02's take 1 was about 90 frames slower than takes 2 and 3. Same-text
  re-rolls differed by 12–45 frames.
- A take cost 523–597 credits, not 1.5k; a Scribe check costs about 27.
- For each over-long take I measured how many frames each candidate cut occupies in that take. `cutsim.py` in my
  scratchpad does this, using word starts and ends from the alignment. I then cut until the estimate was about
  2650–2690. Function words save only 4–15 frames each, so the brief's "12 frames per word" overestimates
  what they save.

## Per chapter

TOTAL is in frames (30 fps, pause included). STT is from `stt_check`. "Adjusted" counts numbers that Scribe wrote as
digits, and compounds it split with a space, as heard. I checked every digit value against the script.

| Ch | Words | Takes (TOTAL) | Picked | STT raw / adjusted | Pause | voice.wav | TOTAL | Credits |
|---|---|---|---|---|---|---|---|---|
| 02 | 215 | 1: 2724 · 2: 2594 · 3: 2581 | 3 | 97.67 % / 100 % | `sér#1` | 85.364 s | **2581** | 1,658 |
| 03 | 212 | 1: 2767 · 2: 2641 | 2 | 91.51 % / 100 % | `sæng#1` | 87.360 s | **2641** | 1,102 |
| 04 | 219 | 1: 2656 · 2: 2632 · 3: 2656 | 3 | 97.26 % / 99.09 % | `bremsurnar#0` | 87.857 s | **2656** | 1,719 |
| 05 | 218 | 1: 2975 | — | 99.08 % | (`sjái#0`) | — | BLOCKED | 627 |
| 06 | 219 | 1: 2607 · 2: 2562 | 1 | 97.26 % / 99.09 % | `hana#0` | 86.218 s | **2607** | 1,137 |
| 07 | 218 | 1: 2971 | — | 100 % | (`sig#0`) | — | BLOCKED | 591 |
| 08 | 210 | 1: 2757 · 2: 2669 · 3: 2686 | 3 | 99.52 % / 100 % | `mikið#0` | 88.862 s | **2686** | 1,707 |
| 09 | 212 | 1: 2776 · 2: 2647 · 3: 2701 | 2 | 99.53 % | `spil#1` | 87.573 s | **2647** | 1,709 |
| 10 | 219 | 1: 2542 · 2: 2549 | 1 | 96.80 % / 99.54 % | `ekki#0` | 84.077 s | **2542** | 1,098 |

**Credits:** 11,348 in total (26,332 → 37,680 of 90,000; 52,320 left). No single call came near 10,000. Per-chapter
totals are taken from the counter between chapters. The counter lags: voice.py logged Chapter 09 take 3 as
"cost 27", but the take cost about 541.

No picked take has clipped samples (peaks −0.7 to −1.6 dBFS), and none has an internal silence longer than 1.17 s.
Chapter 03's 1.17 s gap is a natural pause after "talan?". All picked takes end cleanly.

### Kafli 02 — 220 → 215 words
Trims (before → after — what was lost):
- „Stórir ísjakar berast með flaumnum.“ → „Ísjakar berast með flaumnum.“ — "big" (icebergs).
- „„Bíddu... vatn er mjúkt! Hvernig brýtur það brú?“ spyr Kári.“ → „„Bíddu... vatn er mjúkt! Hvernig brýtur það
  brú?““ — the "asks Kári" tag (he is on screen).
- „[curious] „En hvaðan kemur allt grjótið?“ spyr Sóley.“ → „[curious] „En hvaðan kemur allt grjótið?““ — the
  "asks Sóley" tag. The next line, "Úr berginu.", answers it.

Respelling: `Skeiðarár-sandur`. Take 2 was heard as "Skeifarásandur", and that file also ends in a 10 ms burst
(−17 dBFS peak) after the last word. Take 3 is clean.

### Kafli 03 — 222 → 212 words (Skotlisti 32 → 31 shots; 13 boards, unchanged)
- „Krakkar festa skjöld á stein þar sem jökullinn var.“ → „Krakkar festa skjöld þar sem jökullinn var.“ — "on a
  stone" (the stone is on screen).
- „Og þeim fjölgar enn.“ → „Þeim fjölgar enn.“ — "And".
- „Nei, Kári. Ósonlagið er sólarvörn jarðarinnar. Þetta er allt annað mál.“ → „Nei, Kári. Ósonlagið er sólarvörn
  jarðarinnar.“ — "This is a different matter altogether." Row 18 (Sóley shakes her head, stamp ANNAÐ MÁL) is
  removed and the rows are renumbered.
- „Sængin er þá góð.“ → „Sængin er góð.“ — "so".
- „Síðasta setningin á skildinum er skrifuð til þín:“ → „…er til þín:“ — "written".

"Ok" and "Okjökull" were heard correctly in both takes, so there are no respellings. The raw STT is 91.5 % only
because the voiced numbers "2019", "415" ×2, "200" and "280" come back as digits, all with the right values.

### Kafli 04 — 227 → 219 words
- „[curious] „Bíddu... af hverju lyktar vatnið svona?“ spyr Sóley.“ → without „spyr Sóley“ — the tag.
- „Lyktin er af lofttegund sem á upptök sín í kviku djúpt í jörðinni.“ → „Lyktin er af lofttegund úr kviku djúpt í
  jörðinni.“ — "that has its origin in" becomes "from"; the fact is unchanged.
- „„En þegar ég er búinn í sturtu er orkan bara horfin!“ segir Kári.“ → without „segir Kári“ — the tag.

Respelling: `Þvotta-laugunum`. Take 1 was confidently heard as "þvottalögunum" (vowel error). Takes 2 and 3 have
the right vowel, but Scribe writes "þvottalaugum". All three takes give the ending similar time in the alignment.
Take 3 has the best mean Scribe confidence. "búinn" is heard as "búin", which sounds the same.

### Kafli 05 — BLOCKED (218 words, no trims needed for strict)
Take 1 measured TOTAL 2975, 275 frames (9.2 s) over. It has the most letters of any script: 1,124, against
Chapter 1's 1,003. Every cut that touches no board, hook, prediction, analogy, callback, number comparison or
new-term gloss reaches only about 2799. That set is "spyr Sóley", "segir Kári", "Hárið rís upp.", "Þannig að",
"kemur inn og", "En" (úti), "Og" (á kvöldin) and "einmitt". Options, measured on take 1, for the user:
- **5-A (recommended):** drop Kári's misconception exchange, „„Nei, þetta er sólarljós sem speglast í hafísnum,“
  segir Kári. Nei, Kári. Sólin er löngu sest.“ (rows 12–13, including the board "SÓLIN SEST"). Also cut
  „spyr Sóley“, „kemur inn og“ and „einmitt“. Estimate: about 2676. Adding „Hárið rís upp.“ brings it to about 2625.
  Sóley's question "eru norðurljósin líka neistar?" remains, answered directly by "Málið er nefnilega…".
- **5-B:** drop board 18, „Rafeindir á ferð: það er rafmagn!“, plus all the small cuts above. Estimate: about 2707,
  still over, so it also needs one more board-level sentence.
- Not possible under the rules:
  - „Frá Reykjavík til Akureyrar á einni sekúndu!“ is the familiar comparison for 400 km/s that spec §7.1 requires;
  - „örsmáar agnir“ is the gloss of the new term "rafeindir".

Take 1 (`hljod/kafli05/take-1.*`) is uncommitted in the working tree; it is not reusable once the text changes. Two
takes are left.

### Kafli 06 — 224 → 219 words
- „Þannig að dælan er hífð upp.“ → „Hún er hífð upp.“ — "So … the pump" becomes "It". This drops a spec §7.1
  "þannig að" connector; see Concerns.
- „[curious] „Bíddu... fraus það þá bara, eins og vatn verður að klaka?“ spyr Kári.“ → „[curious] „Bíddu... fraus
  það bara, eins og vatn verður að klaka?““ — "then" and "asks Kári". The next line, "Nei, Kári…", names him.

No respellings. Both takes have Scribe writing "koltvíoxíði" (in "Nú er koltvíoxíði frá Hellisheiðarvirkjun dælt")
as "koltvíoxíðið". The word lasts 0.74–0.76 s, like "koltvíoxíð" (0.78 s), and shorter than this take's real
"koltvíoxíðið" (0.88–0.96 s), so it is probably a Scribe bias. "hífð" is heard as "híft", which sounds the same.
Take 1 is picked over take 2 for its pacing (a natural pause before "Málið er nefnilega") and better confidence on
its least-sure words.

### Kafli 07 — BLOCKED (224 → 218 words, strict trims only so far)
Strict trims made:
- „Þannig að Sóley og amma setja pysjuna…“ → „Sóley og amma setja pysjuna…“ — "So". This connector should be
  restored in the resolution (spec §7.1).
- „„Bíddu... af hverju?“ spyr Sóley.“ → without the tag.
- „„Hann rotnar bara og hverfur. Oj!“ segir Kári. Nei, Kári,“ → without „segir Kári“.

Take 1 measured TOTAL 2971 (271 over), with STT 100 %. "rotvera" is one of the chapter's three new terms, so the
decomposer passage stays. Options, measured on take 1. Restoring "Þannig að" adds about 10 frames to each:
- **7-A (no board cut):** drop Kári's misconception line „„Hann rotnar bara og hverfur. Oj!“ Nei, Kári,“, keeping
  „…hann hverfur ekki!“, which then follows "En hvað verður um dauðan fisk?". Also drop „Sóley og Kári eru hjá
  ömmu.“ (row 4), „Þar bíða kettir og bílar.“ (row 9), and the glosses „agnarlítil krabbadýr,“ and „lítill fiskur,“.
  Estimate: about 2650, or about 2660 with "Þannig að". This is 23 words and Kári's emotional arc.
- **7-B:** as 7-A, but keep the glosses and drop the board slam „Sum haustin eru pysjurnar fleiri en fólkið í
  bænum!“ (row 11). Estimate: about 2621. The next line, "En önnur haust koma óvenju fáar", then needs rewording.
- Without Kári's line, even the remaining story cuts leave it at about 2724.

Take 1 (`hljod/kafli07/take-1.*`) is uncommitted. Two takes are left.

### Kafli 08 — 222 → 210 words
- „Bekkurinn hennar Sóleyjar gróðursetur birkiplöntur í hlíðinni ofan við bæinn.“ → „…í hlíðinni.“ — "above the
  town".
- „Og sauðkindin, ný tegund á Íslandi, beit nýju sprotana.“ → „Sauðkindin, …“ — "And".
- „En plantan sem Sóley heldur á er ekki stærri en blýantur.“ → „En plantan hennar er ekki stærri en blýantur.“ —
  "the plant Sóley is holding" becomes "her plant".
- „„Bíddu... hvaðan fær plantan efni í heilt tré?“ spyr Sóley.“ → without the tag. Kári's reply keeps
  „segir Kári“.
- „Með orkunni úr því búa þau til sykur…“ → „Með orkunni búa þau til sykur…“ — "from it".
- „Og úr sykrinum verður viðurinn til.“ → „Úr sykrinum verður viðurinn til.“ — "And".
- „Þannig að nú þekur birkið…“ was cut for take 2, then restored for take 3 (spec §7.1), so it is unchanged in the
  end.

No respellings. "grænukorn" is heard as "grænu korn", a formatting difference.

### Kafli 09 — 224 → 212 words (Skotlisti 31 → 29 shots; 15 boards, unchanged)
- „Þannig að hann er kokhraustur.“ → removed — "So he's cocky." (row 6, caption KOKHRAUSTUR).
- „…af hverju byrjaðirðu að stækka einmitt núna?“ → „…að stækka núna?“ — "right" (now).
- „…er það næstum tveir metrar, eins og pabbi Kára!“ → „…er það næstum tveir metrar!“ — "like Kári's dad!" (row
  19). The number and its slam stay; see Concerns.
- „…og pabbi hans helminginn af sínum.“ → „…og pabbi helminginn af sínum.“ — "his".
- „…frá báðum foreldrum, og líka af mat.“ → „…, og af mat.“ — "also".

Respelling: `hurðar-karminn`. Scribe still writes "hurðarkarmann" (logprob −0.3, and not a real word form). The
second vowel measures as a close vowel: F1 about 230–285 Hz, like the "i" in "minnkuðu", not an "a" at about
650–900 Hz. So the voice says "-karminn".

Take 3 tried restoring "eins og pabbi!" and came out at 2701 (one frame over); it also heard "byrjaðirðu" as
"byrja þeir". It is committed but not picked, and the script is back to the take-2 text.

### Kafli 10 — 223 → 219 words
- „En um jólin er hún bara á lofti í um fjóra tíma á dag.“ → „…í um fjóra tíma.“ — "a day" (the day-length clock
  shows it).
- „„Á veturna er jörðin lengra frá sólinni,“ segir Kári.“ → „„Á veturna er jörðin lengra frá sólinni.““ — "says
  Kári". "Nei, Kári." follows.

No respellings. In both takes Scribe writes "Ímyndaða prikið" as "Ímyndaðu þér prikið". The "þér" lasts only 80 ms,
and the whole word about 0.46 s, which fits the 4-syllable "Ímyndaða". Take 2 also heard "sumarnæturnar" as
"sumarnætturnar", so take 1 is picked.

## Files changed
- `natturufraedi/tests/test_voice.py` and `natturufraedi/tests/test_handrit_check.py`
- `natturufraedi/handrit/kafli-{02,03,04,06,07,08,09,10}.md`. In each, the Raddtexti, the Handrit rows, the
  Skotlisti quotes and the English gist are kept in step. A word-for-word check of Raddtexti against the Handrit
  table and against the Skotlisti quotes passes for all ten chapters.
- `natturufraedi/hljod/kafli{02,03,04,06,08,09,10}/`, for every take made:
  - `narration.txt`, `take-N.mp3`, `take-N.align.json` and `take-N.stt.json`;
  - `voice.wav`, `voice.mp3` and `pick.json`.
- `natturufraedi/src/kaflar/kafli{02,03,04,06,08,09,10}/words.json`
- Uncommitted, by the "finished chapters only" rule: `natturufraedi/hljod/kafli05/` and `natturufraedi/hljod/kafli07/`.
  Each holds narration.txt and take 1's mp3, align.json and stt.json. These are paid takes; keep them.

Commits: 9fee366, 7845750, 4502132, d46e466, e2af8f2, 6a41199, 2b9f7d1, 7a0e54d, a725cc5, 86cdba4.

## Concerns
1. **BLOCKED 05 and 07.** The user needs to choose among the options above. Gate (c2) can only send 7 of the 9
   voices until then.
2. **Spec §7.1 deviations that are still in:**
   - **Kafli 06:** „Hún er hífð upp.“ is missing its "þannig að" connector. Restoring „Þannig að dælan er hífð upp.“
     makes 221 words, so two other words must go (for example "Og" in "Og klaki", and "saman"). That needs take 3.
   - **Kafli 09:** "næstum tveir metrar" lost its familiar comparison, "eins og pabbi!". Restoring it needs a 4th
     take. Cutting "spyr Sóley." to compensate is estimated at about 2647.
3. **Kafli 04, Kári's line.** „„En þegar ég er búinn í sturtu er orkan bara horfin!““ has no speaker tag and no
   "Kári" vocative after it, so a listener may not hear that Kári says it. Restoring „segir Kári“ needs two other
   words cut and a 4th take.
4. **Takes used up.** Chapters 02, 04, 08 and 09 have used all 3 takes. A gate (c2) fix there would be a 4th take,
   which needs the controller's approval.
5. **Listen for these at the gate.** Scribe flagged each one, but the evidence above suggests the voice is right:
   - 04 "Þvottalaugunum" (heard "-laugum");
   - 06 "koltvíoxíði" (heard "-íðið");
   - 09 "hurðarkarminn" (heard "-karmann");
   - 10 "Ímyndaða" (heard "ímyndaðu þér").
6. **Chapter 03's raw STT is 91.5 %,** under 95 %, entirely because of numbers written as digits. It is 100 % when
   those count as heard.
7. **Shot counts changed for N.1/N.2.** Chapter 03 has 31 shots (the plan says 32) and Chapter 09 has 29 (the plan
   says 31). Board counts are unchanged.
8. **Commit-message typos:** 6a41199 says voice.wav is 88.4 s (it was 88.3 s, and take 3 replaced it at 88.9 s);
   2b9f7d1 says 87.8 s (it is 87.6 s).
9. **The strict estimate is a poor guide.** Its 2.48 words/s underestimates long-word chapters by up to about
   250 frames. A letter-based estimate would catch this before paying for a take. I didn't change any tool.

## Fix round 1 (ledger Rulings 11–12)

Done: I2 (pauses), I3 (04), I4 (06), M1 (03), M2 (10), M7 (test), and the 09 row-6 Persóna. On hold as asked:
- 09's Raddtexti and voice (I1, I4-09, M6, M3);
- 05 and 07.

### I2: the pause is now 1.0 s of silence, not 1.0 s inserted
- I measured silence with voice.py's own `quiet_run` (10 ms frames under −40 dBFS), the measure `pick` prints. On
  the pilot's voice.wav it gives 1.02 s (0.40 s natural plus 0.62 s inserted).
- Natural silence of each picked take at its pause word: 02 0.39, 03 0.58, 04 (take 3) 0.63, 06 (take 1) 0.63, 08
  0.57, 09 0.52, 10 0.50 s.
- The reviewer's figures (0.61, 0.42, 0.37, 0.37, 0.43, 0.50) are the inserts, 1.0 − natural, and match mine.
- I re-picked with insert = 1.0 − natural, with no API call. Every re-picked voice.wav measures 1.00 s.

### M7: test change
- `test_chapter_lengths` now asserts `0 < inserted < 1.0`, and that voice.wav's silence at the splice is
  1.0 ± 0.05 s (`_pause_silence`).
- A new test, `test_the_pilot_pause_measures_about_one_second`, checks that the measure gives 1.02 s on Kafli 1.
- 09 is marked `xfail(strict=True)` with the reason "held (Ruling 12)", so the mark must be removed when 09 is
  re-picked.
- RED before the re-picks: 6 failed (02, 03, 04, 06, 08, 10), with committed silences of 1.39, 1.58, 1.63, 1.63,
  1.57 and 1.50 s; 09 measured 1.52 s.
- GREEN after: `python3 -m pytest -q` gives 129 passed, 2 skipped (05, 07), 1 xfailed (09).

### I3: Kafli 04, take 4
- „„En þegar ég er búinn í sturtu er orkan bara horfin!““ → „„… horfin!“ segir Kári.“ (restored)
- „Heita vatnið ber líka orku úr jörðinni inn til þín.“ → „Heita vatnið ber orku …“ — "also"
- „… fjögur hundruð metra beint niður...“ → „… fjögur hundruð metra niður...“ — "straight"

That leaves 219 words, with the Handrit, Skotlisti and gist in step. Take 4:
- Scribe: 99.54 % (97.72 % raw; "1930"). "búinn" and "segir Kári" were heard.
- "Þvotta-laugunum" is still written "þvottalaugum", as in takes 2–3.
- No clipping and a clean end. Natural silence 0.54 s, so the insert is 0.46 s.

### I4: Kafli 06, takes 3 and 4
- „Hún er hífð upp.“ → „Þannig að dælan er hífð upp.“ (restored)
- „Og klaki er enn vatn, bara frosið.“ → „Klaki er enn vatn, bara frosið.“ — "And"
- „Í hamskiptum færast byggingarnar bara nær eða fjær …“ → „… byggingarnar nær eða fjær …“ — "only"

That leaves 219 words, in step.

Take 3 is picked:
- Scribe: 99.09 % (97.26 % raw). "koltvíoxíði" is now heard correctly. "hífð" is heard as "híft", which sounds the
  same.
- "of hlýtt" was heard as "of heitt" (logprob −0.05). The vowel measures close to [i] (F1 ≈ 350 Hz,
  F2 ≈ 2760 Hz), not [ei]. **Listen for it at the gate.**
- Natural silence 0.48 s, so the insert is 0.52 s.

Take 4 (same text) is not picked. It hears "hlýtt" correctly, but hears the analogy term "Frumeindirnar" as
"Frumindurnar" (−0.49), and its "ei" vowel measures off (F2 1548 Hz against 1937–2025 Hz in takes 1 and 3).
Takes used: 4 of 5.

### Minors
- **M1:** `kafli-03.md:8`, „skrifuð til þín“ → „til þín“.
- **M2:** `kafli-10.md:26`, the fact bullet now quotes „… í um fjóra tíma“ (without „á dag“).
- **09 row 6** (the „Ég verð alveg eins og pabbi. Tveir metrar!“ shot): Persóna is now „Kári – montinn (`grin`);
  Pabbi – kíminn (`smile`)“.

### TOTAL and pause per chapter, after round 1

| Ch | Take | Pause (inserted) | Silence | TOTAL before → after | Round-1 credits |
|---|---|---|---|---|---|
| 02 | 3 | `sér#1` 0.61 s | 1.00 s | 2581 → **2569** | 0 |
| 03 | 2 | `sæng#1` 0.42 s | 1.00 s | 2641 → **2623** | 0 |
| 04 | 4 | `bremsurnar#0` 0.46 s | 1.00 s | 2656 → **2631** | ≈ 573 |
| 06 | 3 | `hana#0` 0.52 s | 1.00 s | 2607 → **2607** | ≈ 1,142 (takes 3 and 4) |
| 08 | 3 | `mikið#0` 0.43 s | 1.00 s | 2686 → **2669** | 0 |
| 09 | 2 | `spil#1` 1.0 s (held) | 1.52 s | **2647** (held) | 0 |
| 10 | 1 | `ekki#0` 0.50 s | 1.00 s | 2542 → **2527** | 0 |

**Credits:** round 1 used 1,715 (37,680 → 39,395 of 90,000). The task total is 13,063, and 50,605 are left.

**Commits:** 408d975 (02 and the test), 98ec7e6 (03), 54c9843 (08), 4b38e48 (10), ea24ae8 (04), b089af6 (06), 5a63cf3
(09 row 6). All pushed.

### Round-1 concerns
- **Commit-message error:** b089af6's message says "TOTAL 2607 → 2608"; it is 2607 → 2607.
- **Takes left after round 1:** 04 has used 4 of 5 and 06 has used 4 of 5. 02, 08 and 09 are at 3 of 5.
- **09** keeps its 1.52 s pause until it is re-picked. When that happens, remove its `HELD` entry in
  `tests/test_voice.py`; the strict xfail would otherwise fail.
