# LOCAL lögmenn – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1), sama snið og hinar auglýsingarnar í bæklingnum. Fjórar útgáfur til að velja úr; yfirlit í `local-logmenn-yfirlit.jpg`.
Svið í bæklingnum: lögfræðiþjónusta fyrir ný félög, félagaréttur og vinnuréttur (ekki vörumerki, Vanda Legal er með þau).

| Útgáfa | Skrá | Nálgun | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/local-logmenn-a-vefthema` | „Nýtt félag. Fyrstu samningarnir skipta mestu.“ | Forsíðumyndin af locallogmenn.is, sama uppsetning og forsíðan |
| B – skjölin | `utgafur/local-logmenn-b-skjolin` | „Þrjú skjöl sem borgar sig að vanda í upphafi.“ | Skrifstofan (úrklippa úr forsíðumyndinni) og orðrétt tilvitnun af síðunni „Stofnun félags“ |
| C – fólkið | `utgafur/local-logmenn-c-folkid` | „Talaðu við lögmann áður en á reynir.“ | Ljósmynd af Áslaugu Gunnlaugsdóttur af locallogmenn.is og staðreyndir af vefnum |
| D – teiknuð | `utgafur/local-logmenn-d-teiknud-handsalad` | Vandamál → lausn: „Handaband er góð byrjun. Samningur er betri.“ | Tvær teikningar úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„Frítt 30 mínútna viðtal“ fyrir ný fyrirtæki, QR á locallogmenn.is/hafa-samband, sími 527 9700, „Nefndu SVIF“.
**TILLAGA, óstaðfest.** LOCAL sagði já við 3 mánuðum í bæklingnum en tilboðið sjálft er ómótað. Engin verð eða tilboð eru á vefnum
þeirra, svo þetta er sjálfgefna tillagan. Vefurinn býður „Bóka viðtal“ og gefur upp viðtalstíma, sem tilboðið byggir á. Sjá „Opið“.

## Heimildir
- Litir: dökkblár #002c43, blágrænn #127089, gylltur #b78018, rjómi #edeae4. Letur: Nunito Sans (Google Fonts). Hvort tveggja úr CSS á locallogmenn.is.
- Lógó: SVG af vefnum (hvíta útgáfan, lituð dökkblá fyrir ljósan bakgrunn).
- Síður sem voru notaðar: forsíða, Hafa samband, Fyrirtækjaráðgjöf og félagaréttur, Stofnun félags, Vinnuréttur – starfsmannamál, Áslaug Gunnlaugsdóttir.
- Staðreyndir í C: stofnuð 2010, fjórir eigendur (allir lögmenn), viðtalstímar mán. og fim. kl. 9–12 og mið. kl. 12–15, Hús verslunarinnar 12. hæð, Kringlunni 7. Allt af vefnum.
- Tilvitnunin í B er orðrétt af síðunni „Stofnun félags“, stytt með […].
- Þjónustuliðirnir (stofnun félags og val á félagaformi, hluthafasamkomulag, ráðningarsamningar, kaupréttarsamningar, samningagerð) eru allir nefndir á vefnum.
  Lýsingarnar í B (hvað hvert skjal tekur á) og textinn í D eru okkar orðalag, ekki af vefnum.
- Teikningar í D: Higgsfield (gpt_image_2_6), tvær myndir, byggðar á „Flat UI/Startup Style Illustration“ (#12631) og hugmyndinni úr
  „Split Scene Before and After“ (#12892) úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum LOCAL. Enginn texti er í myndunum.

## Opið (þarf svar frá Áslaugu)
1. **Tilboðið er TILLAGA:** er „Frítt 30 mínútna viðtal fyrir ný fyrirtæki“ í lagi, eða vilja þau annað (t.d. fast verð á hluthafasamkomulagi eða afslátt)? Gildistími og skilyrði?
2. Yfirlestur lögmanns á öllum texta, sérstaklega lýsingunum þremur í B og „Munnlegt / Skriflegt og yfirfarið“ í D, svo ekkert lesist sem lögfræðiráðgjöf eða loforð.
3. Leyfi fyrir myndunum: Áslaug er í A og C, og annar starfsmaður sést í forsíðumyndinni í A. Titillinn í C er „Lögmaður og einn eigenda LOCAL lögmanna“.
4. Myndir í prentupplausn: forsíðumyndin dugar í A (3189 px), en úrklippan í B (um 840 px á 300 px fleti) og myndin af Áslaugu í C (2560×1707, vefútgáfa) eru rétt undir 300 pt. Frumskrár væru betri.
   Teikningarnar í D eru 1024 px (þyrftu um 1300 px); flatar litamyndir þola stækkun en best væri að endurgera þær stærri ef D er valin.
5. Á QR að vísa á locallogmenn.is/hafa-samband eða á sérstaka síðu/netfang? Bókanir þurfa að vera rekjanlegar („Nefndu SVIF“).
6. Staðfesta síma 527 9700 og netfang local@locallogmenn.is sem tengilið í auglýsingunni (hvort tveggja af vefnum).

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir Nunito Sans).
