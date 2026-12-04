# Task 4c report – handrit kaflar 8, 9 og 10

Status: DONE_WITH_CONCERNS. Commit 69939ac "Handrit: kaflar 8–10", pushed to claude/amazing-gauss-pxcxzh (first try).
Nothing was sent to the user. Chapters 1–7, geysir-short/ and natturufraedi/src were not touched.

## Files
- A `natturufraedi/handrit/kafli-08.md` (Ljóstillífun og líf á landi)
- A `natturufraedi/handrit/kafli-09.md` (Líkaminn, kynþroski og erfðir)
- A `natturufraedi/handrit/kafli-10.md` (Sólkerfið, tunglið og árstíðir)

All three copy the kafli-05–07 format: title, intro (Kjarninn), Persónur + Tilfinningabogi, Ný íðorð; Staðreyndir og
heimildir (every bullet has URL(s), quotes are verbatim, inferences marked "Ályktun mín", disagreements in the bullet);
Handrit table with all 7 beats + English gist; Skotlisti with its scene set (new vs reused) and the 4-column table;
Raddtexti.

## Verification
- `python3 tools/handrit_check.py handrit/kafli-08.md handrit/kafli-09.md handrit/kafli-10.md` → exit 0:
  - kafli-08: OK – 220 orð, um 86 s
  - kafli-09: OK – 220 orð, um 86 s
  - kafli-10: OK – 224 orð, um 88 s
- `python3 -m pytest tests -q` → 33 passed.
- Scratchpad cross-check (the 4b `xcheck.py`, not committed), all three files: Handrit Línur joined = Raddtexti (tags
  stripped) exactly; the Skotlisti fragments, in shot order, cover the whole Raddtexti exactly (28, 31, 30 shots);
  no digits, no all-caps abbreviations in the voice.
- Textbook source: the full text of Náttúrulega 1, 2 and 3 (MMS flipbooks, flip page = bls. + 2) and the Auðvitað
  *Jörð í alheimi* teacher's guide. Íðorð and quotes are taken from them.

---

## Kafli 8 – Ljóstillífun og líf á landi (220 orð, ~86 s)
- **Hook as written:** "Viðurinn í trjánum er að mestu búinn til úr lofti!"
  - Sögusvið: Akureyri, June; Sóley's class plants birch seedlings on the hillside above the town.
  - Stigmögnun: birch covered maybe a third of the country at settlement → "En fólk hjó skóginn í eldivið og kol, og
    kindur bitu nýju sprotana" → "Þannig að nú þekur birkið aðeins um eitt og hálft prósent" → "En plantan sem Sóley
    heldur á er ekki stærri en blýantur." The tiny seedling vs the lost forest sets up the question.
- **Core idea (one spine):** "plöntur búa til sína eigin næringu. Það kallast ljóstillífun." Leaves take CO₂ from the
  air through loftaugu, roots fetch water, grænukorn catch the light, "Með orkunni úr því búa þau til sykur úr
  koltvíoxíði og vatni. Og úr sykrinum byggir tréð við."
- **Analogy and mapping:** pancakes. "Koltvíoxíðið og vatnið eru deigið, sólarljósið er hitinn frá hellunni og
  sykurinn er pönnukakan. Pönnukakan er úr deiginu, ekki úr hitanum. Og sykurinn er ekki úr ljósi!" This refutes the
  "food made of light" trap: light = the energy, CO₂ + water = the material.
- **Misconception refuted (Kári):** "Úr moldinni, auðvitað." → "Nei, Kári." + reason: van Helmont's willow (17th
  century, not named): the tree became 30+ times heavier in five years (5 lb → 169 lb), but the soil lost only about
  two ounces. Prediction: "Hvað heldurðu að moldin hafi léttst mikið? ... Bara um eitt egg!"
