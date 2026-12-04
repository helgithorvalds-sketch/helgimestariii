# Task 4a report – handrit kaflar 2, 3 og 4

Status: DONE_WITH_CONCERNS. Commit dbac150 "Handrit: kaflar 2–4", pushed to claude/amazing-gauss-pxcxzh.
Nothing was sent to the user.

## Files
- A `natturufraedi/handrit/kafli-02.md` (Jöklar og ytri öfl)
- A `natturufraedi/handrit/kafli-03.md` (Veður, loftslag og hlýnun)
- A `natturufraedi/handrit/kafli-04.md` (Orka – jarðhiti og vatnsafl)

All three use kafli-01's exact format:
- title line and intro paragraph;
- Persónur, Tilfinningabogi and "Ný íðorð (3)";
- Staðreyndir og heimildir, every bullet with URL(s);
- Handrit table (Taktur | Lína) with all 7 beats in order, plus an English gist;
- Skotlisti, with its scene set listed and a 4-column table;
- Raddtexti.

## Verification
- `python3 tools/handrit_check.py handrit/*.md` exits 0:
  - kafli-01: OK – 218 orð, um 85 s
  - kafli-02: OK – 216 orð, um 84 s
  - kafli-03: OK – 219 orð, um 86 s
  - kafli-04: OK – 212 orð, um 83 s
- `python3 -m pytest tests -q` gives 33 passed.
- An extra throwaway cross-check confirmed:
  - every quoted Skotlisti fragment and every Handrit Lína appears word for word in the Raddtexti;
  - the Handrit Línur concatenate exactly to the Raddtexti.
  - The only coverage gaps are the "spyr Kári/Sóley" attributions after a closing quote, which the regex misses.
- Primary textbook source: I downloaded and read the full text of **Náttúrulega 3** from the MMS flipbook (vefir.mms.is/flettibaekur/namsefni/natturulega_3/, pages 65–77 orka, 94–104 and 121 hlýnun, 132–144 ytri öfl). The íðorð and definitions follow the book:
  - veðrun / rof / set;
  - gróðurhúsaáhrif / gróðurhúsalofttegundir / koltvíoxíð;
  - stöðuorka / hreyfiorka / raforka / varmaorka.

---

## Kafli 2 – Jöklar og ytri öfl (216 orð, ~84 s)
- **Hook as written:** "Einu sinni kom flóð undan jökli og hrifsaði brú af hringveginum!"
  - Setting: Skeiðarársandur, November 1996.
  - The eruption has melted the ice and the water collects for five weeks.
  - At its peak about 50,000 tonnes a second, which is 20 Olympic pools a second.
  - Icebergs ride the flood and the Gígjukvísl bridge disappears.
- **Core idea:** water in cracks freezes and breaks rock (veðrun). Water, ice or wind carries it away (rof). It settles when the carrier slows (set: "Það sem sest heitir set").
- **Analogy and mapping:** skafrenningur.
  - The wind carries snow, slows in the lee of the house, and the snow settles in a skafl.
  - Mapping as spoken: "Vindurinn er flóðið, snjórinn er sandurinn og skaflinn er setið."
