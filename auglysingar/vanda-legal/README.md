# Vanda Legal – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1), flokkur „Vörumerki og hugverk“. Fjórar útgáfur til að velja úr; yfirlit í `vanda-legal-yfirlit.jpg`.

| Útgáfa | Skrá | Nálgun | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/vanda-legal-a-vefthema` | „Fyrirtækið er skráð. En vörumerkið?“ (fyrirsögnin færð af B að ósk Helga) | Jökulmyndin af forsíðu vandalegal.is, með sömu rjómalituðu slæðu og á vefnum |
| B – skráningin | `utgafur/vanda-legal-b-skraning` | „Fyrirtækið er skráð. En vörumerkið?“ Þrjú skref að skráðu vörumerki | Sama jökulmynd sem borði, óbreytt (svarthvít) |
| C – reynslan | `utgafur/vanda-legal-c-reynsla` | „Er nafnið laust? Fáðu svar frá sérfræðingi.“ | Ljósmyndin af Dagnýju og ferillinn af síðunni „Um stofuna“ |
| D – teiknuð | `utgafur/vanda-legal-d-teiknud-oskrad-skrad` | Vandamál → lausn: „Sama merki á næsta horni? Skráðu þitt fyrst.“ | Tvær teikningar úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„Ókeypis bráðabirgðamat á vörumerki“, QR á vandalegal.is/#hafa-samband (fyrirspurnaformið á forsíðunni), „Nefndu SVIF“.
Byggt á símaglósu 14.12 (Dagný: fólk á að skrá vörumerkin sín; ókeypis bráðabirgðamat). Engin skilyrði eru sett fram
því þau liggja ekki fyrir. **Óstaðfest orðalag**, sjá „Opið“.

## Heimildir
- Litir: rjómi #f1eadf, ljós #fbf8f3, dökkur #1b1f28 / #0f131b, grár #4b5261, sandur #c4b49b / #a8957a. Allt úr CSS á vandalegal.is.
- Letur: Cormorant Garamond (fyrirsagnir) og Hanken Grotesk (meginmál), sömu vefletur og á vandalegal.is, sótt af Google Fonts.
- Lógó: `vanda-logo.svg` af vefnum (vektor). `logo-ljost.svg` er sama skrá í rjómalit fyrir dökkan flöt.
- Síður: forsíða (þjónustulisti, sími, netfang) og „Um stofuna“ (ferill og ljósmynd).
- Sími 865 6364 og vanda@vandalegal.is eru eins og á forsíðunni (á „Um stofuna“ stendur dagny@vandalegal.is).
- Þjónusta á vefnum: Vörumerki og hönnun, Tækniréttur, Höfundaréttur, Hugverkastefna, auk samningagerðar.
  „Almenn lögfræðiþjónusta“ kemur úr símtalinu, ekki af vefnum.
- Ferillinn í C er orðréttur af „Um stofuna“. „12 ára reynsla“ byggir á „Undanfarin 12 ár hefur Dagný starfað í tengslum við vörumerki, einkaleyfi og hönnun“.
- Teikningar í D: Higgsfield (gpt_image_2_6), 2 myndir, byggðar á „Flat UI/Startup Style Illustration“ (#12631) og
  „Split Scene Before and After“ (#12892) úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum Vanda Legal. Enginn texti í myndunum.

## Opið (þarf svar frá Dagnýju)
1. Staðfesta tilboðið og orðalagið: hvað felst í bráðabirgðamatinu, gildir það um eitt merki, og er einhver tímafrestur?
2. Lesa yfir lagalegar fullyrðingar: „Skráning í fyrirtækjaskrá er ekki vörumerkjaskráning“ (A), skrefin þrjú (B) og
   punktana í D („Óvissa um hver á réttinn“, „Vörumerkið er skráð á fyrirtækið“). Þetta er ekki tekið af vefnum.
3. Titill: í C stendur „Stofnandi Vanda Legal“ (eins og á vefnum) og „lögmanni“ í texta. Staðfesta.
4. Leyfi fyrir ljósmyndinni af Dagnýju í prentaðri auglýsingu (C) og betri skrá ef hún er til.
5. Myndir undir prentupplausn: jökulmyndin (1932 px, þyrfti um 3200 px í A og 3000 px í B), ljósmyndin af Dagnýju
   (960 px, þyrfti um 1900 px) og teikningarnar í D (1024 px, þyrftu um 1450 px; hægt að stækka í Higgsfield).
6. Á QR að vísa á forsíðuna (fyrirspurnaformið) eða á sérstaka síðu? Hvaða netfang á að standa, vanda@ eða dagny@?
7. Tilboðið þarf að vera rekjanlegt hjá þeim (t.d. að fólk nefni SVIF í fyrirspurninni).

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir Cormorant Garamond og Hanken Grotesk).
