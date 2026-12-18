# ECIT Ísland – auglýsing í SVIF fyrirtækjabæklinginn (ný fyrirtæki)

Ferköntuð síða (1:1), sama snið og hinar auglýsingarnar í bæklingnum. Fjórar útgáfur til að velja úr; yfirlit í `ecit-yfirlit.jpg`.
Hlutverk ECIT í bæklingnum er „Bókhaldsstofa og launavinnsla“: við gerum þetta fyrir þig og þú talar við ráðgjafa (ekki kerfi sem þú sérð um sjálf(ur)).

| Útgáfa | Skrá | Nálgun | Mynd |
|---|---|---|---|
| A – vefþema | `utgafur/ecit-a-vefthema` | „Bókhaldið í lagi frá fyrsta degi“ | Dökkblái vatnsflöturinn af forsíðu ecit.com/is (kyrrmynd úr forsíðumyndbandinu), hástafaletur og þjónustuflísar eins og á forsíðunni |
| B – þjónustan | `utgafur/ecit-b-thjonustan` | „Hver færir bókhaldið hjá þér? Við getum séð um það.“ | Blátónuð ljósmynd af þjónustusíðunni „Útvistun“ á ecit.com/is |
| C – fólkið | `utgafur/ecit-c-folkid` | „Nýtt fyrirtæki? Fáðu fastan tengilið frá byrjun.“ | Ljósmynd af „Um okkur“ á ecit.com/is, tölur um ECIT á Íslandi |
| D – teiknuð | `utgafur/ecit-d-teiknud-fyrir-eftir` | Vandamál → lausn: „Bókhaldið hleðst upp. Við tökum við því.“ | Teikning úr Higgsfield (eina teiknaða útgáfan) |

Hver útgáfa er til sem PNG (3000×3000 px) og PDF (vektor-texti).

## Tilboðið
„30.000 kr. inneign + frír ráðgjafarfundur“, undirtexti „Inneign upp í þjónustu ECIT og einn fundur um bókhaldið og hvað hentar best í byrjun.“
QR á ecit.com/is/hafdu-samband/ (svarar 200), sími 419 7100, ecit.is, „Nefndu SVIF“.
Byggt á símaglósu 14.12 (Kristinn og Þorkell: inneign upp í þjónustu og einn frír fundur um bókhald og hvað er best í byrjun).
**Upphæðin 30.000 kr. er óstaðfest** („kannski 30.000 kr.“), sjá „Opið“.

## Heimildir
- Litir: dökkblár #002C55, dekkri blár #03223F, blár #2377BA, ljósblár #39B1E5, ljós #F5F5F4. Allt úr CSS á ecit.com/is.
- Letur: Manrope, sama letur og á vefnum, sótt af Google Fonts. Vefurinn notar þyngd 900 í fyrirsögnum en Manrope á Google Fonts nær í 800, svo 800 er notað.
- Lógó: SVG af vefnum (`logo-ljost.svg`), dökk útgáfa (`logo.svg`) er sama skrá með litnum #002C55.
- Síður sem texti og staðreyndir koma af: forsíða, Bókhald og laun, Bókhald, Launaþjónusta, Ráðgjöf, Um okkur, Hafðu samband.
  - „fastan tengilið sem þekkir þitt fyrirtæki“ (Bókhald og laun)
  - „launaútreikninga, skýrslur og skil á opinberum gjöldum“, „um hver mánaðarmót“ (Launaþjónusta)
  - „rétt og tímanleg skattskil“, ársuppgjör unnið „náið með þínum endurskoðanda“ (Bókhald)
  - „Við ráðleggjum þér við stofnun fyrirtækis, skipulag rekstrar og skattamál“ (Ráðgjöf)
  - „Á Íslandi starfa meira en 100 sérfræðingar sem styðja við rekstur þúsunda viðskiptavina á hverjum degi“ (Um okkur)
