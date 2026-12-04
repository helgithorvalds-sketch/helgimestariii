# Task 3 report

Status: DONE_WITH_CONCERNS. Commit 5f90357, pushed to claude/amazing-gauss-pxcxzh. I stopped after Step 7 and sent nothing to the user (gate b is the controller's).

## What I implemented
- `natturufraedi/tools/handrit_check.py`
  - `check(path) -> list[str]` returns Icelandic error messages; the list is empty when the script is OK.
  - `raddtexti(path) -> str` returns the Raddtexti section, stripped.
  - `word_count(text)` ignores `[tags]` and tokens with no letters (such as `–` and `...`).
  - CLI: `handrit_check.py <md>...` prints `OK – N orð, um S s` or one line per error, and exits 1 on any error.
  - Checks:
    - the title line `# Kafli NN – …`;
    - the 4 `##` sections are present and in order;
    - every fact bullet has an `http(s)://` link;
    - the Handrit table is `| Taktur | Lína |` and has all 7 beats;
    - the Skotlisti table has the 4 required columns and at least 1 row;
    - the Raddtexti has no digits, none of the 9 listed abbreviations (as whole words, so `straum.` and `BÚMM.` pass), and 150–230 words.
  - Design choices:
    - A beat counts if a Taktur cell *starts with* its name, so "Stigmögnun 2" and "Vendipunktur – líking" both count.
    - Only the first table in a section is read, so a missing `## Skotlisti` heading gives exactly one error.
    - Scene ids are not enforced, because Task 4 may add new scenes.
- `natturufraedi/tests/fixtures/handrit_good.md` is the Geysir short rewritten in the new format. It has 168 words, the same as the real Geysir take.
- `natturufraedi/tests/test_handrit_check.py` has 21 tests:
  - the good fixture gives `[]`;
  - 7 single-fault mutations each give exactly one error containing the expected word: Skotlisti, tölustaf, skammstöfun, orðafjöldi (120 and 240 words), heimild, Bakhlaup;
  - each of the 9 listed abbreviations is caught;
  - word endings are not flagged as abbreviations;
  - tags are not counted as words;
  - `raddtexti()` starts with the fixture's first voice line and is stripped;
  - the CLI exit codes are correct.
- `natturufraedi/handrit/kafli-01.md` is the Chapter 1 script. It has facts with sources, a Handrit table of 15 beats with an English gist, a Skotlisti of 32 rows (one scene per narration fragment, from the given scene set) and the Raddtexti.

## TDD evidence
- RED: `cd natturufraedi && python3 -m pytest tests/test_handrit_check.py -q` gave `21 failed in 0.08s`.
  - 20 failed with `ModuleNotFoundError: No module named 'handrit_check'`.
  - The CLI test failed with exit 2 (no such file).
- GREEN: the same command gave `21 passed in 0.08s`. `python3 tools/handrit_check.py tests/fixtures/handrit_good.md` printed `OK – 168 orð, um 66 s`, exit 0.
- Full suite: `python3 -m pytest tests -q` gave `24 passed`.
- Step 6: `python3 tools/handrit_check.py handrit/kafli-01.md` printed `handrit/kafli-01.md: OK – 215 orð, um 84 s`, exit 0.
- Extra throwaway cross-check: the narration fragments quoted in the Skotlisti and in the Handrit Línur match the Raddtexti word for word. The only difference is the intended respelling `fleka-skilum`.

## Raddtexti
- 215 words, the top of the 170–215 target.
- The measured Geysir rate, from its words.json, is 168 words in 65.64 s, which is 2.559 words/s. That makes this about 84 s, plus the tail and the prediction pause.

## Facts and sources (all in the file's Staðreyndir section)
| Claim | Source(s) | Used how |
|---|---|---|
| Start about 01:55, 23 Jan 1973, about 1 km from the town centre; the fissure ran shore to shore | heimaslod.is Heimaeyjargosið; USGS GIP "Man Against Volcano" (pubs.usgs.gov/gip/heimaey/heimaey.pdf) | "Um miðja nótt rifnar jörðin rétt við bæinn"; clock badge 01:55 |
| About 5,300 residents (5,273 on 1 Dec 1972); nearly all moved to the mainland within 6 h; most went on fishing boats that were in harbour because of a storm, and a few hundred (elderly, patients) by plane | Heimaslóð; USGS GIP | "Nær allur bærinn flýr á fiskibátum" |
| Rough sea and seasickness that night | Heimaslóð | Amma "sjóveik í lestinni" (fictional character, real detail) |
| Lava headed for the harbour mouth (early Feb, and again from 9 Mar); the harbour was the town's economic lifeblood | USGS OF 97-724 lavaoperations.html; Heimaslóð | "mjakast að höfninni… Engin höfn, enginn fiskur… enginn bær" |
| Iceland is on flekaskil; the plates move apart "tæpa 2 cm á ári" | Vísindavefur 2340 and 69081 | "fleka-skilum… Um tvo sentímetra á ári" |
| Toenails grow 1.62 mm/month (≈1.9 cm/yr); fingernails 3.47 mm/month (≈4.2 cm/yr) | Yaemsiri 2010, pubmed 19744178 | toenail comparison (see concern 1) |
| Kvika is molten rock that rises because it is lighter than its surroundings; at flekaskil the crust opens and kvika breaks through | Vísindavefur 4347; MMS Jarðfræðivefur | "Upp í rifuna rís kvika: bráðið grjót" |
| Lava lamp: heated wax expands, its density drops and it floats up | McGill OSS | hraunlampi analogy |
| Kvika on the surface is called hraun; when the melt solidifies (storknun) it becomes storkuberg | Vísindavefur 63785 | storknun |
| Heimaey lava measured 1,030–1,080 °C; basalt practically stops flowing by about 800 °C | USGS GIP | "yfir þúsund stiga heitt"; slam "1000 °C / 10× sjóðandi vatn" |
| Seawater pumped from 6–7 Feb to 10 Jul 1973, about 6 million m³ (≈6.2 million t); the fire brigade began with hoses on 6 Feb | USGS OF 97-724 edintro, fig8, lavaoperations; visiticeland | hook "Brunaslöngur"; "mánuðum saman. Sex milljónum tonna!" |
| Olympic pool ≈ 2,500 m³, so 6 million m³ ≈ 2,400 pools | Wikipedia, Olympic-size swimming pool | on-screen slam sub only |
| Cooled lava formed a solid barrier that stopped the flow behind it; about 4 million m³ of melt became rock | USGS OF 97-724 lavaoperations, edintro | "Hraunið storknar og verður að vegg…" |
| The lava fell only about 100 m short of blocking the harbour entrance; the harbour was saved | USGS OF 97-724 lavaoperations (Sigurgeirsson); visiticeland | "Það munar bara hundrað metrum, en höfnin bjargast!" |
| The island grew by 2.2 km² (2.24); a FIFA pitch is 105 × 68 m, so that is about 300 pitches | Heimaslóð; visiticeland; Wikipedia, Football pitch | "Eyjan stækkar um þrjú hundruð fótboltavelli" |
| New crust is born at flekaskil, and the spreading continues | MMS; Vísindavefur 69081 | "landi sem er enn að verða til" |
| **The harbour got better: the lava tongue now acts as a breakwater against storms (it shuts out the south-east wind); "one of the best in the country"** | USGS GIP ("now acting as a breakwater, helping to protect the harbor from storms"); Heimaslóð Icelandic and English pages | Bakhlaup "ver hana nú fyrir óveðri" |
| Background only: eruption declared over 3 Jul 1973; 417 of 1,350 houses lost; Eldfell just over 200 m (cone above 100 m within 2 days); lava heat used for district heating (first house early 1974; by 1983 a 5 MW plant heated more than 50 % of buildings) | Heimaslóð; is.wikipedia Eldfell; USGS GIP; USGS OF edintro | not narrated |

Claims dropped or changed:
- **Fingernail comparison:** dropped because it is numerically wrong. Fingernails grow about 4 cm/yr, twice the plate rate. Toenails grow about 1.9 cm/yr, so I used those.
- **"12 March" as the date the harbour nearly closed:** I could not find it in the USGS pages I fetched, so I left the date out. The script uses "about 100 m short" (USGS) and the facts give "from 9 March" (Heimaslóð).
- **"World's first lava-heat district heating":** not used, because I found no source.
- **Lava heat used for heating homes:** verified, but cut from the narration for length. It is listed as background.
- **"Harbour more sheltered":** now sourced by two sources and used.
- **1000 °C:** the script says "yfir þúsund", which is true for the Heimaey measurement (1,030–1,080 °C). Vísindavefur gives 1150–1250 °C for typical Icelandic basalt at the surface, so "yfir" holds either way.
- **The Vestmannaeyjar museum page (safnahus.vestmannaeyjar.is):** not used, because its TLS certificate has expired.

## Files changed
- A `natturufraedi/tools/handrit_check.py`
- A `natturufraedi/tests/test_handrit_check.py`
- A `natturufraedi/tests/fixtures/handrit_good.md`
- A `natturufraedi/handrit/kafli-01.md`

## Self-review
- **Beats:**
  - Krókur: an absurd true fact in sentence one.
  - Sögusvið: year, place, Amma at 12 "eins og þú", and a concrete detail (seasick in the hold).
  - Stigmögnun is linked with "En…" and "Þannig að…".
  - Spurningin, then the "Málið er nefnilega að…" pivot.
  - The number gets a comparison (toenails).
  - One analogy with the mapping spelled out ("kvikan er heita vaxið, bergið er vökvinn").
  - Kári voices the misconception ("slökkva í hrauninu"), which is busted by "Hraun er ekki eldur".
  - A prediction beat with a pause ("Hvað heldur þú að gerist ef það kólnar? …").
  - Storknun arrives as the "therefore" that explains the seawater.
  - Afleiðing speaks to "þú" ("landi sem er enn að verða til", which echoes the chapter title).
  - Bakhlaup calls back to the hook: the war with the volcano becomes "eldfjallið skipti um lið".
- **Amma's arc:** fear (lestin) → relief (bjargast) → pride (stofa, row 31).
- **Language:**
  - Spoken, in historical present, addressed to "þú".
  - Every sentence is 14 words or fewer; most are 5–10.
  - New terms: flekaskil, kvika, storknun. "Hraun" and "flekar" are not counted as new.
  - Every number is written as words; no abbreviations.
- **Read aloud:** I swapped "myndar vegg" for "verður að vegg", which is more spoken and parallels "verður aftur að grjóti". I also dropped "Glóandi" because the viewer sees it, and changed "slökktu þau" to "slökktuð þið" because Kári is asking Amma.
- **Words for the native reader to check:**
  - "restina": colloquial; the alternative is "afganginn".
  - "si svona".
  - "Ísland er að rifna": might read better as "…að rifna í sundur", which costs 2 words.
- **Simplification:** "Nær allur bærinn flýr á fiskibátum". Most went by boat, and a few hundred went by plane.

## Concerns
1. **Task 7 BoardPlates** says "2 cm á ári next to a fingernail". That should be a toenail or big toe; the fingernail comparison is 2× off.
2. **Task 7 BoardLayers** (jarðskorpa, möttull, ytri/innri kjarni) would put 3–4 extra terms on screen that the script never explains, which breaks the max-3-terms rule. Skotlisti row 16 instead asks for a cutaway under the gap labelled only KVIKA and FLEKASKIL. I recommend dropping BoardLayers or limiting its labels.
3. **Length:** 215 words is the top of the target. At the measured 2.559 words/s plus the tail and the pause, that is about 85–86 s against a 90 s cap. If take 1 runs long, these cuts cost the least:
   - "Eyjan stækkar um þrjú hundruð fótboltavelli." (6 words; the slam can carry it);
   - "bara si svona" (3);
   - "Það er bráðið grjót," (4).
4. **Respelling:** `fleka-skilum` is preventive (the Geysir convention for compound words), not test-driven. Task 5's `words_from_alignment` as specified keeps the hyphen, so the caption would read "FLEKA-SKILUM". The Geysir words.json stores "goshver" for "gos-hver", so hyphens should be stripped when words.json is written.
5. **Audio tags:** I used only `[excited]` and `[curious]`, the ones proven in Geysir. Kári's quoted line has no tag. Task 5 may want a playful tag there if eleven_v4 supports one in Icelandic.
6. **Report location:** the `.superpowers/` folder is untracked or ignored, so this report is not committed, the same as earlier tasks.

---

# Fix round 1 (commit ad5914f, pushed)

## What changed
### Checker (`tools/handrit_check.py`)
1. **Digits:** any character whose `unicodedata.category` is Nd or No counts as a digit. `CO₂`, `km²` and `½` now give a "tölustaf" error.
2. **Abbreviation matching:** the regex `\w` boundary is replaced by a letter-only boundary (`str.isalpha` on the neighbouring characters).
   - `km²` now hits `km`.
   - `straum.`, `BÚMM.`, `skvetta` and `nrá` still pass.
3. **Abbreviation list:** added `kl.`, `o.fl.`, `skv.`, `nr.`, `ppm` and `℃`.

### Tests
- New: `test_subscript_digit_is_a_digit` (CO₂), `test_km_squared_is_digit_and_abbreviation` (exactly 2 errors: tölustaf, and skammstöfun km), and `test_ppm_is_an_abbreviation`.
- The abbreviation parametrisation now covers all 15 entries.

### Script (`handrit/kafli-01.md`), with Handrit, Skotlisti and Raddtexti kept in sync
2. **Celsius ratio removed:** the slam sub is now "SJÓÐANDI VATN: 100 °C", and "um tífalt suðumark vatns" is gone from the fact line.
3. **"kúrir" → "húkir":** the line is now "Amma húkir sjóveik í lestinni."
4. **No more "restina":** the line is now "Fremsta hraunið storknar og verður að vegg sem stöðvar afganginn."
5. **"Hvað heldur þú" → "Hvað heldurðu":** the caption is now "HVAÐ HELDURÐU?".
6. **Sóley's question is quoted:** „Bíddu… af hverju rifnar jörðin bara si svona?“
7. **Kvika and hraun told apart:**
   - kvika = "bráðið grjót";
   - hraun = "kvika sem komst upp, yfir þúsund stiga heit".
8. **Lava lamp:** the line is now "Hún er léttari en bergið í kring, eins og heita vaxið í hraunlampa."
   - The "lighter" reason is now spoken, and the rock has a referent.
   - The board label reads VÖKVINN = BERGIÐ Í KRING.
   - I cut "Hraun spýtist upp!" to pay for it. Its BÚMM burst moved to "rifnar" in row 5.
9. **Skotlisti row 11 map:** the volcanic belts are shown, with the eastern volcanic zone reaching south-west to Vestmannaeyjar and Heimaey marked at its tip. No crack is drawn through Heimaey.
10. **Last row:** "Eldfell í dag: rauðbrúnt með grænum hlíðum".
11. **No pre-emptive respelling:** `fleka-skilum` → `flekaskilum`. Handrit, Skotlisti and Raddtexti now match word for word.
- **Optional Amma beat (done):** the ending is now Amma's voiced line, „Við unnum stríðið,“ segir amma, „og eldfjallið skipti um lið.“ It replaces "Bærinn vann stríðið… og eldfjallið skipti um lið." Her pride is heard, the callback to the hook is kept, and the video still ends on "lið".
- The Skotlisti is renumbered to 31 rows. The English gist and the speaker note (Sóley, Kári and Amma are quoted) are updated.

## Commands and output
- RED: `python3 -m pytest tests/test_handrit_check.py -q` gave `9 failed, 21 passed`. The failures were the 6 new abbreviations, CO₂, km² and ppm.
- GREEN: `python3 -m pytest tests/test_handrit_check.py -q` gave `30 passed in 0.09s`.
- Full suite: `python3 -m pytest tests -q` gave `33 passed`.
- `python3 tools/handrit_check.py handrit/kafli-01.md` printed `handrit/kafli-01.md: OK – 218 orð, um 85 s`, exit 0.
- Throwaway cross-check: 31 Skotlisti rows, all with valid scenes. The Skotlisti fragments equal the Raddtexti (True), and the Handrit Línur equal the Raddtexti (True), at 218 words.

## Raddtexti
- 218 words, within the ≤ 220 limit.
- At the measured 2.559 words/s that is about 85 s, plus the 0.6 s tail and the prediction pause, so roughly 86–87 s against the 90 s cap.
- If take 1 runs long, these cuts cost the least:
  - "Eyjan stækkar um þrjú hundruð fótboltavelli." (6 words; the slam can carry it);
  - "bara si svona" → "si svona" (1);
  - "Og þú?" (2).

## Remaining notes
- "hraunið" first appears as definite ("En hraunið mjakast…"), because the eruption itself is now only shown on screen. This is natural bridging reference in Icelandic, but the native reader may want to check it.
