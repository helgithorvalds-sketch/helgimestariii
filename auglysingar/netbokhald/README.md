# Netbókhald.is – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1), sama snið og Astra-auglýsingarnar. Fjórar útgáfur til að velja úr; yfirlit í `netbokhald-yfirlit.jpg`.

| Útgáfa | Skrá | Nálgun | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/netbokhald-a-vefthema` | „Þú stofnaðir fyrirtæki. Ekki bókhaldsdeild.“ | Ljósmyndin af forsíðu netbokhald.is |
| B – kerfið | `utgafur/netbokhald-b-kerfid` | „Reikningar, VSK og laun. Allt á einum stað.“ | Skjámynd úr kynningarmyndbandinu á netbokhald.is |
| C – umsagnir | `utgafur/netbokhald-c-umsagnir` | „Einfalt kerfi. Fólk sem svarar.“ | Ljósmynd og þrjár umsagnir notenda af netbokhald.is |
| D – teiknuð | `utgafur/netbokhald-d-teiknud-an-med` | Vandamál → lausn: „Kvittanir í skókassa? Það er til betri leið.“ | Teikning úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„3 mánuðir fríir · Inneignin gildir í heilt ár“, QR á netbokhald.is/skraning, „Nefndu SVIF“.
Byggt á símaglósu 14.12 (Elvar: inneign, 3 mánuðir, gildir í heilt ár). **Óstaðfest orðalag**, sjá „Opið“.

## Heimildir
- Litir: dökkblár #094162, appelsínugulur #ff5b22, rjómi #f3f0eb. Letur: DM Sans. Allt úr CSS á netbokhald.is.
- Texti og tölur: netbokhald.is (forsíða, verðskrá, um okkur). Verð: eitt kerfi 5.900 kr. + vsk., allur pakkinn 13.754 kr. + vsk.
- Umsagnir í C eru orðréttar af forsíðunni, aðeins styttar.
- Teikning í D: Higgsfield (gpt_image_2_6), byggð á „Split Scene Before and After“ (#12892) og „Flat UI/Startup Style“ (#12631)
  úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum Netbókhalds.

## Opið (þarf svar frá Elvari)
1. Staðfesta tilboðið: eru þetta 3 fríir mánuðir, og fyrir hvaða pakka? Á QR að vísa á sérstaka síðu eða kóða?
2. Myndir í prentupplausn: lógóið (327 px) og ljósmyndirnar (um 500 px) eru teknar af vefnum og eru of litlar fyrir prentun.
3. Leyfi fyrir umsögnunum þremur í prentaðri auglýsingu (útgáfa C).
4. Inneignin þarf að vera rekjanleg í kerfi hjá þeim (t.d. kóði SVIF við skráningu).

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir DM Sans).