- **Big number → comparison:** soil lost ~2 oz ≈ 57 g ≈ one egg (EU medium 53–63 g; US large 56.8 g).
- **Callback:** "Skógurinn sem hvarf getur sem sagt vaxið aftur... úr lofti!"
- **Afleiðing (þú/Iceland):** "Hvert tré sem þú gróðursetur dregur koltvíoxíð úr loftinu, ár eftir ár."
- **Oxygen:** not mentioned in the voice, so nothing contradicts "O₂ comes from water". Board 20 shows leftover balls
  leaving the leaf unlabelled; ball count is the same before and after; light is drawn as yellow energy waves, never as
  balls.
- **New íðorð:** none (0). Review: ljóstillífun (N1 bls. 23, 98; N2 bls. 8), grænukorn (N2 bls. 8), loftaugu (N2
  bls. 11); koltvíoxíð from chapter 3.
- **Scene set:** `hlid` (**new**: hillside above Akureyri in June, used for 11 shots), `eldhus` (reused from K04/K06:
  Kári's kitchen, his dad making pancakes), `bord` (landnám map, the willow experiment, inside the leaf, the pancake
  mapping). Settlement era and 17th century are `bord` panels, not new worlds.
- **Safety in shots:** teacher present, gloves, spade blades down; kids sit at the table away from the hot pan.
- **TTS-risk words:** ljóstillífun, koltvíoxíð/koltvíoxíði, grænukorn, laufblöðunum, loftaugu, víðigrein,
  sautjándu, "eitt og hálft prósent", Akureyri.
- **Dropped or replaced:**
  - The mink (1931, fur farming, escaped; N3 bls. 31) and the lúpína (N1 bls. 134): verified, kept as background
    bullets, not in the voice. Either would be a second concept beside photosynthesis. Consequence: the 2024
    criterion "Umhverfið – nýjar tegundir" is **not** covered by this chapter's voice.
  - Ari fróði's "viði vaxit á milli fjalls ok fjöru" (Íslendingabók): verified, background only (word budget).
  - van Helmont's name and kilograms: not spoken (TTS risk; his pound was not today's pound), ratio + egg instead.
- **Sources disagree:** birch cover at settlement 20–40 % (Land og skógur, Jan 2025) vs 25–40 % (Umhverfisráðuneytið
  2012). Voice: "kannski þriðjung". Today's cover: 1.5 % (Land og skógur 2025, Stjórnarráð 2021); the 2012 report
  said "innan við 1%" from ~1990 mapping. Present tense "nú þekur … um eitt og hálft prósent" is kept because it is the
  current official figure (2025); the bullet notes birch is spreading and offers "innan við tvö prósent" as a
  future-proof wording.
- **English gist:** The wood in trees is mostly made of air. Sóley's class plants birch in Akureyri; birch once covered
  maybe a third of Iceland, but it was cut for fuel and grazed by sheep, so now it covers about 1.5 %, and her
  seedling is pencil-sized. Kári says trees are made of soil; no: in a 17th-century experiment a willow grew 30 times
  heavier while the soil lost about one egg. Plants make their own food (photosynthesis): CO₂ from the air through
  stomata, water from the roots, light caught by chloroplasts as the energy to build sugar and then wood, like batter
  (material) and heat (energy) making a pancake. Every tree you plant pulls CO₂ from the air, so the lost forest can
  grow back out of air.

## Kafli 9 – Líkaminn, kynþroski og erfðir (220 orð, ~86 s)
- **Hook as written (everyday):** "Á einu sumri urðu buxurnar hans Kára of stuttar!"
  - Sögusvið: Akureyri, August; Kári measures himself against the kitchen door frame.
  - Stigmögnun: "Í fyrra var Sóley hærri. En nú er Kári næstum búinn að ná henni." → "Þannig að hann er kokhraustur.
    „Ég verð alveg eins og pabbi. Tveir metrar!“" → Sóley: "af hverju byrjaðirðu að stækka einmitt núna?"
