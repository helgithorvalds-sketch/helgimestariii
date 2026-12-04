# A–B. Topic and script (handrit)

## A. Picking a topic for a new chapter

- **Curriculum.** The criteria come from Aðalnámskrá 2024, Kafli 22 Náttúrugreinar ("Við lok 7. bekkjar getur
  nemandi: …"). Notes: `docs/natturufraedi/rannsokn/namskra-7-bekkur.md`. Terms (íðorð) follow the textbooks
  *Náttúrulega* / *Auðvitað* exactly.
- **What exists.** Look at the spec's chapter table (`docs/superpowers/specs/2026-11-27-natturufraedi-myndbond-design.md`
  §6) and `natturufraedi/handrit/`. Never duplicate a chapter's core idea: weather and climate is already Kafli 03
  (greenhouse effect). A new chapter on a covered area needs a different single idea, for example "veður vs.
  loftslag" or "af hverju er Ísland hlýrra en breiddargráðan segir".
- **Offer the user 2–4 angles and recommend one.** Each angle has:
  - one core idea (one sentence a 12-year-old can repeat);
  - a TRUE Icelandic hook (an event, a place, a person) with a source;
  - the curriculum criterion it serves.
- Wait for the answer.
- **Then record the chapter before writing the script.** The chapters 2–10 plan has no recipe for a new one, so
  add all three:
  1. its row in the spec's chapter table;
  2. a `### Task NN.1`–`NN.4` section in the current plan, with the chapter's parameters, the way chapters 2–10
     have them:
     - new and reused sets;
     - lights;
     - cast and expressions;
     - boards;
     - the pause word;
     - the music mood and SFX;
  3. a row in `natturufraedi/STADA.md`.
- Commit and push.

## B. The script file `natturufraedi/handrit/kafli-NN.md`

Copy the structure of an existing script; `handrit/kafli-03.md` and `kafli-10.md` are good models. In order:

1. `# Kafli NN – <titill>`, then a short intro paragraph:
   - the story;
   - the core idea (kjarni);
   - the cast and the one emotional arc (e.g. sorg → skilningur → ábyrgð);
   - the new íðorð, **at most 3**, in bold.
2. `## Staðreyndir og heimildir`: each fact as a bullet with its source URL(s). Every number on screen traces to
   one of them.
3. `## Handrit`: a table `| Taktur | Lína |` with the beats below.
4. `## Skotlisti`:
   - First a paragraph naming the **svið** (scene ids in backticks, e.g. `ok`, `herbergi`, `bord` for boards), what
     each one shows, and the caption rules.
   - Then the table `| # | Á skjá | Persóna – tilfinning | Yfirlag |`:
     - Expressions come from the face library (`src/shared/look/toon.ts` `Expr`): neutral, stern, grin, laugh,
       whistle, nervous, shock, relief, relief_open, dazed, pained, smile, smile_closed, lick, curious. Amma uses
       `gomul`.
     - Exactly one row holds the prediction pause and contains the word **"spáhlé"**.
     - One row says **"Tónlistin skiptir um gír"**: where the music turns from tension to curiosity.
5. `## Raddtexti`: the exact voice copy. Optional leading emotion tags like `[curious]`; characters' lines as
   quoted speech in „…“. The narrator reads everything.

### The story formula (every chapter; spec §7.1)

1. **Krókur (0–4 s):** the absurd or high-stakes true fact in sentence one. No intro, no "í dag ætlum við að læra".
2. **Sögusvið:** year, place, a named person, and one concrete detail, in 1–2 sentences.
3. **Stigmögnun:** 2–4 beats joined by "en…" or "þannig að…", never "og svo…".
4. **Spurningin:** the question or myth the viewer already has, plus the prediction beat "Hvað heldurðu að …?",
   which gets the spliced ~1 s pause.
5. **Vendipunktur:** "Málið er nefnilega að…", the one core idea named with its íðorð:
   - give ONE analogy from Icelandic kid life (sundlaugin, heiti potturinn, kakó, ullarhúfan, sængin,
     frystikistan…);
   - spell out what maps to what;
   - show it literally on screen.
6. **Tala → samanburður:** every big number gets a familiar comparison (e.g. Olympic pools per second).
7. **Afleiðing:** what it means for Iceland and for "þú".
8. **Bakhlaup:** a short callback twist that ends on the last word.

**Rules:**
- One core idea and ≤ 3 new terms, each explained in the same or the next sentence.
- Jokes are true facts.
- Never describe what the viewer already sees.
- **Write the hook last.**
- Kári (12) is the sceptic whose wrong guess gets busted; Sóley (12) is curious and brave and asks the questions;
  Amma links to history.

### Icelandic for the voice engine (spec §7.2)

- **Voice:** spoken and natural, talking to "þú"; sentences of about 8–14 words; present tense in stories; no
  anglicisms.
- **Numbers as words.** Numbers, years, units and dates are written as words: "nítján hundruð níutíu og sex", "sex
  milljónir tonna".
- **No abbreviations.** `handrit_check.py` rejects t.d., o.s.frv., þ.e., km, m., °C, %, ca., u.þ.b. and others.
- **Respellings.** Phonetic respellings go in the Raddtexti only, after a take shows a mispronunciation, e.g.
  `Gígju-kvísl`.

### Length: check before anyone reads it

```bash
python3 tools/handrit_check.py --strict handrit/kafli-NN.md
```

- **The estimate** is words / 2.48 + 0.6 s + 1.0 s per "spáhlé" row, and it must be ≤ 90 s. In practice that means
  ≤ 218 words. Trim whole clauses, never a fact a board shows.
- **Over 90 s.** If the story truly needs more, that is the user's call: offer to keep it at about 100 s
  (TOTAL ≤ 3000, recorded per chapter in `pipeline.json` `maxTotalBy`), or cut about 10 s. Never decide it silently.
  `handrit_check.py --strict` reads the same per-chapter cap.

### Gate (b)

Send the user the Raddtexti (and the hook line on its own) in Icelandic. Ask them to read it as a native speaker.
Nothing is voiced until they say yes. Commit the script (`Kafli NN: handrit`) and push.
