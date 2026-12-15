# Birta Media – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1). Fjórar útgáfur til að velja úr; yfirlit í `birta-media-yfirlit.jpg`.
Flokkur í bæklingnum: „Auglýsingar og markaðssetning“, með áherslu á samfélagsmiðla, efni og myndbönd.

| Útgáfa | Skrá | Fyrirsögn | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/birta-media-a-vefthema` | „Fyrirtækið er komið. Hvar eru fylgjendurnir?“ | Myndaklippan (fuglar, ský, blek) úr forsíðuhreyfimyndinni á birtamedia.is, sama uppsetning og á forsíðunni |
| B – teymið | `utgafur/birta-media-b-teymid` | „Enginn tími til að pósta? Við höfum hann.“ | Teymismyndirnar þrjár af birtamedia.is, nöfn og sérsvið orðrétt af vefnum |
| C – hvar þarft þú hjálp | `utgafur/birta-media-c-hvar-hjalp` | „Engir fylgjendur. Ekkert efni. Enginn tími.“ | Könnunin „Hvar þarft þú hjálp?“ og lógó úr „Við höfum unnið með“ af birtamedia.is |
| D – teiknuð | `utgafur/birta-media-d-teiknud-an-med` | Vandamál → lausn: „Þögn á miðlunum? Við sjáum um efnið.“ | Teikning úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„Frí ráðgjöf“ fyrir ný fyrirtæki, QR á birtamedia.is/pantadu-fria-radgjof, „Nefndu SVIF“.
**TILLAGA, óstaðfest.** Ekkert tilboð var ákveðið í símtalinu 14.12. Byggt á því að vefurinn auglýsir sjálfur
„Pantaðu fría ráðgjöf“, svo ekkert er lofað umfram það sem þau bjóða nú þegar. Engin verð eru í auglýsingunum.

## Heimildir
- Litir úr CSS og lógói birtamedia.is: grænblár #59a49f, dökkgrænn #006860 (lógó), bleikur #f3859e, ljósbleikur #fdc9d6,
  gylltur #dbb863, svartur #181818.
- Letur: Poppins (fyrirsagnir, 800) og Open Sans (meginmál), sömu Google-letur og vefurinn notar.
- Síður: forsíða, /um-okkur/, /hvar-tharft-thu-hjalp/, /askriftarleidir/, /pantadu-fria-radgjof/.
- Sími 663 7089 og birta@birtamedia.is eru þau sem standa í fæti vefsins.
- Gátlistinn í C er orðréttur úr könnuninni á vefnum (fjórir liðir af fimmtán, sá fjórði styttur).
- Teikning í D: Higgsfield (gpt_image_2_6), ein mynd, klippt í tvennt. Byggð á „Flat UI/Startup Style Illustration“ (#12631)
  og „Split Scene Before and After“ (#12892) úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum Birtu.
- Vefurinn sýnir engin verk (ekkert portfolio), aðeins forsíðuklippuna, teymismyndir og lógó viðskiptavina. Þess vegna er ekkert raunverulegt
  efni úr þeirra smiðju í auglýsingunum.

## Opið (þarf svar frá Elínu Arnar, 821 5568, eða Auði Elísabetu, 869 0937)
1. **Tilboðið er TILLAGA:** staðfesta „Frí ráðgjöf“ eða senda annað (t.d. lengd fundar, afslátt af fyrsta mánuði). Ef inneign eða afsláttur
   verður fyrir valinu þarf það að vera rekjanlegt hjá þeim (t.d. kóðinn SVIF).
2. Hvaða sími og netfang á að standa? Nú 663 7089 og birta@birtamedia.is af vefnum (númerið er skráð á Ingu Margréti á /um-okkur/).
3. Útgáfa B: samþykki Elínar, Auðar og Ingu fyrir myndum og nöfnum í prentaðri auglýsingu.
4. Útgáfa C: leyfi til að sýna lógó viðskiptavina (Atomos, Eddan, Hey Iceland, Klíníkin Ármúla, Stockfish, Flæði) á prenti.
5. Eigin verk: senda 3–6 dæmi um efni eða myndbönd sem þau hafa unnið, þá má skipta forsíðuklippunni í A út fyrir raunveruleg verk.
6. Myndir í prentupplausn. Of litlar núna: forsíðuklippan í A (596–852 px, tekin úr GIF), lógó viðskiptavina í C (um 300 px)
   og teikningin í D (um 505 px hvor helmingur). Lógó Birtu (1702 px) og teymismyndir (1080 px) eru í lagi.
7. Verð á vefnum stangast á (forsíða: Blik 139.900 kr., /askriftarleidir/: 129.900 kr.), því eru engin verð notuð. Láta vita ef verð á að sjást.

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir Poppins og Open Sans).
