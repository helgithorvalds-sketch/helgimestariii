# Task 4b report – handrit kaflar 5, 6 og 7

Status: DONE_WITH_CONCERNS. Commit 6f517ad "Handrit: kaflar 5–7", pushed to claude/amazing-gauss-pxcxzh.
Nothing was sent to the user. Chapters 8–10 were not touched.

## Files
- A `natturufraedi/handrit/kafli-05.md` (Rafmagn, segulmagn og norðurljós)
- A `natturufraedi/handrit/kafli-06.md` (Efnin í kringum okkur)
- A `natturufraedi/handrit/kafli-07.md` (Hafið og lífríki þess)

All three copy kafli-01–04's format: title line, intro, Persónur, Tilfinningabogi, "Ný íðorð (3)"; Staðreyndir og
heimildir (every bullet has URL(s); inferences marked "Ályktun mín"; disagreements written into the bullet); Handrit
table with all 7 beats plus an English gist; Skotlisti with its scene set and the 4-column table; Raddtexti.

## Verification
- `python3 tools/handrit_check.py handrit/kafli-0[5-7].md` exits 0:
  - kafli-05: OK – 218 orð, um 85 s
  - kafli-06: OK – 221 orð, um 86 s
  - kafli-07: OK – 225 orð, um 88 s
- `python3 -m pytest tests -q`: 33 passed.
- A throwaway cross-check (scratchpad, not committed) confirms for all three files:
  - the Handrit Línur joined equal the Raddtexti (tags stripped) exactly;
  - every Skotlisti fragment appears word for word in the Raddtexti;
  - the fragments, in shot order, cover the whole Raddtexti exactly;
  - shots are numbered 1..N (30, 30, 34).
- Textbook source: I downloaded the text of **Náttúrulega 1, 2 and 3** from the MMS flipbooks (all pages) and took
  the íðorð and definitions from them: rafeind / stöðurafmagn / segulsvið (N3 bls. 82–90); frumeind / sameind /
  hamskipti / efnabreyting (N1 bls. 117–119, N2 bls. 125–129); fæðukeðja / frumframleiðandi / neytandi / rotvera
  (N1 bls. 23, N2 bls. 15, 18, 113).

---

## Kafli 5 – Rafmagn, segulmagn og norðurljós (218 orð, ~85 s)
- **Hook as written:** "Þú getur búið til ljós með lopahúfunni þinni! Og það er skylt norðurljósunum."
  - Sögusvið: Akureyri, a frosty January evening; Sóley pulls off her lopahúfa, her hair rises.
  - Stigmögnun: "En þegar Sóley snertir hurðarhúninn... ái!" → "Þannig að hún slekkur ljósið og prófar aftur" →
    prediction → "Pínulítinn, bláan neista!" → "En úti logar himinninn grænn." Every beat carries the hat/spark.
- **Core idea (one spine: charged particles in motion, hat → sky):** "í neistanum og norðurljósunum skella rafeindir,
  örsmáar agnir, á loftinu svo að það glóir." Static: rubbing moves electrons across and they pile up (stöðurafmagn);
  as the finger nears the handle they jump: "Rafeindir á ferð: það er rafmagn!" Sky: electrons from the sun; "fljótandi
  járn á hreyfingu" deep in the Earth makes the segulsvið; it turns most particles away and steers some into a ring
  round the magnetic pole; there they hit oxygen high up and it glows green.