- **Core idea (one spine: Kári's growth – when, and how much):** hormones decide when, genes from both parents shape
  what. "neðan í heilanum er lítill kirtill, heiladingullinn. Hann sendir hormón, boðefni sem berast með blóðinu.
  Þegar unglingsárin nálgast koma hormónin af stað breytingum sem kallast kynþroskaskeið." Then "Gen eru upplýsingar
  um líkamann, geymdar í erfðaefninu."
- **Analogy and mapping:** shuffling and dealing cards (a family card game at the kitchen table). "Mamma Kára gaf
  honum helminginn af spilunum sínum og pabbi hans helminginn af sínum. Spilin eru genin."
- **Prediction:** "fá systkini sömu spil? ... Nánast aldrei! Nema eineggja tvíburar."
- **Big number → comparison:** the DNA in one cell is "næstum tveggja metra þráður, eins og pabbi Kára!"
  (Genome.gov: 6 feet ≈ 1.83 m).
- **Misconception refuted (Kári):** "Ég verð alveg eins og pabbi." → "Nei, Kári, ekki endilega eins og pabbi." +
  reason: "Hæðin ræðst af mörgum genum frá báðum foreldrum, og líka af mat." (MedlinePlus: many variants + nutrition;
  Vísindavefur: mid-parental height). This also avoids "one gene = one trait".
- **Callback:** "Það voru sem sagt ekki buxurnar sem minnkuðu... heiladingullinn sendi bara skilaboð!"
- **New íðorð (3):** gen, erfðaefni, kynþroskaskeið (N3 bls. 35, 55–56). Review: hormón and heiladingull (N2 bls. 50),
  erfðir (N1 bls. 38). Litningur, ríkjandi and víkjandi are in N3 (bls. 56–58) but not used, to stay at 3.
- **How the tone follows the book (spec §6):**
  - Uses the book's own sentence for the mechanism: N3 bls. 35 "Hormón sem verða til í heiladingli koma af stað
    breytingunum sem kallast kynþroskaskeið" and its opening "Þegar unglingsárin nálgast". Summary bls. 61 says the
    same: "Hormónar í heiladingli koma af stað breytingum sem kallast kynþroskaskeið."
  - Names changes as the book does, choosing the most neutral ones: "Flestir unglingar stækka … og hárvöxtur eykst",
    "röddin breytist" → voice "Flestir stækka, hárvöxtur eykst og röddin breytist." No other body changes named.
  - Normalising line follows the book: "kynþroski byrjar yfirleitt fyrr hjá stelpum en strákum … og það er mjög
    eðlilegt" (bls. 35) and "breytingarnar eru ólíkar hjá öllum og verða á mismunandi tímum. Það er fullkomlega
    eðlilegt" (bls. 36) → "Stelpur byrja oft fyrr" and "fyrr eða seinna en hjá vinunum. Það er alveg eðlilegt."
  - Centre is hormones and genes, as the spec says; reproduction is not touched.
  - Shots: everyone is fully clothed; the only body image is height and a side-view head outline with the gland;
    changes are icons (tape measure, comb, sound wave); nobody is teased.
  - Inclusivity: "Mamma Kára … pabbi hans" keeps the parents as Kári's own family, not a claim about every viewer's
    family; the "þú" line mentions no parents.
- **Science precision:** "helminginn" is correct (MedlinePlus: two copies of each gene, one from each parent). The
  book's bls. 55 picture (DNA's two strands, one from the sperm and one from the egg) mixes up the double helix and
  chromosome pairs, so the voice does not use it; noted in the bullet. The book's simplification "hormones from the
  pituitary start puberty" is kept (hypothalamus left out), noted in a bullet.
