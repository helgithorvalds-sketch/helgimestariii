# Fjölprent – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1) í flokknum „Skilti og merkingar“. Fjórar útgáfur til að velja úr; yfirlit í `fjolprent-yfirlit.jpg`.

| Útgáfa | Skrá | Nálgun | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/fjolprent-a-vefthema` | „Nýtt fyrirtæki? Flaggaðu því.“ | Ljósmynd af fánum Fjölprents af forsíðu fjolprent.is, sama uppbygging og forsíðan (dökkur toppur, blár flokkareitur) |
| B – bílamerkingar | `utgafur/fjolprent-b-bilamerkingar` | „Bíllinn keyrir hvort sem er. Láttu hann auglýsa þig.“ | Þrjár skýringarmyndir Fjölprents (útskorin merki, hálfmerking, heilmerking) af fjolprent.is/bilamerkingar |
| C – verkin | `utgafur/fjolprent-c-verkin` | „Nafnið þitt á bílinn, gluggann og vegginn. Á einum stað.“ | Fjórar ljósmyndir af raunverulegum verkum af fjolprent.is (Garðlist, Kids Coolshop, Go Campers, Besta deildin) |
| D – teiknuð | `utgafur/fjolprent-d-teiknud-omerkt-merkt` | Vandamál → lausn: „Enginn sér ómerkt fyrirtæki. Við merkjum það.“ | Teikning úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„Inneign upp í fyrstu pöntun + frí ráðgjöf“, sími 581 4141, QR á fjolprent.is/hafdu-samband, „Nefndu SVIF“.
Byggt á símtali 14.12 við Ragnar Másson framkvæmdastjóra (inneign upp í fyrstu pöntun og frítt símtal/ráðgjöf).
**Upphæð inneignar er ekki ákveðin** og er því hvergi nefnd í auglýsingunum, sjá „Opið“.

## Heimildir
- Litir: dökkblár #0F172A, konungsblár #173280, blár #0274be, ljósgrár #f5f5f5 úr CSS á fjolprent.is. Grænn #0a8a4a er tekinn úr merkinu.
- Letur: Heebo (fyrirsagnir) og Lato (meginmál), sömu Google-letur og vefurinn notar.
- Texti og staðreyndir: fjolprent.is (forsíða, Bílamerkingar, Fánar, Skilti, Merkingar, Gluggafilmur, Um okkur, Hafðu samband).
  Sími 581 4141, Norðlingabraut 14, opið 8–16 virka daga, „síðan 1955“, vöruflokkar og lýsing á þremur leiðum í bílamerkingum eru þaðan.
  „Grafíkdeild, framleiðsla og uppsetning á sama stað“ er byggt á starfsmannalistanum á Um okkur.
- Forsíðan er með myndband (Vimeo) í toppnum; í A er notuð ljósmynd af fánum Fjölprents af sömu síðu í staðinn.
- Merki: `logo-hvitt.png` (hvítt, á dökkum grunni) og `logo.png` (litmerkið af vefnum; hvíta undirlínan „-Merkir fyrirtæki“ var fjarlægð því hún sést ekki á ljósum grunni).
- Teikning í D: Higgsfield (gpt_image_2_6), tvær myndir, byggðar á „Split Scene Before and After“ (#12892) og „Flat UI/Startup Style Illustration“ (#12631)
  úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum Fjölprents. Enginn texti er í myndunum.

## Opið (þarf svar frá Ragnari)
1. **Upphæð inneignarinnar.** Ragnar þarf að gefa upp upphæðina (og skilyrði ef einhver eru, t.d. lágmarkspöntun eða gildistíma). Þá er hún sett inn í tilboðsreitinn.
2. Staðfesta orðalagið „frí ráðgjöf“ og að 581 4141 sé rétta númerið til að bóka hana. Á QR að vísa á fjolprent.is/hafdu-samband eða annað?
3. Inneignin þarf að vera rekjanleg í kerfi hjá þeim (t.d. kóði SVIF við pöntun).
4. Leyfi viðskiptavina fyrir myndunum í útgáfu C (Garðlist, Kids Coolshop, Go Campers, Besta deildin). Þær eru á vef Fjölprents en vörumerkin eru annarra.
5. Merki í prentupplausn (helst vektor, SVG/PDF/AI). Merkin af vefnum eru of lítil: litmerkið 260 px (C og D), hvíta merkið 465 px (rétt sleppur í B, aðeins of lítið í A).
6. Teikningarnar í D eru 1024 px og sýndar um 1430 px breiðar í prentskránni, því aðeins undir prentupplausn. Hægt að stækka (upscale) ef D verður valin.
7. Vefurinn segir bæði „stofnað 1955“ og „framleitt fána í 75 ár“. Auglýsingarnar nota aðeins „síðan 1955“.

Aðrar myndir eru í lagi fyrir prentun: fánamyndin (1866 px), bílamyndirnar í B (1200 px, sýndar 930 px) og verkmyndirnar í C (smækkaðar í 1600 px úr 4000 px frumritum).

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir Heebo og Lato).
QR: `qr.svg` vísar á https://fjolprent.is/hafdu-samband/ (svarar 200, allar fjórar PNG-skrár lesast rétt).

## Umferð 2 – myndirnar selja
Ný hönnun eftir endurgjöf: ljósmyndir af raunverulegum verkum af fjolprent.is eru aðalatriðið, allir vöruflokkar nefndir, engar teikningar.
Umferð 1 er óbreytt í `src/` og `utgafur/`. Yfirlit: `fjolprent-yfirlit-2.jpg`. Frumskrár í `src-2/`, útgáfur í `utgafur-2/` (PNG 3000×3000 + PDF).

| Útgáfa | Skrá | Fyrirsögn | Uppbygging |
|---|---|---|---|
| 2A – mósaík | `utgafur-2/fjolprent-2a-mosaik` | „Fánar, bílar, skilti, gluggar. Við merkjum allt.“ | Þétt mósaík, 12 myndir með 12 flokksheitum, 7 flokkar til viðbótar í textalínu |
| 2B – hetjumynd | `utgafur-2/fjolprent-2b-hetja` | „Nýtt fyrirtæki? Láttu bæinn sjá það.“ | Ein stór bílamerking (Hreint) og ræma af 6 flokkamyndum, öll þjónustan talin upp fyrir neðan |
| 2C – vörulisti | `utgafur-2/fjolprent-2c-vorulisti` | „Níu leiðir til að láta sjá sig. Allar á einum stað.“ | 9 reitir, mynd við hvern vöruflokk af vefnum og undirflokkar taldir upp |
| 2D – klippimynd | `utgafur-2/fjolprent-2d-klippimynd` | „Nýtt fyrirtæki? Flaggaðu því.“ | Skáskorin klippimynd, 9 myndir í tveimur röðum, fyrirsögn og merki í bláum borða á milli |

**Valin útgáfa: 2A (mósaík).** Eigandi bæklingsins valdi 2A og breytti tilboðinu þar í
„15.000 kr. gjafabréf upp í fyrstu pöntun. Nefndu SVIF.“, sett upp sem gjafabréfsmiði með QR, 581 4141 og fjolprent.is.
Upphæðin (15.000 kr.) er tala eiganda bæklingsins og **Fjölprent (Ragnar) þarf að staðfesta hana**, ásamt skilyrðum ef einhver eru.
„Frí ráðgjöf“ er ekki lengur í 2A. 2B–2D eru óbreyttar með eldra orðalagi („Inneign upp í fyrstu pöntun + frí ráðgjöf“, engin upphæð).

**Opið í umferð 2**
- Myndirnar eru allar af fjolprent.is (Verkin, vöruflokkasíður, forsíða) en sýna vörumerki viðskiptavina, hvert með litlum myndatexta:
  Hreint, Besta deildin, Go Campers, Kids Coolshop, Brandr, Collab (Ölgerðin), Elko, Blæti, Garðlist, Górilla vöruhús, Agla gosgerð, H verslun, Óransín, Tuborg, Pepsi.
  Fjölprent þarf að staðfesta að nota megi þær í prentaðri auglýsingu. Veggmyndin með logunum (2A) og ljósaveggurinn (2B, 2D) eru án myndatexta því eigandi sést ekki.
- Undir prentupplausn: gluggafilmumyndin (716 px, sýnd um 900 px breið í 2C; sleppur í 2A) og merkin (sjá lið 5 að ofan).
  Aðrar myndir eru 1024–3000 px og nægja í þeirri stærð sem þær eru sýndar. Frumrit í fullri upplausn (allt að 4000 px) eru til á vefnum ef stækka þarf.
- Engin mynd fannst á vefnum af þeirra eigin límmiðum, LED neon eða strandflöggum í notkun (aðeins litlar vörumyndir, 600 px); þeir flokkar eru því nefndir í texta.
- Í 2D nær klippimyndin viljandi út fyrir síðuna (skáskurður), svo `render.cjs` skráir „outside page“ þar; ekkert efni tapast.
- Sýningarbásar og vörustandar með andlitsmyndum í auglýsingaefni (Garnier, Mist, Júlevenner) voru ekki notaðir.
