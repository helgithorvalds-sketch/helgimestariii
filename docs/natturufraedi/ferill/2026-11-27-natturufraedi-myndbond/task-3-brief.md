### Task 3: Script checker + Chapter 1 script → USER GATE (b)

**Files:**
- Create: `natturufraedi/tools/handrit_check.py`
- Create: `natturufraedi/handrit/kafli-01.md`
- Test: `natturufraedi/tests/test_handrit_check.py` and `natturufraedi/tests/fixtures/handrit_good.md`

**Script file format** (exact headings, in this order):
```
# Kafli NN – <titill>
## Staðreyndir og heimildir      – one bullet per fact: "<fact> — <https://…>"
## Handrit                       – table | Taktur | Lína |
## Skotlisti                     – table | # | Á skjá | Persóna – tilfinning | Yfirlag |
## Raddtexti                     – the exact voice copy (audio tags allowed)
```
`Taktur` must include each of: Krókur, Sögusvið, Stigmögnun, Spurningin, Vendipunktur, Afleiðing, Bakhlaup.
Stigmögnun may repeat.

**Interfaces:**
- Produces: `check(path: str) -> list[str]`, a list of Icelandic error messages, empty when the script is OK.
  CLI: `python3 tools/handrit_check.py handrit/*.md` exits 1 on any error.
- Produces: `raddtexti(path: str) -> str`, the Raddtexti section's text, stripped. Task 5 uses it.
- Word count: Raddtexti words, ignoring `[tags]`. Must be 150–230, which is 60–90 s at the measured 2.56 words/s.

- [ ] **Step 1: Write the failing tests.**
  - The good fixture gives `[]`.
  - Each of these, applied to the fixture, gives exactly one error containing the quoted word:
    - removing `## Skotlisti` → "Skotlisti";
    - `Árið 1973` in Raddtexti → "tölustaf";
    - `t.d.` → "skammstöfun";
    - 120 words → "orðafjöldi";
    - a fact bullet without a URL → "heimild";
    - removing the Bakhlaup row → "Bakhlaup".
  - `raddtexti(fixture)` starts with the fixture's first line.
- [ ] **Step 2: Run the tests to verify they fail.** Run `python3 -m pytest tests/test_handrit_check.py -q`. Expected: FAIL.
- [ ] **Step 3: Implement `check` and `raddtexti`.**
  The abbreviation list is: `t.d. o.s.frv. þ.e. km m. °C % ca. u.þ.b.`
- [ ] **Step 4: Run the tests to verify they pass.** Expected: PASS.
- [ ] **Step 5: Verify the Chapter 1 facts and write `handrit/kafli-01.md`.**
  - Facts to verify, with sources:
    - start 23 Jan 1973, about 5,300 people, most evacuated by the fishing fleet that night;
    - about 6.2 million tonnes of seawater;
    - the lava nearly closed the harbour mouth around 12 March;
    - harbour saved;
    - about 2.2–2.5 km² of new land;
    - Eldfell about 200 m;
    - heat from the lava used to heat homes from about 1983;
    - the plates move about 2 cm a year; kvika about 1000 °C;
    - the eruption declared over 3 July 1973;
    - the fingernail growth rate, for the comparison.
  - The "harbour became more sheltered" claim goes in only with a source.
  - Story follows spec §10: Amma at 12, the same age as the viewer, hook line, "Málið er nefnilega að…" pivot,
    hraunlampi analogy with the mapping spelled out, storknun as the "therefore", callback twist.
  - The Skotlisti names a scene for every line, from this set: `stofa` (today: Amma, Sóley and Kári), `nott` (1973
    town at night, the fissure), `hofn` (boats leaving), `hraun` (the lava front at the harbour), `slongur` (workers
    spraying seawater), `idag` (Eldfell today), `bord` (an explainer board). Each line also names the character
    emotion and the overlay (caption highlight, slam, board).
- [ ] **Step 6: Run the checker.** Run `python3 tools/handrit_check.py handrit/kafli-01.md`. Expected: exit 0.
- [ ] **Step 7: Commit and push.** Then **USER GATE (b)**: SendUserFile `handrit/kafli-01.md` with a short English gist.
  Ask the user to read the Icelandic (or have a native speaker read it) and approve it or send corrections.
  Apply the corrections and re-run Step 6. Task 5 waits for the yes; Tasks 4 and 6 may run meanwhile.