- **Scene set:** `eldhus` (reused: Kári's kitchen with the door-frame marks; his tall dad and shorter mum), `bord`. No
  new sets.
- **TTS-risk words:** heiladingullinn, kynþroskaskeið/kynþroskaskeiðið, erfðaefninu, hurðarkarminn, kokhraustur,
  eineggja tvíburar, byrjaðirðu.
- **Dropped or replaced:** bólur, þreyta and skapsveiflur (in the book) cut for words; freckles/eye-colour example not
  used (the book gives eye colour as 2+ genes and as a dominant/recessive example; both would add terms);
  growth-spurt numbers (girls peak ~9 cm/yr at 12, boys ~10.3 cm/yr two years later) kept as background for the hook.
- **Sources disagree:** none material. Book vs MedlinePlus on the "two strands" picture, as above.
- **English gist:** In one summer Kári's trousers got too short; last year Sóley was taller, now he has nearly caught
  up and boasts he'll be two metres like his dad. Why now? A small gland under the brain, the pituitary, sends
  hormones in the blood; as the teen years approach they start puberty, and most people grow, get more hair and a
  changing voice; girls often start earlier. How tall depends partly on genes, stored in DNA that is a nearly
  two-metre thread in each cell. Inheritance is like dealing cards: half from mum, half from dad, so siblings almost
  never match unless identical twins, and Kári won't necessarily match his dad. Your puberty starts when your body is
  ready, and that's normal; the trousers didn't shrink, the pituitary sent a message.

## Kafli 10 – Sólkerfið, tunglið og árstíðir (224 orð, ~88 s)
- **Hook as written (past, absolute time, Ruling 16):** "Sumarið tvö þúsund tuttugu og sex hvarf sólin um hábjartan
  dag! Manstu?"
  - Sögusvið: "Reykjavík, tólfta ágúst, tólf mínútur í sex. Tunglið hylur alla sólina." (Sóley and Kári came from
    Akureyri, where it was only partial.)
  - Stigmögnun: "Víðast hvar er skýjað. En í heila mínútu verður dimmt eins og um nótt." → "Sólin kemur aftur. En um
    jólin er hún bara á lofti í um fjóra tíma á dag." → Sóley: "hver tekur sólina á veturna?"
- **Core idea (one spine):** tilt, not distance. "Málið er nefnilega að jörðin hallar. Ímyndaða prikið sem hún snýst um
  hallar um tuttugu og þrjár gráður. Það kallast möndulhalli. Í júní hallar norðurhvelið að sólinni, en í desember frá
  henni." Plus day length in the Afleiðing.
- **Analogy and mapping:** a torch on the floor. "Lýstu með vasaljósi beint niður á gólfið: lítill, bjartur blettur.
  Hallaðu því: sama ljósið dreifist á stærri blett, og hver punktur fær minna. Vasaljósið er sólin og gólfið er
  Ísland. Háa sumarsólin lýsir beinna, lága vetrarsólin á ská." (Comparative "beinna", because Iceland's June sun is
  only ~49°, not overhead.)
- **Misconception refuted (Kári):** "Á veturna er jörðin lengra frá sólinni." → "Nei, Kári. Jörðin er næst sólinni í
  byrjun janúar, í miðju skammdeginu!" + "Þá er hún um fimm milljónum kílómetra nær sólinni en í júlí. En það er eins
  og að færa sig þrjá sentímetra nær ofni í metra fjarlægð." Boards draw the orbit nearly circular (no exaggerated
  ellipse) and the axis always pointing the same way.
- **Prediction:** "Hvað heldurðu að myndi gerast ef jörðin hallaði ekki? ... Þá væru nánast engar árstíðir!"
- **Big number → comparison:** 5 million km (147.1 vs 152.1 million km, ~3.3 %) → 3 cm closer to a radiator 1 m away.
- **Callback:** "Myrkvinn var sem sagt tunglinu að kenna... en skammdegið er hallanum að kenna!"
- **New íðorð:** none (0). Review: möndulhalli, norðurhvel (N2 bls. 84), almyrkvi (N2 bls. 89; voice says "myrkvinn").
- **Scene set:** `myrkvi` (**new**: a Reykjavík hilltop on 12 Aug 2026 under cloud, plus its December-noon variant;
  8 shots), `herbergi` (reused from K03/K05: Sóley's room in Akureyri, radiator, torch), `himinn` (reused from K05:
  Akureyri in the dark season and on a bright June night), `bord`.