- Sími 419 7100 er númerið sem birt er á íslenska vefnum (haus, fótur og Hafðu samband). ecit.is vísar á ecit.com/is.
- Aðeins staðreyndir um íslensku starfsemina eru notaðar. Tölur samstæðunnar (3.500 starfsmenn, 13 lönd) og umsögn Geveko Markings eru ekki notaðar.
- Teikning í D: Higgsfield (gpt_image_2_6), byggð á „Flat UI/Startup Style Illustration“ (#12631) og „Split Scene Before and After“ (#12892)
  úr `YouMind-OpenLab/ai-image-prompts-skill`, í litum ECIT. Ein mynd búin til.

## Opið (þarf svar frá Kristni eða Þorkatli)
1. **Staðfesta upphæð inneignar.** 30.000 kr. var nefnt sem „kannski“ í símtalinu. Gildir hún upp í alla þjónustu, og er gildistími eða skilyrði?
2. Staðfesta orðalagið „frír ráðgjafarfundur“ (einn fundur um bókhald og hvað hentar best í byrjun).
3. Hvert á QR að vísa og hvaða sími á að standa? Nú er það almenna formið á ecit.com/is/hafdu-samband/ og skiptiborðið 419 7100. Beint númer Kristins (419 7112) eða sérstök síða væri rekjanlegra.
4. Inneignin þarf að vera rekjanleg í kerfi hjá þeim (t.d. kóði SVIF þegar haft er samband).
5. Myndir í prentupplausn, allar eru teknar af vefnum og eru undir prentupplausn í þeirri stærð sem þær birtast:
   - A: `bg-forsida.jpg` 1920 px breið, þekur alla síðuna (þyrfti 3000 px). Mjúk áferð, svo það sést lítið.
   - B: `mynd-teymi-bla.jpg` 1920 px breið, sýnd í fullri breidd (þyrfti 3000 px).
   - C: `mynd-samtal.jpg` 1000×610 px, skorin í 372×376 reit (þyrfti um 1850 px á breidd).
   - D: `ill-fyrir-eftir.png` 1344 px breið, sýnd 880 px breið (þyrfti 2640 px). Hægt að stækka í Higgsfield ef D er valin.
   Lógóið er SVG og í lagi.
6. Leyfi til að nota ljósmyndirnar í prentaðri auglýsingu. Starfsfólk sést á myndunum í B og C (ljósmyndari skráður í skránum: Eyþór Árnason).
7. Þjónustulýsingin er sniðin að nýjum fyrirtækjum (bókhald, laun, VSK, ársuppgjör, ráðgjöf við stofnun). Staðfesta að ECIT taki við litlum, nýstofnuðum félögum á þessum forsendum.

## Endurgera
Úr `src/`: `node render.cjs <skrá>.html 3 út.png út.pdf` (þarf playwright og netið fyrir Manrope).

## Umferð 2 – gjafabréf (ný hönnun frá grunni)
Eigandinn vildi fulla endurhönnun: tilboðið í aðalhlutverki með gjafabréfsbrag, engar teikningar, mynd má vera en skiptir minna máli.
Umferð 1 er óbreytt í `src/` og `utgafur/`. Nýju útgáfurnar eru í `src-2/` og `utgafur-2/`, yfirlit í `ecit-yfirlit-2.jpg`.

| Útgáfa | Skrá | Fyrirsögn | Hugmynd og mynd |
|---|---|---|---|
| 2A – gjafabréf | `utgafur-2/ecit-2a-gjafabref` | „Til nýja fyrirtækisins þíns“ | Öll síðan er gjafabréf: ljós miði með rifgötun á vatnsfletinum af forsíðunni. Engin ljósmynd |
| 2B – kort | `utgafur-2/ecit-2b-kort` | „Nýtt fyrirtæki? Þú átt gjafabréf hjá okkur.“ | Blátt gjafakort sem liggur skáhallt á dökkbláum fleti. Engin ljósmynd |
| 2C – afrifa | `utgafur-2/ecit-2c-afrifa` | „Fyrstu 30.000 krónurnar eru á okkur.“ | Blátónuð ljósmynd af síðunni „Ráðgjöf“ á ecit.com/is og stór klippimiði neðst |
| 2D – bréf | `utgafur-2/ecit-2d-bref` | „Til hamingju með nýja fyrirtækið.“ | Stutt bréf frá ECIT á Íslandi, ljósmynd af „Um okkur“ og dökkblátt gjafakort |

- Tilboðið er eins og áður: „30.000 kr. inneign + frír ráðgjafarfundur“, „Gildir fyrir ný fyrirtæki“, QR á ecit.com/is/hafdu-samband/, 419 7100, ecit.is, „Nefndu SVIF“.
  **Upphæðin er enn óstaðfest.** Enginn gildistími eða skilmálar eru settir á gjafabréfið því ekkert slíkt liggur fyrir.
- Orðið „gjafabréf“ er nýtt í umferð 2 og þarf samþykki ECIT eins og upphæðin (sjá „Opið“, liðir 1, 2 og 4).
- Myndir undir prentupplausn: `bg-forsida.jpg` (2A og kortið í 2D, mjúk áferð), `mynd-fundur-bla.jpg` í 2C (1920 px, sýnd um 1140 px breið, þyrfti um 3400 px)
  og `mynd-samtal.jpg` í 2D (1000×610, skorin í 290×368 reit, þyrfti um 1800 px á breidd). Starfsfólk sést í 2C og 2D, sjá „Opið“, lið 6.
- Endurgera: úr `src-2/`: `node render.cjs <skrá>.html 3 út.png út.pdf`.

## Umferð 3 – sama uppbygging og Hringiðan A
Eigandinn vildi enn aðra hönnun, í anda Hringiðu-auglýsingarinnar (útgáfa A): hvítur grunnur, miðjuð fyrirsögn, hakaröð,
þrjú spjöld (tvö þjónustuspjöld og tilboðsspjald með QR) og fótur með síma. Engar teikningar. Tilboðið var fyrst „inneign“ en er nú „15.000 kr. gjafabréf frá ECIT“ að ósk Helga (18.12).
Umferðir 1 og 2 eru óbreyttar. Nýju útgáfurnar eru í `src-3/` og `utgafur-3/`, yfirlit í `ecit-yfirlit-3.jpg`.
Orðalag og myndir Hringiðunnar eru ekki notuð, aðeins uppbyggingin; lógó, litir, Manrope og ljósmyndir eru frá ECIT.

| Útgáfa | Skrá | Fyrirsögn | Uppsetning og myndir |
|---|---|---|---|
| 3A – spjöld | `utgafur-3/ecit-3a-spjold` | „Byrjaðu rétt í bókhaldinu. Við sjáum um það fyrir þig.“ | Næst Hringiðan A: blátt og dökkblátt þjónustuspjald með ljósmynd efst (af „Um okkur“), hvítt tilboðsspjald |
| 3B – breið mynd | `utgafur-3/ecit-3b-breid-mynd` | „Bókari, launafulltrúi og ráðgjafi. Allt hjá ECIT.“ | Eitt breitt dökkblátt spjald með blátónaðri ljósmynd af síðunni „Ráðgjöf“, tilboðsspjald til hægri |
| 3C – ljós spjöld | `utgafur-3/ecit-3c-ljos` | „Minni pappírsvinna. Meiri tími í reksturinn.“ | Ljós þjónustuspjöld með ljósmyndum (af „Bókhald og laun“ og „Um okkur“), dökkblátt tilboðsspjald í miðjunni |

- Tilboðið: „15.000 kr. gjafabréf fyrir ný fyrirtæki“, innleyst með því að nefna SVIF. QR á ecit.com/is/hafdu-samband/, 419 7100, ecit.is, „Nefndu SVIF“.
  **15.000 kr. er tala eiganda bæklingsins og ECIT á eftir að staðfesta hana.** Frír ráðgjafarfundur og 30.000 kr. eru ekki lengur í auglýsingunni.
- Ljósmyndirnar eru allar í prentupplausn í þeirri stærð sem þær birtast í þessari umferð (litlir myndreitir). Starfsfólk sést á þeim, sjá „Opið“, lið 6.
- Endurgera: úr `src-3/`: `node render.cjs <skrá>.html 3 út.png út.pdf`.

### Breyting 18.12 (valin útgáfa)
Helgi valdi 3C. Fyrirsögnin „Minni pappírsvinna. Meiri tími í reksturinn.“ var tekin út og í staðinn kom „Láttu okkur sjá um bókhaldið. Þú sérð um reksturinn.“
Tilboðið á 3C er nú „30.000 kr. inneign hjá ECIT“ (tala Helga, óstaðfest af ECIT). 3A og 3B segja enn „15.000 kr. gjafabréf frá ECIT“.