- **Analogy and mapping:** the hat spark itself (Rober's doorknob → lightning move). Spoken: "Agnirnar frá sólinni eru
  rafeindirnar sem hoppa, háloftin eru loftið við fingurinn og norðurljósin eru neistinn."
- **Prediction:** "Hvað heldurðu að hún sjái? ... Pínulítinn, bláan neista!"
- **Big number → comparison:** solar wind ~400 km/s → "Frá Reykjavík til Akureyrar á einni sekúndu!" (road ~390 km).
- **Misconception refuted (Kári):** "Nei, þetta er sólarljós sem speglast í hafísnum." → "Nei, Kári. Sólin er löngu
  sest." Reason: there is no sunlight to reflect (Akureyri sunset in January 14:59–16:43; polar night on the sea ice);
  the light is made up there by the atoms. Board 13 shows Iceland in Earth's shadow, no reflection arrows.
  "Electricity in the air" is avoided: the voice says electrons hit oxygen and it glows, and the ending calls the aurora
  a "risastór frændi" (relative) of the spark, not the same thing.
- **Callback:** "Norðurljósin eru sem sagt risastór frændi neistans úr lopahúfunni þinni!"
- **New íðorð:** rafeind, stöðurafmagn, segulsvið. Sólvindur is deliberately not named ("agnirnar frá sólinni").
- **Scene set:** `herbergi` (reused from K03: Sóley's room, now in Akureyri; door with metal handle, light switch,
  window), `himinn` (**new**: Akureyri at night under the aurora), `bord`. One new set.
- **Safety in shots:** the spark is the concept, so it is shown; electricity in a wire is glowing pulses, no sparks;
  everyone in winter clothes outside.
- **TTS-risk words:** Akureyrar, hurðarhúninn, stöðurafmagn, segulpólinn, háloftin, hafísnum, "ái!" (may be read
  oddly), "Pínulítinn, bláan neista" (pause after the prediction).
- **Dropped or replaced:**
  - Aurora altitudes: not in the voice (sources disagree, see below); "hátt uppi" instead.
  - Nitrogen colours: facts only. Green is attributed to oxygen only, which is correct.
  - Sólvindur, the compass line ("sama segulsvið og snýr nálinni í áttavitanum") and "Ljósið verður til þarna uppi":
    cut for words/term budget.
  - The book's "kjarni jarðarinnar sé einn stór segull … ekki alveg svo einfalt" and "berg sem er segulmagnað" are not
    used; the voice follows Veðurstofan/BGS (currents in moving molten iron in the outer core), and board 22 says
    "Enginn segull teiknaður inni í jörðinni".
- **Sources disagree:**
  - Green aurora height: NASA 100–200 km; Vísindavefur collisions 100–250 km and "Oxygen at 100 km"; NOAA aurora
    80–500 km; Náttúrulega 1 "um 100 km". The brief's "100–240 km" is within these but not quoted by any source.
  - Solar wind speed: NASA "about 400 km/s"; NOAA slow ~400, fast 500–800 km/s. Voice: "um fjögur hundruð".
  - Origin of auroral electrons: NOAA says they are energized in the magnetotail; Vísindavefur and Náttúrulega 1 say
    particles from the sun. The voice uses the textbook simplification; the fact bullet says so.
- **English gist:** You can make light with your wool hat. Sóley pulls hers off in Akureyri, gets a shock from the door
  handle, tries again in the dark and sees a tiny blue spark, while the sky outside glows green. Kári says it's
  sunlight reflected off sea ice; no, the sun set long ago. In both the spark and the aurora, electrons crash into air
  and make it glow: the hat piles up electrons (static) that jump, and the sun sends electrons at ~400 km/s (Reykjavík to
  Akureyri in a second) that Earth's magnetic field, made by moving molten iron, steers into a ring over Iceland in
  the evening. The aurora is a giant cousin of the spark from your hat.

## Kafli 6 – Efnin í kringum okkur (221 orð, ~86 s)
- **Hook as written:** "Rétt hjá Reykjavík er lofttegund breytt í stein!"
  - Sögusvið: Hellisheiði, 2012; scientists dissolve CO₂ in water and pump it deep into the basalt.
  - Stigmögnun: "Talið er að það taki hundruð eða þúsundir ára…" → "En rúmu ári seinna bilar dælan í mælingaholunni.
    Þannig að dælan er hífð upp." → prediction → "Hvítur steinn!" → "Koltvíoxíðið er orðið að steini. Meira en
    níutíu og fimm prósent á innan við tveimur árum."
  - The broken pump is a real detail from Matter et al. 2016: "The pump was clogged and coated with calcite", and its
    ¹⁴C matched the injected CO₂, so the stone was made from the injected gas.
- **Core idea:** everything is made of frumeindir that join into sameindir. Hamskipti: the substance stays the same
  ("Klaki er enn vatn, bara frosið"). Dissolving: "Í vatninu er koltvíoxíðið enn koltvíoxíð, eins og í sódavatni"
  (physical; not called hamskipti). Efnabreyting: "niðri í basaltinu raðast kubbarnir upp á nýtt, með kubbum úr
  berginu, og verða að hvítum steini."
- **Analogy and mapping:** kubbar (the book's own building-block image, N2 bls. 125). Spoken: "Frumeindirnar eru
  kubbarnir og sameindirnar eru byggingarnar. Í hamskiptum færast byggingarnar bara nær eða fjær hver annarri. Í
  efnabreytingu tekurðu þær í sundur og byggir eitthvað nýtt úr sömu kubbum." ("sömu kubbum" = atoms conserved.)
- **Prediction:** "Hvað heldurðu að hafi stíflað hana? ... Hvítur steinn!"
- **Big number → comparison:** ">95 % in <2 years" vs "hundreds to thousands of years" → "Ekki þúsund ár... heldur
  tveir bekkir í skólanum!"
- **Misconception refuted (Kári):** "fraus það þá bara, eins og vatn verður að klaka?" → "Nei, Kári. Klaki er enn vatn,
  bara frosið. Það kallast hamskipti. Steinninn er nýtt efni." Background fact: CO₂ freezes at about −78 °C and the
  rock was 20–33 °C.
- **Callback:** "Dælan bilaði sem sagt... af því að tilraunin heppnaðist!" Chapter 3 gets one line: "í stað þess að
  það þykki sæng jarðarinnar".
- **New íðorð:** frumeind, hamskipti, efnabreyting (sameind was already used in K03).
- **Scene set:** `hellisheidi` (**new**: plant, steam, wells, the crane at the monitoring well, 2012–13 and today),
  `eldhus` (reused from K04: Kári's kitchen, with soda water, ice and building blocks), `bord`. One new set.
- **Safety in shots:** hard hats and hi-vis vests at the well site, people at a safe distance from the crane, nobody
  touches hot pipes.
- **TTS-risk words:** Hellisheiði, Hellisheiðarvirkjun, koltvíoxíð/koltvíoxíði, mælingaholunni, "níutíu og fimm
  prósent", sódavatni, efnabreyting. **Carbfix is not spoken.** If the user wants the name, add "Verkefnið heitir
  Karbfix." (3 words), respelled with K so the voice doesn't say "S-arbfix".
- **Dropped or replaced:**
  - Carbfix name: out of the voice (TTS risk, word budget); it is in the facts.
  - Capture share of the plant's CO₂: not in the voice, because it changes (about a third before Silverstone opened
    in June 2025, target over 95 %). The voice says only "dælt niður á hverjum degi".
  - Injection depth (400–800 m), the mineral's name (kalsít) and a named scientist: cut. The kalsít/silfurberg link
    would be a 4th term.
  - Research note's second hook (Heimaey ~220,000 t salt): not used, not verified.
  - Water use (25 t per t CO₂, Wikipedia only): not used.
- **Sources disagree:**
  - Mineralised share: ">95 % in less than 2 years" (Science paper, Carbfix FAQ) vs "between 95 and 98 per cent"
    (Southampton press release). Voice: "Meira en níutíu og fimm prósent".
  - The research note's ">95 % to stone within 2 years" holds, but only for the 2012 pilot; the voice ties it to that
    pilot.
  - Plant capture share: CORDIS 33 % (pre-Silverstone), 2017 abstract 34 %; Silverstone aims at >95 %.
  - Silverstone opening date: EEAS page says both 16 and 19 June 2025 (background only).
- **English gist:** Near Reykjavík a gas is turned into stone. In 2012 scientists pumped CO₂ dissolved in water into
  the basalt at Hellisheiði, expecting centuries; but after about a year the monitoring pump broke, and it came up
  clogged with white stone: over 95 % of the CO₂ was stone in under two years. Kári thinks it just froze; no, ice is
  still water (a change of state), while the stone is a new substance. Atoms are building blocks and molecules the
  buildings: a change of state only moves the buildings, a chemical change rebuilds them, which is what happens when
  the CO₂ meets the rock. The pump broke because the experiment worked.

## Kafli 7 – Hafið og lífríki þess (225 orð, ~88 s)
- **Hook as written:** "Í Vestmannaeyjum fara krakkar út á nóttunni með pappakassa... til að bjarga fuglum!"
  - Sögusvið: Heimaey, September; Sóley and Kári at Amma's (Amma from K01); a lundapysja leaves its burrow in the dark.
  - Stigmögnun: it should steer by the moonlight, "En ljósin í bænum rugla hana" → it lands on the street; "Þar bíða
    kettir og bílar. Þannig að Sóley og amma setja pysjuna varlega í pappakassa." → "Sum haustin eru pysjurnar
    fleiri en fólkið í bænum! En sum ár koma óvenju fáar." → Sóley: "Bíddu... af hverju?"
- **Core idea:** "pysjan er hlekkur í fæðukeðju": svifþörungar use sunlight to make food (frumframleiðendur);
  dýrasvif eats them, the sandeel eats dýrasvif, the puffin eats the sandeel (neytendur); rotverur, such as bacteria,
  break a dead fish down and return the nutrients to the algae. The sandeel failed after about 2000, so for years few
  chicks were raised; "Þess vegna eru pysjurnar vigtaðar: þær segja hvernig fæðukeðjunni líður."
- **Analogy and mapping:** a human pyramid in gym class. Spoken: "Frumframleiðendurnir eru neðsta röðin og bera alla
  hina. Neytendurnir standa ofan á, og lundinn efstur." This carries the dependency the brief asks for (puffin depends
  on sandeel depends on algae).
- **Prediction:** "Hvað heldurðu að gerist ef ein röðin gefur sig? ... Allir fyrir ofan detta!" Then the real event:
  "Upp úr aldamótum brást sílið, og árum saman komust fáar pysjur upp."
- **Big number → comparison:** "Sum haustin eru pysjurnar fleiri en fólkið í bænum!" (2025: >7,000 rescued vs 4,518
  residents).
- **Misconception refuted (Kári):** "Hann rotnar bara. Oj!" (rotting is just gross) → "Já, sem betur fer! Rotverur …
  skila næringarefnunum aftur til þörunganna." Reason: without decay the nutrients never return to the producers.
- **Rotverur concrete beat:** a cartoon dead fish (crosses for eyes, no wounds) sinks to the sandy bottom; glowing
  bacteria gather; it dissolves into sparkles that a current carries up to the algae, which bloom.
- **Callback:** "Pysjan sem Sóley sleppir er sem sagt úr sílum... og gengur fyrir sólskini!" ("made of" = matter
  from sandeels; "runs on" = energy from the sun, per Náttúrulega 1. The voice does not say the chick is made of
  light.)
- **New íðorð:** frumframleiðandi, neytandi, rotvera. Fæðukeðja is treated as known from Náttúrulega 1;
  svifþörungar, dýrasvif, síli and pysja are organism names, each explained in place.
- **Scene set:** `nott` (reused from K01: Heimaey town at night, today), `stofa` (reused from K01: Amma's living room),
  `idag` (reused from K01: Heimaey today; the puffin slope at dusk and Höfðavík beach in daylight), `haf` (**new**:
  underwater off the islands), `bord`. One new set.
- **Safety and procedure in shots (from Pysjueftirlitið's own guide, lundi.is):**
  - at night the kids are always with an adult, in reflective vests, with torches;
  - one chick per cardboard box, with small air holes only; picked up gently with both hands, not by the wings;
    handled as little as possible; the box rests in a quiet, dark corner overnight; no food in the box;
  - next day it is weighed at Pysjueftirlitið;
  - it is released in daylight on the beach at Höfðavík ("nokkuð öruggt fyrir börn"), tossed gently upward over the
    sea; never in the harbour, never at a cliff edge;
  - no predators eating on screen; cats and cars are only glimpsed far off.
- **TTS-risk words:** Vestmannaeyjum, Heimaey, lundapysja, svifþörungar, frumframleiðendur/frumframleiðendurnir,
  dýrasvif, næringarefnunum, tunglsljósinu, "Oj!".
- **Dropped or replaced:**
  - **Puffin share (flagged unverified): dropped.** No source gave Iceland's share of the world population. What is
    verified, and kept as background only: Vestmannaeyjar is "heimsins stærsta varpstofn lunda" (Hafró); about 41 % of
    Iceland's puffins breed there (Náttúrustofa); Iceland ~2 million pairs.
  - Colony size: research note ~830,000 pairs; Sea Life Trust >700,000 pairs; Náttúrustofa ~800,000 pairs bred c. 2010.
    Background only.
  - Rescue counts: not in the voice, because they swing yearly: >4,200 (2024), >7,000 (2025), 4,772 registered (2026,
    lundi.is counter).
  - "Sandsílastofninn hrundi 2005" is in the 2013 Náttúrustofa report, which says "Óheimilt er að vitna í niðurstöður
    án heimildar höfunda". **I did not cite it.** I used the public UST reports (2016, 2019), Hafró 2021 and the
    2025/26 report instead.
  - The year: sources say 2003 (UST 2016: "frá árinu 2003 þegar síla og loðnustofnarnir brugðust") and 2005 (Hafró:
    seabird food shortage 2005, poor recruitment 2005–06). Voice: "Upp úr aldamótum".
  - Sandeel decline in the present tense: avoided. 2017–19 improved, 2024 was a record year in Eyjar, and 2025 was
    below average, so the voice uses past tense: "árum saman komust fáar pysjur upp".
  - Whale fall: NOAA's whale-fall page returned 404, so a dead fish is used instead.
  - "Bara örfáar" became "óvenju fáar", which is Pysjueftirlitið's wording.
  - "búa til fæðu úr sólarljósi" became "nota sólarljós til að búa til fæðu", and "búin til úr … sólskini" became
    "gengur fyrir sólskini" (precision; chapter 8 teaches photosynthesis).
- **Sources disagree:**
  - 2003 vs 2005 (above).
  - Colony size (above).
  - 2024 count vs population: SnExplores says 4,200 was "slightly more than the human population of Heimaey", but
    Hagstofa (via citypopulation.de) gives 4,518 for 1 Jan 2026. So "sum haustin" rests on 2025.
  - Textbook term: N1 calls decomposers "sundrendur", N2 "rotverur" (spec and brief use rotverur).
- **English gist:** In Vestmannaeyjar kids go out at night with cardboard boxes to rescue puffin chicks that the town
  lights lure onto the streets; Sóley and Amma box one gently. Some autumns there are more chicks than people in town,
  but some years unusually few, because the chick is a link in a food chain: algae (producers) → zooplankton → sandeel
  → puffin (consumers), with bacteria (decomposers) recycling a dead fish's nutrients back to the algae. Like a gym
  pyramid, if one row gives way everyone above falls, and after about 2000 the sandeel failed and few chicks were
  raised. That is why the chicks are weighed. The chick Sóley releases is made of sandeels and runs on sunshine.

---

## Concerns
1. **Sóley's home town.** Kafli 5 sets her room (`herbergi`, from K03) in Akureyri, for the aurora and the
   Reykjavík–Akureyri comparison. No earlier chapter named her town. If later chapters put her elsewhere, change
   "Akureyri" in the Sögusvið (the comparison still works).
2. **Term load in kafli 7.** Three new íðorð, but the voice also names svifþörungar, dýrasvif and fæðukeðja. Each is
   explained in place, and fæðukeðja comes from Náttúrulega 1. A reviewer may still count more than three.
3. **Kafli 7 rebuttal style.** Kári's line is answered with "Já, sem betur fer!" rather than "Nei, Kári", because he is
   right that the fish rots; what he gets wrong is that rotting is useless. The reason follows straight after.
4. **Inferences a science reviewer should check:**
   - K05: spark and aurora "skyld" (both are electrons exciting air).
   - K06: "hvítur steinn" (the paper doesn't give the coating's colour; calcite is white or colourless); "rúmu ári
     seinna" (pump failure "coincides" with the 550-day limit).
   - K07: "gengur fyrir sólskini"; "þær segja hvernig fæðukeðjunni líður" (Hafró: food ↔ chick condition).
   - All are marked "Ályktun mín" in the facts.
5. **Timing.** Kafli 7 is at 225 words plus a prediction pause and three "..." pauses, so it may run to ~90 s. If it
   does, cheapest cuts: "Sóley og Kári eru hjá ömmu." (6 words; then shot 4 and Kári's presence need a tweak) or
   "Sílið, lítill fiskur," → "Sílið" (2).
6. **Unreachable sources:**
   - althingi.is: Cloudflare 403.
   - visindavefur.is svar.php: error page for the aurora answers, so I used why.is, Vísindavefur's own English edition.
   - en.vedur.is worked; the Icelandic vedur.is article URLs gave 404.
   - BGS "earth-hazards" page: 404, so I used geomag.bgs.ac.uk.
   - NOAA whale-fall page: 404.
   - Gunnarsson et al. 2018 PDF: 403.
   - The Science abstract page (ADS) fetched empty; I read the full paper from a university mirror PDF and give the DOI.
7. **Audio tags:** only `[excited]` and `[curious]`, as in K01–K04.
8. **New world sets for this batch:** three (`himinn`, `hellisheidi`, `haf`), down from 16 in 4a. Reused: `herbergi`,
   `eldhus`, `nott`, `stofa`, `idag`, `bord`.

---

# Fix round 1 (Ruling 19, lokafínpússun)

Commit ff1ba5a "Handrit: kaflar 5–7, lokafínpússun", pushed. All reviewer drop-ins applied as given. Handrit Línur
joined = Raddtexti, Skotlisti fragments match and cover the voice, and the English gists are in sync (cross-check).

## K05
- **M1:** "Þegar fingurinn nálgast húninn hoppa þær yfir." → "…hoppa rafeindir yfir." (Handrit, shot 17, Raddtexti;
  gist "electrons jump across"). Same word count.
- **M2:** shot 18 → "Nýtt spjald: kló/rafhlaða og lokuð rás; glóandi púlsar (engir neistar) renna í hring og lampinn
  kviknar. Neistinn er ekki tengdur vírnum."
- **M3:** Akureyri bullet now quotes "including Reykjavík, which is 390 kilometres (242 miles) away".
- **M4:** new bullet: Kári's reflection idea is historical. Konungs skuggsjá (1250, per the source page), Larson 1917:
  "when the sun's course is beneath the earth, an occasional gleam of its light may shoot up into the sky" and "the
  frost and the glaciers have become so powerful there that they are able to radiate forth these flames". I fetched
  the page and both passages are verbatim — <https://www.vikinganswerlady.com/njordrljos>

## K06
- **M5:** "En rúmu ári seinna bilar dælan…" → "En árið eftir bilar dælan…" (−1 word). Bullet inference → "550 dagar frá
  upphafi niðurdælingar í janúar 2012 = um mitt ár 2013, svo „árið eftir“ stenst".
- **M6:** board 3 → bubbles dissolve, and the CO₂ molecules spread among the water molecules "og sjást þar enn".
- **M7:** the two hamskipti boards (old 16 and 22, now 17 and 23) → "Ís: reglulegt net sem titrar á sínum stað (ekki
  þéttara en vatnið); vatn: rennur hvert um annað; gufa: langt í sundur."
  - Board 17 is unlabelled, or labelled only KLAKI and VATN.
  - Board 23 has unlabelled cells.
- **M8:** "Nei, Kári. Klaki er enn vatn, bara frosið." → "Nei, Kári, þarna niðri er of hlýtt. Og klaki er enn vatn,
  bara frosið." (+6 words, the joining "Og" included).
  - Checked against the bullets: CO₂ freezes at about −78 °C (194.7 K); the rock was 20–33 °C. The bullet is now the
    reason for the voice line, not background.
  - Shot 15 is split: a new `bord` thermometer shot for "of hlýtt", then the melting ice cube. K06 now has 31 shots.
  - Paid for with "á hverjum degi" → "daglega" (−2), caption DAGLEGA. Net K06: 221 → 224.

## K07
- **M10:** "„Hann rotnar bara. Oj!“ … Já, sem betur fer! Rotverur, eins og örsmáar bakteríur, …" → "„Hann rotnar bara og
  hverfur. Oj!“ segir Kári. Nei, Kári, hann hverfur ekki! Rotverur, eins og bakteríur, …" (+2).
  - Shot 23 caption adds HVERFUR EKKI.
  - Paid for by cutting "í fyrsta sinn" from the Sögusvið (−3). Net −1.
  - This resolves concern 3 in my first report.
- **M11:** "En sum ár koma óvenju fáar." → "En önnur haust koma óvenju fáar." (0)
- **M12:** board 26 → "RAÐIRNAR OFAN Á = NEYTENDUR (dýrasvif, síli, lundi); LUNDINN merktur efstur í neytendaröðinni."
- **M13:** the "Sum haustin…" bullet adds 2019: "The Puffling Patrol rescued 7,627 pufflings over the year"
  (HuffPost; fetched, verbatim) against 4,264 residents on 1 January 2020 (citypopulation.de). The voice is unchanged.

## Results
- Checker exits 0: kafli-05 OK – 218 orð, um 85 s; kafli-06 OK – 224 orð, um 88 s; kafli-07 OK – 224 orð, um 88 s.
- pytest: 33 passed.
- M9 (named person in the Sögusvið) was not done, as instructed.