- **Safety in shots:** eclipse glasses on whenever facing the sun, an adult with them, nobody looks at the sun bare-eyed
  (the sun itself only in people-free shots or as a drawing); nobody touches the radiator.
- **TTS-risk words:** "tvö þúsund tuttugu og sex", "tólf mínútur í sex", "fimm milljónum kílómetra", "tuttugu og þrjár
  gráður", möndulhalli, norðurhvelið, skammdeginu, sumarnæturnar, Manstu?
- **Dropped or replaced:**
  - Apollo astronauts (1965 and 1967, Armstrong in 1967; Exploration Museum Húsavík): verified, background bullet
    only. No link to tilt, and "Armstrong"/"Apollo" are TTS risks.
  - "First total eclipse in Iceland since 1954, next in 2196": background only (words).
  - Temperature drop during totality: no source for 12 Aug 2026 in Iceland (searched vedur.is/RÚV/Gallup), so not
    claimed. Þórður Arason only notes "Tilfinning um kólnun" in general.
  - "Sumar í Ástralíu" refutation: cut for words (perihelion in January carries the "Nei, Kári").
  - Akureyri day lengths (23:29 in June, 3:03 at the solstice) are in the facts; the voice uses Reykjavík's ~4 h at
    Christmas because the story is set there.
- **Sources disagree:** tilt 23° (N2) vs 23.44° (Stjörnufræðivefurinn) → "um tuttugu og þrjár"; eclipse totality in
  Reykjavík "1 minute" (timeanddate) vs 1:01 (Wikipedia) → "heila mínútu". Weather: Gallup says it was cloudy almost
  everywhere, so the voice says "Víðast hvar er skýjað" and only claims the darkness, not a view of the corona.
- **English gist:** In summer 2026 the sun vanished in broad daylight, remember? In Reykjavík at 17:48 the moon covered
  it; it was cloudy almost everywhere, but for a minute it got dark as night. The sun came back, but around Christmas
  it's up only about four hours a day. Kári says winter is when Earth is farther from the sun; no, Earth is closest in
  early January, and the 5 million km difference is like moving 3 cm closer to a radiator. The real reason is the
  23° tilt: in June the north leans toward the sun, in December away; like a torch tilted on the floor, low winter
  sun spreads the same light thin, and in summer the sun is also up much longer. The eclipse was the moon's fault;
  the dark winter is the tilt's fault.

---

## Concerns
1. **K08 does not cover "Umhverfið – nýjar tegundir".** Mink and lúpína are verified and in the facts, but kept out of
   the voice to keep one spine. If the user wants the criterion here, a one-line stakes beat (e.g. lúpína as a fast
   fix that is "ágeng") would cost ~12 words and push K08 to ~232 (over the cap); it would need a matching cut.
2. **K08 "nú … um eitt og hálft prósent" is present tense.** It is Land og skógur's current figure (Jan 2025), based on
   2010–2014 mapping; birch is spreading and the 2030 goal is 5 %. A future-proof alternative is in the bullet
   ("innan við tvö prósent").
3. **K10 is 224 words** (~88 s + 3 pauses); slightly over the 222 aim, same as approved K06/K07. Measure at voice time.
4. **K10 "Manstu?"** assumes the viewer was in Iceland in 2026. Most were (Gallup 89 % of adults), but a viewer who
   was very young may not remember; it can be cut (−1 word).
5. **K10 "dimmt eins og um nótt"** under cloud: Þórður Arason describes totality as "ratbjart eins og af daufu
   tunglsljósi"; the voice keeps "eins og um nótt", the shots show the bright horizon band.
