# Hringiðan – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1), sama snið og hinar auglýsingarnar í bæklingnum. Flokkur: „Net, sími og lén“.
Fjórar útgáfur til að velja úr; yfirlit í `hringidan-yfirlit.jpg`. Allt efni er úr fyrirtækjaþjónustunni á hringidan.is, ekki heimilishlutanum.

| Útgáfa | Skrá | Nálgun | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/hringidan-a-vefthema` | „Nýtt fyrirtæki? Net, sími og lén á einum stað.“ | Uppsetning forsíðu hringidan.is: lituð spjöld með routernum og 3CX símkerfinu af vefnum |
| B – fyrirtækjalausnir | `utgafur/hringidan-b-fyrirtaekjalausnir` | „Fyrsti vinnudagurinn. Netið á að virka.“ | Ljósmyndin efst á hringidan.is/fyrirtaeki og þjónustutáknin sex af sömu síðu |
| C – traust | `utgafur/hringidan-c-traust` | „Elsta internetþjónusta á Íslandi. Fyrir nýjasta fyrirtækið.“ | Ljósmyndin af „Um okkur“ og þrjár umsagnir viðskiptavina af forsíðunni |
| D – teiknuð | `utgafur/hringidan-d-teiknud-an-med` | Vandamál → lausn: „Net hér, sími þar, lén annars staðar? Eitt símtal dugar.“ | Teikning úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„Frí ráðgjöf um net og síma fyrir nýja fyrirtækið“, QR á hringidan.is/fyrirtaeki, sími 525 2400, „Nefndu SVIF“.
**Þetta er TILLAGA, ekki staðfest tilboð**, sjá „Opið“. Byggt á því sem stendur á fyrirtækjasíðunni:
„Má bjóða þér kynningu? Það er frítt… Ég óska eftir ráðgjöf frítt“. Engin verð eða afslættir eru búnir til.
Tilboðið í heimilisbæklingnum var annað („3 mánuðir frítt“ af neti og farsíma, gjafabréf) og er ekki notað hér.

## Heimildir
- Lógó: opinbera merkið úr vektor-PDF frá Hringiðunni (úr fyrri auglýsingum í þessu repo, commit `f732aa7`):
  `src/logo.png` í réttum litum á hvítum grunni (A, C, D), `src/logo-hvitt.png` hvítt á dökkum grunni (B).
- Litir: blár #1c63b7 og ljósblár #00adef (úr lógóinu), vefblár #006fb4, dökkblár #003c62, grænn #00b681 (úr CSS á hringidan.is).
- Letur: Raleway (fyrirsagnir og texti) og Roboto (tölur og verðspjöld), sama letur og á hringidan.is, sótt af Google Fonts.
- Síður: hringidan.is (forsíða), /fyrirtaeki, /um-okkur. Sótt 15.12.2026.
- Verð af /fyrirtaeki: 1 Gíg internet fyrir fyrirtæki 12.990 kr./mán (föst IP tala, ótakmarkað gagnamagn, WiFi 7 router),
  DNS hýsing 998 kr./mán, „Allt í einum pakka. Verð frá 19.990 + VSK.“
- Staðreyndir í C af /um-okkur og forsíðu: stofnuð 1995, „elsta internetþjónusta á Íslandi“, „yfir 30 ára“, „Persónuleg þjónusta er okkar mottó“,
  eigin ljósleiðarahringur í Reykjavík, „Fyrst til að bjóða 10.000 Mbps ljósleiðaratengingu fyrirtækja“. Opnunartími úr fæti síðunnar.
- Umsagnir í C eru orðréttar af forsíðunni (Google-umsagnir), aðeins styttar; úrfelling merkt með […].
- Teikning í D: Higgsfield (gpt_image_2_6), tvær myndir, byggðar á „Split Scene Before and After“ (#12892) og
  „Flat UI/Startup Style Illustration“ (#12631) úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum Hringiðunnar. Enginn texti í myndunum.

## Opið (þarf svar frá Guðmundi Kr. Unnsteinssyni)
1. **Tilboðið er TILLAGA.** „Frí ráðgjöf um net og síma fyrir nýja fyrirtækið“ er óstaðfest. Vill Hringiðan þetta, eða annað tilboð
   (t.d. frí uppsetning eða frír mánuður)? Það má ekki vera sama tilboð og í heimilisbæklingnum.
2. Staðfesta verðin sem birtast: 12.990 kr./mán fyrir 1 Gíg (er það með eða án VSK, og er aðgangsgjald innifalið?),
   DNS hýsing 998 kr./mán og „Verð frá 19.990 kr. + VSK“ (á mánuði?). Verðin má líka taka út.
3. Á QR að vísa á hringidan.is/fyrirtaeki eða á sérstaka síðu/eyðublað fyrir SVIF? Þarf að vera hægt að rekja „Nefndu SVIF“ hjá þeim.
4. Myndir undir prentupplausn (teknar af vefnum): ljósmyndin í B (1600 px, þyrfti 3000), routerinn í A (553 px, þyrfti um 700),
   ljósmyndin í C (1199 px, þyrfti um 1350) og teikningarnar í D (1024 px, þyrfti um 1300; má uppskala).
   Ljósmyndirnar í B og C eru myndabankamyndir af vefnum þeirra; eigin myndir af starfsfólki eða búnaði væru betri.
5. Leyfi fyrir umsögnunum þremur (Davíð Harðarson, Sólrún Pálsdóttir, Todda Hreiðarsdóttir) í prentaðri auglýsingu (útgáfa C).
6. Orðalag sem er ekki orðrétt af vefnum: „Varatenging ef eitthvað bilar“ (B) og „Þráðlaust net sett upp“ (A) lýsa „Varasamband“ og „WiFi lausnir“.

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir Raleway og Roboto).