- **Prediction:** "Hvað heldurðu að gerist þegar flóðið hægir á sér? ... Það missir farminn!"
- **Big number → comparison:**
  - 50,000 t/s → 20 Olympic pools a second.
  - Also "tvöfalt hraðar → sextíu og fjórum sinnum þyngri steinum" (Vísindavefur's sixth-power example).
- **Misconception refuted (Kári):** "vatn er mjúkt! Hvernig brýtur það brú?" Answer: fast water carries ice, rock and sand, and its carrying power climbs steeply with speed.
- **Callback:** "Þannig að flóð tók brúna... en það voru flóð sem bjuggu til landið sem vegurinn liggur á." Skeiðarársandur is made of glacial-river and jökulhlaup sediment, per Vísindavefur 60999 and 1775.
- **New íðorð:** veðrun, rof, set.
- **Scene set:** `hlaup`, `jokull`, `bill` (kids in the back seat on the Ring Road today), `berg`, `skafl`, `sandur`, `bord` (×9).
- **Dropped or replaced:**
  - "Ice blocks the size of houses": only Wikipedia and tourism pages say this, and the Durham paper (blocks up to 45 m) returned 403. Replaced by "Stórir ísjakar".
  - Sediment tonnage of the flood: dropped, because figures differ by area and method (38 M m³ deposited in the proglacial depression, 12.8 M m³ net on the sandur, 1.8×10⁸ m³ flux).
  - Twisted-girder monument at Skaftafell: dropped. Sources disagree on whether the girders came from the Skeiðará or the Gígjukvísl bridge.
  - Grímsvötn name and "á hringveginum" in the Afleiðing: cut from the voice for length. The facts keep them.
- **Sources disagree:**
  - Peak flow: ~45,000 m³/s (from Grímsvötn volume), ~50,000 (Vísindavefur 6660), ~53,000 (Magilligan et al. 2002), and "up to 50–60,000" (en.wikipedia).
  - I used "um fimmtíu þúsund", Vísindavefur's wording, which sits inside all of them. Pools: 18–24 depending on the estimate, so "tuttugu" holds.
  - Skeiðará bridge: one update says "badly damaged but not destroyed", another says about 700 of 900 m still stood, and USGS says it was "also carried away". The voice only says the Gígjukvísl bridge vanished, which all sources agree on.
- **English gist:** A flood bursts from under Vatnajökull in 1996 and snatches a bridge off the Ring Road, at about 50,000 tonnes of water a second. Kári: "Water is soft, how can it break a bridge?" Because fast water carries ice and rock, and twice the speed rolls stones 64 times heavier: that is *rof*. The rock comes from frost cracking the bedrock (*veðrun*), and when the flood slows it drops its load (*set*), just like wind dropping snow in a drift behind a house. The twist: the sandur under the road was itself built by floods.

## Kafli 3 – Veður, loftslag og hlýnun (219 orð, ~86 s)
- **Hook as written:** "Einu sinni héldu Íslendingar jarðarför... fyrir jökul!"
  - Setting: Ok, August 2019, about 100 people.
  - Children fix the plaque to a stone; the bottom line says "fjögur hundruð og fimmtán".
  - Okjökull got too thin to creep and no longer counts as a glacier.
  - The plaque expects all Icelandic glaciers to go the same way in 200 years.
- **"415 ppm" spoken as:** "Af hverri milljón sameinda í loftinu eru fjögur hundruð og fimmtán koltvíoxíð."
  - This is correct per NOAA: ppm is a dry-air mole fraction, "in every million molecules of (dry) air there are on average 413 CO₂ molecules".
  - Then: about 280 before people burned coal and oil (NOAA climate.gov: "280 ppm or less").
- **Core idea:**
  - The sun warms the Earth and the Earth sends heat out to space.
  - Greenhouse gases hold part of it back = gróðurhúsaáhrif.
  - This follows the outgoing-heat mechanism in Vísindavefur 4686, not the book's looser "hindra geisla sólar".
- **Analogy and mapping:** sængin.
  - Spoken: "Sængin býr ekki til varma, hún heldur bara í hann. Jörðin er þú, lofttegundirnar eru sængin og meira koltvíoxíð er þykkari sæng."
  - NASA Climate Kids uses the same blanket comparison.
- **Prediction:** "Hvað heldurðu að gerist ef jörðin hefði enga sæng? ... Hún yrði eins og frystikista: átján stiga frost að meðaltali!"
  - The numbers are −18 °C vs +15 °C (Vísindavefur 4686) and a freezer at −18 °C (MAST, reg. 557/1993). No Celsius ratio is used.
- **Misconceptions refuted:**
  - Kári: "Er þetta ekki gatið á ósonlaginu?" Answer: "Nei, Kári. Það er allt annað mál." Náttúrulega 3 p. 99 calls them "tvö aðskilin fyrirbæri".
  - Implicitly, "greenhouse effect = bad": "Sængin er sem sagt góð. En við erum að gera hana of þykka…"
- **Callback:** "Síðasta setningin á skildinum er skrifuð til þín: „Aðeins þú veist hvort við gerðum eitthvað.“" This is the plaque's own wording, addressed to the viewer.
- **New íðorð:** gróðurhúsaáhrif, gróðurhúsalofttegund, koltvíoxíð. Ósonlag is named only to reject Kári's guess and is not taught.
- **Scene set:** `ok`, `skjoldur`, `herbergi` (Sóley's room and duvet), `bord` (×11).
- **Dropped or replaced:**
  - Ok's area: cut. Sources give ~15 km² "fyrir rúmri öld" and ~16 km² c. 1890 → 4 km² c. 2000, and en.wikipedia gives 38 km² from a 1901 map. Kept only as background.
  - Today's ~427 ppm: cut from the voice for length; kept as background.
  - "Nærri helmingi fleiri": dropped, because "helmingi fleiri" is ambiguous in Icelandic (it can mean ×2).
  - The 40–50 m thickness criterion: reduced to "Jökull er ís sem skríður".
  - Weather vs climate: not in this chapter (see concern 1).
- **Sources disagree:**
  - Plaque wording differs between languages. The Icelandic says "fyrsti **nafnkunni** jökullinn", the English "the first Icelandic glacier". The voice avoids both.
  - The 2024 global CO₂ mean is given as 422.7 and as 422.8 ppm on the same climate.gov page (background only).
- **English gist:** In 2019 Icelanders held a "funeral" for a glacier, and the plaque ends with the number 415. That means 415 of every million air molecules are carbon dioxide, up from about 280 before we burned coal and oil. Kári blames the ozone hole; no, that's a different thing. CO₂ is a greenhouse gas that works like a duvet: it makes no heat but holds it in. Without the duvet Earth would be a −18 °C freezer, so the duvet is good, but we're making it too thick and the glaciers melt. The plaque's last line is written to you: "Only you know if we did something."

## Kafli 4 – Orka – jarðhiti og vatnsafl (212 orð, ~83 s)
- **Hook as written:** "Sturtan þín lyktar stundum eins og fúlegg. Eða prump!"
  - This is Vísindavefur 76796's own comparison: "ónýt egg, prump eða þá hverasvæði".
  - Setting: Reykjavík 1930, hot water piped from Þvottalaugar all the way to Austurbæjarskóli. Today jarðhiti heats most homes.
- **Egg-smell explanation:**
  - Voice: "Lyktin er af gasi sem á upptök sín í kviku djúpt í jörðinni. Nefið á þér finnur örlítið magn, en í heita vatninu er það hættulaust."
  - Vísindavefur: H₂S "á upptök sín í kvikuinnskotum í skorpu jarðar".
  - Veitur's terms: hitaveituvatn "er án súrefnis og inniheldur brennisteinsvetni … talið hættulaust".
  - UOS: "Margir finna lykt af brennisteinsvetni þótt styrkur þess sé mjög lítill" and it is harmful only "í miklum styrk".
- **Core idea:** "orka hverfur aldrei. Hún skiptir bara um form." (Náttúrulega 3: "Orka myndast ekki né eyðist…")
- **Analogy and mapping:** a bike down a long hill, braking all the way. Stöðuorka at the top, hreyfiorka on the way down, and the brakes turn hreyfiorka into varmi (book: brakes → "að mestu í varmaorku"). Then the analogy is mapped onto hydropower:
  - "Vatnið í lóninu er eins og þú efst í brekkunni."
  - "En í stað bremsa snýr vatnið vél sem breytir hreyfiorkunni í raforku."
- **Prediction:** "Hvað heldurðu að gerist við bremsurnar? ... Þær hitna!"
- **Big number → comparison:** at the largest power station (Fljótsdalsstöð) the water falls 400 m vertically (Landsvirkjun). That is "hærra en fimm Hallgrímskirkjur" (5 × 74.5 m = 372.5 m).
- **Misconception refuted (Kári):** "Og þegar ég er búinn í sturtu er orkan bara horfin!"
  - Answer: energy never disappears. "Að lokum verður öll orkan að varma. Hún hverfur ekki, hún dreifist bara svo mikið að við getum ekki notað hana aftur."
  - So "lost" is presented as converted to heat that has spread out, never as "used up".
- **Callback:** "Þess vegna þurfum við alltaf nýtt heitt vatn... fúleggjalykt og allt!"
- **New íðorð:** stöðuorka, hreyfiorka, raforka. The gas name brennisteinsvetni is deliberately not spoken; it is in the facts.
- **Scene set:** `bad` (Sóley in her lopapeysa testing the shower), `eldhus` (Kári at his kitchen tap; both at the end), `laugar` (1930), `skoli` (1930 classroom radiator), `brekka`, `virkjun`, `bord` (×10).
  - I moved Kári out of Sóley's bathroom on purpose. Everyone is clothed.
- **Dropped or replaced:**
  - "First hitaveita" claim: dropped. A farm in Mosfellsbær (1908) and Laugaskóli (1924) were earlier (UOS), so the voice says only "Reykjavík, 1930".
  - 90 %: replaced by "langflest hús". UOS gives 90 % of space-heating energy (2020), while Náttúrulega 3 gives "um 60 % orkunotkunar á heimilum", a different metric.
  - Hydro/geothermal split: stated only as "mest af rafmagni landsins" from hydro (see disagreement below).
  - "H₂S protects the pipes from corrosion" (true, per Vísindavefur): kept as background only, because it would be a second idea.
  - Laundry women at Þvottalaugar: cut from the voice for sentence length. The `laugar` shot shows it (reykjavik.is).
- **Sources disagree:**
  - Electricity split: Orkustofnun Orkutölur 2021 gives 70.4 % hydro / 29.6 % geothermal (production). The stjornarradid.is energy page gives 73 % / 26 % / 0.1 % wind (undated). "Mest" is true for both.
  - Where the 1930 pipe ended: UOS/Orkustofnun say "að Austurbæjarskóla"; Veitur says "upp á Skólavörðuholt". These are consistent, since the school sits there. The voice uses Austurbæjarskóla.
- **English gist:** Your shower sometimes smells like rotten eggs, or farts! The hot water has been piped from Þvottalaugar to Austurbæjarskóli since 1930, and today geothermal heat warms most Icelandic homes. The smell is a gas that comes from magma deep underground; your nose notices tiny amounts, and it's harmless. Kári thinks the energy is gone after his shower, but energy never disappears, it changes form. Bike down a hill braking and the brakes get hot: stöðuorka → hreyfiorka → heat. A hydropower plant does the same but swaps the brakes for a machine that makes raforka, after the water falls 400 m (more than five Hallgrímskirkjur). In the end everything becomes spread-out heat we can't reuse, so we always need new hot water, egg smell and all.

---

## Concerns
1. **Kafli 3 does not cover weather vs climate.** Keeping one core idea (the greenhouse effect, as spec §6 says) and the word budget left no room. The working title "Veður, loftslag og hlýnun" promises a bit more than the video delivers. The controller or user may prefer to retitle it, e.g. "Loftslag og hlýnun".
2. **"Jarðarför" is figurative.** It was a minningarstund; the international press called it a funeral. The facts note this.
3. **Term budget choices a reviewer may question:**
   - Kafli 4 says "vél" instead of túrbína/rafall, and doesn't name brennisteinsvetni.
   - Treated as known words: vatnsaflsvirkjun, jarðhiti, varmi and rafmagn (kafli 4); hlaup, jökulá and skafrenningur (kafli 2); ósonlag in kafli 3, named but not taught.
4. **Timing:** at the measured 2.56 words/s, the chapters run 83–86 s plus the prediction pause and the "..." pauses. Kafli 3 (219) is the closest to 90 s. If its take runs long, these cuts cost the least:
   - "Um hundrað manns ganga þangað sem jökullinn var." (8 words)
   - "Krakkar festa skjöld á stein." (5)
5. **Book vs exactness:** Náttúrulega 3's greenhouse text has imprecisions:
   - it says greenhouse gases "hindra geisla sólar í að fara aftur út";
   - it says the amount "hefur tvöfaldast", which is true for methane but CO₂ is about +50 %;
   - it says "sýrustig hafsins hækkar".
   - Kafli 3 follows Vísindavefur's mechanism (outgoing heat radiation) and NOAA's numbers instead, and avoids those claims.
6. **Unreachable sources:** several hosts couldn't be reached from this container. I used Vísindavefur, UOS (the former Orkustofnun), USGS, NOAA, Landsvirkjun and the MMS book instead.
   - vedur.is: its PDFs return 403 and the Okjökull news page is gone;
   - jokull.jorfi.is (connection reset);
   - or.is (connection fails); on.is (404);
   - rafhladan.is (403); the Durham paper (403).
   - No Veðurstofan glacier page is cited directly. The Okjökull facts rest on Oddur Sigurðsson's own Vísindavefur answers (31492, 70098) and NASA.
7. **New world sets:** these chapters need new 3D sets.
   - Kafli 2: `hlaup`, `jokull`, `bill`, `berg`, `skafl`, `sandur`.
   - Kafli 3: `ok`, `skjoldur`, `herbergi`.
   - Kafli 4: `bad`, `eldhus`, `laugar`, `skoli`, `brekka`, `virkjun`.
   - Each chapter's file lists its own scene ids.
8. **Audio tags:** only `[excited]` and `[curious]`, the ones proven in Geysir. Kafli 3's hook uses `[curious]` instead of `[excited]` because it is a funeral.

---

# Fix round 1 (Ruling 17)

## Results
- Checker: `python3 tools/handrit_check.py handrit/*.md` exits 0.
  - kafli-01: OK – 218 orð, um 85 s
  - kafli-02: OK – 220 orð, um 86 s (was 216)
  - kafli-03: OK – 222 orð, um 87 s (was 219; the cap was ≤ 222)
  - kafli-04: OK – 226 orð, um 88 s (was 212; the aim was ≤ 226)
- pytest: `python3 -m pytest tests -q` gives 33 passed.
- Handrit Línur joined = Raddtexti exactly, for all three files. My cross-check reports no "concatenation differs".
- Every Skotlisti fragment appears word for word in the Raddtexti.
- Skotlisti rows were renumbered where shots were split (K02 now has 29 rows, K03 32, K04 31).
- The English gists are kept in sync.

## Important

### I1 – K04: the hook now connects to energy, and the Stigmögnun has but/therefore stakes
- **Bridge line and Kári**, inserted exactly as given:
  - before: „Og þegar ég er búinn í sturtu er orkan bara horfin!“ segir Kári.
  - after: Heita vatnið ber líka orku úr jörðinni alla leið inn til þín. „En þegar ég er búinn í sturtu er orkan bara horfin!“ segir Kári.
  - New shot 13 (`bord`) shows a glowing energy thread running from the hot rock, up a borehole and along the pipe into your shower. Caption: ORKU yellow.
- **Stigmögnun**, now two beats:
  - before: Í dag hitar jarðhiti langflest hús á landinu.
  - after: En vatnið dugar bara í um sjötíu hús, og kolareykur liggur yfir bænum. Þannig að í dag hitar jarðhiti langflest hús landsins.
  - New source: Samorka's history "Um hitaveitur á Íslandi":
    - "Alls dugði vatnið til hitunar u.þ.b. 70 húsa" (about 2–3 % of residents);
    - the other houses burned coal or peat;
    - the 1938 election poster shows "svartur kolareykur yfir bænum" against clean air with hitaveita.
  - New scene `baer` (Reykjavík 1930 from the air) with shots 7–8: only about 70 warm houses glow, then coal smoke hangs over the town.
- **Words paid back to reach 226:**
  - "Heitt vatn úr Þvottalaugunum er leitt í pípu alla leið í Austurbæjarskóla." → "…leitt í pípu í Austurbæjarskóla." ("alla leið" now belongs to the bridge line.)
  - "Í stærstu virkjun landsins fellur það…" → "Í stærstu virkjuninni fellur það…"
  - "En í stað bremsa snýr vatnið vél sem breytir hreyfiorkunni í raforku. Þannig verður mest af rafmagni landsins til." → I cut the second sentence. The facts bullet is now marked as background, and the old power-line map shot is removed.
  - "Hún hverfur ekki, hún dreifist bara svo mikið að…" → "Hún hverfur ekki, en dreifist svo mikið að…"
  - Sóley: „En af hverju lyktar heita vatnið svona?“ → „Bíddu... af hverju lyktar vatnið svona?“ Same word count. It avoids three "En" openings in a row, and "Bíddu" is Sóley's line in K01 and K03.
- **Concern:** "Þannig að í dag…" jumps from 1930 to today. The cause (shortage and coal smoke, so more hitaveita) is compressed into "Þannig að". The native read may want a smoother link, but there is no word budget left.

### I2 – K03: the 415 number is in the past tense and still rising
- before: Af hverri milljón sameinda í loftinu eru fjögur hundruð og fimmtán koltvíoxíð. … voru þær um tvö hundruð og áttatíu.
- after: Af hverri milljón sameinda í loftinu **voru** fjögur hundruð og fimmtán koltvíoxíð. … voru þær um tvö hundruð og áttatíu. **Og þeim fjölgar enn.**
- Paid by the merge:
  - before: Um hundrað manns ganga þangað sem jökullinn var. Krakkar festa skjöld á stein.
  - after: Krakkar festa skjöld á stein þar sem jökullinn var.
- New shot 15: the counter keeps ticking past 415 and does not stop. Caption: FJÖLGAR yellow.
- Shots 4–5 now show the crowd of about 100 people, with the kids pressing the plaque on and then "þar sem jökullinn var".
- The facts bullet with the 2024 and October 2026 values is now linked to "Og þeim fjölgar enn". It is no longer marked background.

## Folded minors

### K03
- **Title:** "# Kafli 03 – Veður, loftslag og hlýnun" → "# Kafli 03 – Gróðurhúsaáhrif og hlýnun".
- **Ozone line:**
  - before: „Er þetta ekki gatið á ósonlaginu?“ Nei, Kári. Það er allt annað mál.
  - after: „Er þetta ekki gatið á ósonlaginu?“ Nei, Kári. Ósonlagið er sólarvörn jarðarinnar. Þetta er allt annað mál.
  - Checked against Náttúrulega 3 (flipbook p. 101 = book p. 99): the ozone layer "síar út stóran hluta af skaðlegum geislum sólarinnar og ver þannig lífríkið fyrir þeim". Book p. 66 says too much UV burns the skin. The facts bullet quotes both.
  - Shot 16 became two shots: `bord` "sólarvörn", where a thin high layer stops purple sunburn arrows (caption SÓLARVÖRN), then `herbergi` "Þetta er allt annað mál".
  - The term note now says ozone gets a one-line reason but is not one of the chapter's terms.
- **Shot 21 (was 19):**
  - before: "Sumar rauðu örvarnar skoppa af laginu og aftur niður."
  - after: "Sumar rauðu örvarnar lenda á sameindum í laginu, sem gleypa þær og senda varmann aftur í allar áttir, líka niður."
- **Prediction:** "Hvað heldurðu að gerist ef jörðin hefði enga sæng?" → "Hvað heldurðu að **myndi gerast** ef jörðin hefði enga sæng?"
- **"First" overclaim:** "Og Okjökull er bara sá fyrsti." → "En **hann** er bara byrjunin."
  - I used "hann" instead of "Okjökull" because the previous sentences are "En Okjökull varð of þunnur til þess. Hann telst ekki lengur jökull." "En Okjökull … En Okjökull" read badly. The word count is the same, and the "En" link and "byrjunin" are kept.
  - Caption is now BYRJUNIN.
- **Word budget:** to hold ≤ 222, "Sængin er sem sagt góð." → "Sængin er því góð."

### K02
- **Shot 14:** "risahnullungur" → "hnefastór hnullungur á vog (um 64 sinnum þyngri)".
- **Bursting line:**
  - before: Svo brýst það fram. Þegar mest lætur streyma um fimmtíu þúsund tonn af vatni á sekúndu.
  - after: **En** jökullinn heldur því ekki lengur. Það brýst fram! Þegar mest lætur streyma um fimmtíu þúsund tonn á sekúndu.
  - "af vatni" was cut to pay the words; it is implied, and the facts give 1 m³ ≈ 1 t.
  - The shot was split: `jokull` (the water lifts the ice shelf, caption HELDUR), then `hlaup` (BÚMM!).
- **Analogy opener:** "Eins og skafrenningur." → "Þetta þekkirðu úr skafrenningi." Caption SKAFRENNINGI.
- **Seat belts:** shots 12, 17 and 28 (formerly 11, 16 and 27) now say "með bílbelti" for the kids in the back seat.
- **Shot 24:** K02's shot 24 is the analogy board and has no power lines, so I applied this to K04.
  - K04 shot 27 (formerly 24): "neistar renna út í raflínur" → "ljósir, glóandi púlsar renna rólega eftir raflínunum út úr salnum (engir neistar)".
  - The K04 power-line map shot (formerly 25) was removed along with its sentence.

### K04
- **Smell line:** "Nefið á þér finnur örlítið magn, en í heita vatninu er það hættulaust." → "Nefið finnur lyktina þótt magnið sé örlítið, en í vatninu er hún hættulaus."
  - This is the requested construction, but I dropped "á þér" and "heita" for the word budget.
  - "hún" now agrees with "lofttegund", and the stamp reads HÆTTULAUS.
- **Gas wording:** "Lyktin er af gasi…" → "Lyktin er af **lofttegund**…" Same word count.
- **Shots 17–19 (formerly 14–16):**
  - Sóley wears a helmet ("með hjálm").
  - Shot 19 no longer has her touching the brakes. It shows heat shimmer plus a drawn thermometer shooting up, and she only looks.
  - New facts bullet quotes island.is: „Skylt er að nota hlífðarhjálm við hjólreiðar fyrir börn yngri en 16 ára“.
    - island.is returned 403 to a direct fetch. The quote comes from the search engine's copy of island.is/hjolreidar.
    - Older parliamentary sources mention 15 years (reg. 631/1999).

### Sources (voice copy unchanged)
- **K04 hitaveita bullet:**
  - Added the Veitur URL that holds the "upp á Skólavörðuholt" sentence (veitur.is/en/news/samfelagid-virkar-thegar-vid-erum-tengd, fetched and confirmed).
  - Added Samorka: 9 November 1930 water reached Austurbæjarskóli.
  - Noted the length disagreement: UOS/Orkustofnun say "3 km", Samorka says "um 2.450 metrar". The voice copy gives no length, and the old "3 km" badge was removed from shot 5.
- **K04 UOS H₂S bullet:** now quotes UOS exactly ("í miklum styrk er brennisteinsvetni skaðlegt heilsu"). It marks "air near geothermal sites, not tap water" as my inference and cites Veitur's "talið hættulaust" for the tap-water half.
- **K04 new bullet:** hot water carries heat energy, and pipes are insulated "svo hiti tapist sem minnst á leiðinni" (Náttúrulega 3 p. 74). Samorka adds that the Laugaveita water cooled only about 3 °C on the way to the school. This supports the bridge line.
- **K02 bridges bullet:** the Skeiðarárbrú disagreement is now written into the bullet. USGS says "also carried away"; the MTU update says "badly damaged but not destroyed" and Vísindavefur says "skemmdist". The voice copy names only Gígjukvísl.
- **K02 first bullet:** is.wikipedia kept, as the source for 30 September and "13 daga".

## Not done (deferred per instruction)
- Named person in the Sögusvið.
- Familiar comparison for 415.
- FROSTVEÐRUN sub-label.
- Count-noun "koltvíoxíð".

---

# Fix round 2 (Ruling 18, final polish)

The four drop-in wordings are applied exactly as given. Handrit, Skotlisti, Raddtexti and the English gists are in sync.

1. **K04 smell line:** "…en í vatninu er hún hættulaus." → "…en í vatninu er lofttegundin hættulaus."
2. **K04 Stigmögnun 2:** "Þannig að í dag hitar jarðhiti langflest hús landsins." → "Þannig að bærinn leitar lengra. Nú hitar jarðhiti langflest hús landsins."
   - The Samorka bullet now quotes the 1943 source: Hitaveita Reykjavíkur took over in autumn 1943 "með heitu vatni frá Suðurreykjum í Mosfellssveit".
   - Shot 9 is split into two shots:
     - `baer` "Þannig að bærinn leitar lengra": a new long pipe reaches out to Reykir, with a 1943 badge.
     - `bord` "Nú hitar jarðhiti…": the Iceland map.
   - Paid for in the bridge line: "Heita vatnið ber líka orku úr jörðinni alla leið inn til þín." → "Heita vatnið ber líka orku úr jörðinni inn til þín."
3. **K04 power station:** "Í stærstu virkjuninni fellur það…" → "Í stærstu virkjun landsins fellur það…"
4. **K03 duvet line:** "Sængin er því góð." → "Sængin er þá góð."

## Results
- Checker: `python3 tools/handrit_check.py handrit/*.md` exits 0.
  - kafli-01: OK – 218 orð, um 85 s
  - kafli-02: OK – 220 orð, um 86 s
  - kafli-03: OK – 222 orð, um 87 s
  - kafli-04: OK – 227 orð, um 89 s
- The cross-check confirms that the Handrit Línur joined equal the Raddtexti in all three files, and that every Skotlisti fragment appears word for word in the Raddtexti. K04 now has 32 shots.
- pytest: 33 passed.