6. **K09 uses "mamma og pabbi"** (as Kári's own parents). The book uses "kynforeldrar" once (bls. 55). The native read
   may prefer a more inclusive general line.
7. **K09 hook is everyday, not a sourced event** (per spec). The growth-rate facts support plausibility only.
8. **TTS:** watch "tvö þúsund tuttugu og sex", "eineggja", "heiladingullinn", "kynþroskaskeiðið"; no English names
   remain in the three voice copies.
9. Fetch notes: island.is refuses WebFetch (403) but curl worked; icelandmonitor.mbl.is (403), aa.usno.navy.mil and
   Macmillan's Life textbook host were unreachable, so alternatives were used (NASA Space Place, timeanddate,
   Lawrence Hall of Science, Wikipedia).

---

## Fix round 1

Status: DONE_WITH_CONCERNS. Commit 6b35ec6 "Handrit: kaflar 8–10, lagfæringar eftir yfirferð (umferð 1)", pushed.

Checks after the fixes:
- `handrit_check.py` exits 0. kafli-08: 220 → **222** orð (~87 s); kafli-09: 220 → **224** orð (~88 s); kafli-10:
  224 → **223** orð (~87 s).
- `pytest tests -q`: 33 passed.
- Cross-check: in all three files the Handrit lines joined equal the Raddtexti, and the Skotlisti fragments cover it
  exactly (28, 31 and 29 shots; K10 renumbered after shot 2 was cut). The English gists are updated.

### K08
- **I1, nýjar tegundir (sheep in the spine):**
  - Before: "En fólk hjó skóginn í eldivið og kol, og kindur bitu nýju sprotana."
  - After: "En fólk hjó skóginn í eldivið og kol. Og sauðkindin, ný tegund á Íslandi, beit nýju sprotana."
  - Shots:
    - Shot 5's fragment now ends "…og kol.".
    - Shot 6 is "Og sauðkindin, ný tegund á Íslandi, beit nýju sprotana." The settlers' ship lands with sheep, then the
      sheep graze the shoots. NÝ TEGUND is yellow.
  - Intro: the "Ný íðorð" paragraph now says the "nýjar tegundir" criterion sits in the spine (the sheep). The mink
    and the lúpína stay background facts.
  - Background bullet: now points to the sheep as the voice's example of a new species.
  - New fact bullet "Sauðkindin, ný tegund á Íslandi". Each quote is verified verbatim:
    - Vísindavefurinn, id=1898: „Það voru landnámsmennirnir sem komu með fyrsta sauðféð til landsins frá Noregi fyrir
      meira en 1100 árum“.
    - Náttúrufræðingurinn 2007: „Vegna legu Íslands eru hér fáar tegundir villtra landspendýra. Allar nema ein hafa þær
      borist hingað fyrir tilverknað mannsins, ýmist viljandi eða óviljandi“.
    - Náttúrulega 3, bls. 31: „Það var ekki fyrr en mannfólkið kom til Íslands að fleiri spendýr festu hér rætur“ and
      „Mýs hafa líklega komið frekar snemma með landnemum“.
    - The 2012 report: „Beit búfjár, einkum sauðfjár, óháð árstíma, kom síðan oft í veg fyrir að skógar gætu endurnýjað
      sig“.
    - Aðalnámskrá 2024: „nefnt dæmi um áhrif sem nýjar tegundir geta haft á umhverfi sitt“.
  - **Dropped:** the Skrína/LbhÍ 2017 quote. rafhladan.is answers with a captcha page ("Öryggisathugun"), and both the
    handle page and the PDF failed by curl and WebFetch, so I could not verify it verbatim. Vísindavefurinn id=1898
    replaces it, and the bullet says so.
- **I2, lesson 2:**
  - Before: "Þannig að nú þekur birkið aðeins um eitt og hálft prósent af landinu."
  - After: "Þannig að nú þekur birkið innan við tvö prósent af landinu."
  - Shot 7's slam: "UM 1,5 %" → "UNDIR 2 %".
  - Bullet 2 is rewritten:
    - The latest figure is about 1.5 % (Land og skógur, January 2025), from the 2010–2014 mapping.
    - Birch is still spreading: „víða að þéttast og breiðast út“ (2012).
    - „Ályktun mín: engin nýrri kortlagning sýnir 2 % eða meira, svo „innan við tvö prósent“ helst rétt árum saman.“
- **M1:**
  - "Og úr sykrinum byggir tréð við." → "Og úr sykrinum verður viðurinn til."
  - Also changed: shot 21's caption (VIÐ → VIÐURINN), the intro, the bullet title and the gist.
- **M2:** shot 20 adds „Súrefnispörin sem fara út eru tekin úr vatnskúlunum; kolefni og súrefni koltvíoxíðsins verða
  eftir í sykrinum.“
- **M3:** shot 22: „bíða með sykurkarið“ → „bíða með diska“.

### K09
- **M4:**
  - Before: "Kynþroskaskeiðið þitt byrjar þegar þinn líkami er tilbúinn, fyrr eða seinna en hjá vinunum."
  - After: "Kynþroskaskeiðið þitt byrjar þegar líkaminn þinn er tilbúinn, á undan eða á eftir vinunum." (±0)
  - Shot 28's caption: ÞINN LÍKAMI → LÍKAMINN ÞINN.
- **M5:**
  - Before: "Í einni frumu er erfðaefnið næstum tveggja metra þráður, eins og pabbi Kára!"
  - After: "Ef þú rekur upp erfðaefnið í einni frumu, er það næstum tveir metrar, eins og pabbi Kára!" (+4)
  - Shot 18's fragment is updated.
  - The number bullet now explains that the erfðaefni is 46 molecules laid end to end, so the voice no longer uses
    "þráður".
- **M6:**
  - Board 13: the STELPUR/STRÁKAR labels are replaced by small Sóley and Kári figures, with no text.
  - Shot 15: the whole chunk "HVAÐ VERÐUR KÁRI HÁR?" is yellow.
  - Shot 21: "yfir í hendi Kára" → "yfir í hönd Kára".

### K10
- **M7:**
  - Before: "…hvarf sólin um hábjartan dag! Manstu?"
  - After: "…hvarf sólin um hábjartan dag!" (−1)
  - Shot 2 ("Manstu?") is deleted and shots 3–30 are renumbered 2–29.
  - The weather bullet now says why the voice does not ask "Manstu?".
- **M8:** the slam is now "NÁNAST ENGAR ÁRSTÍÐIR!" (now shot 25).
- **M9:**
  - Shot 4 (was 5): „…lækka gleraugun og líta niður á bæinn“.
  - Shot 28 (was 29): Sóley waves the glasses „með bakið í sólina og horfir í myndavélina“.
- **M10:** the "dimmt eins og um nótt" bullet adds Alison Klesman's report for Astronomy from near Grundarfjörður,
  verified verbatim:
  - „It was very, very dark – honestly, darker than it ever gets [in Iceland] at this time of year, even in the middle
    of the night!“
  - „the lights of the port city to our south popping on and glowing over the water“
  - „The temperature dropped about 6 degrees Celsius.“
  - The voice is unchanged. The cooling is one observer's estimate and is noted as not voiced.
- **M12:**
  - Shot 27 (was 28): "Akureyri um hádegi í desember í bláu myrkri" → "…: blátt rökkur, sólin í hvarfi bak við fjöllin
    og bjarmi í suðri".
  - I made the same fix in shot 11 (was 12, early January at noon) and in the `himinn` set description ("rökkri", not
    "myrkri", with the sun behind the mountains). Both had the same error.

### Updates to earlier concerns
- Concerns 1 and 2 (K08 nýjar tegundir; K08 present tense) are resolved by I1 and I2.
- Concern 4 (K10 "Manstu?") is resolved by M7.
- The earlier note "no source for a temperature drop" is now partly answered: one observer at Grundarfjörður reports
  ~6 °C. It is still not in the voice.
- New concern: K09 is now 224 words (~88 s plus three pauses), same as the approved K06/K07. Measure it at voice time.
- Leftover: the intro sentence in K09 ("það er eðlilegt að byrja fyrr eða seinna") is prose, not voice, and was left
  as it is.
