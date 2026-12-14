# -*- coding: utf-8 -*-
"""Handrit (talaður texti) myndbandsins „Hvað er afleiða?“.

Uppbygging: dæmastigi. Hvert dæmi byggir á því síðasta, og inn á milli
fær áhorfandinn spurningu (bútar sem enda á „_spurn“) og tíma til að
hugsa áður en svarið kemur.

Tölur og tákn eru skrifuð sem orð svo að röddin beri þau rétt fram
(„há“ fyrir h og „té“ fyrir t).
"""

BUTAR = [
    ("krokur",
     "Hraðamælirinn í bílnum sýnir sextíu kílómetra á klukkustund. En bíddu nú "
     "við. Þú hefur ekki keyrt í heila klukkustund, kannski bara í nokkrar "
     "sekúndur. Hvernig getur mælirinn þá vitað hraðann? Svarið felst í einu "
     "öflugasta verkfæri stærðfræðinnar, afleiðunni."),

    ("leid",
     "Í þessu myndbandi byggjum við afleiðuna upp saman, alveg frá grunni. Við "
     "tökum eitt dæmi í einu, og hvert dæmi hjálpar okkur að skilja það næsta. "
     "Inn á milli færðu spurningar. Reyndu þá að svara sjálf eða sjálfur, áður "
     "en svarið birtist. Ef þú þarft meiri tíma, stöðvaðu bara myndbandið."),

    # --- Dæmi 1–2: hraði og meðalhraði ---------------------------------
    ("hradi1",
     "Byrjum á því sem við þekkjum öll: hraða. Bíll keyrir hundrað og tuttugu "
     "kílómetra á tveimur klukkustundum. Til að finna hraðann deilum við "
     "vegalengdinni með tímanum. Hundrað og tuttugu deilt með tveimur eru "
     "sextíu. Hraðinn er sextíu kílómetrar á klukkustund."),

    ("hradi2_spurn",
     "Nú er komið að þér. Hjólreiðamaður hjólar þrjátíu kílómetra á þremur "
     "klukkustundum. Hver er hraðinn hans?"),

    ("hradi2_svar",
     "Við deilum þrjátíu með þremur og fáum tíu. Hann hjólar því tíu kílómetra "
     "á klukkustund. En taktu eftir einu: þetta er meðalhraði. Kannski fór hann "
     "hratt niður brekkur og hægt upp þær. Meðalhraðinn segir bara hvernig "
     "ferðin gekk að jafnaði."),

    # --- Dæmi 3–4: graf og hallatala -----------------------------------
    ("graf",
     "Næst teiknum við ferðalag á graf. Lárétti ásinn sýnir tímann í sekúndum. "
     "Lóðrétti ásinn sýnir hversu marga metra við erum komin. Hér er hlaupari. "
     "Eftir eina sekúndu er hann kominn tvo metra, eftir tvær sekúndur fjóra "
     "metra og eftir þrjár sekúndur sex metra. Punktarnir liggja á beinni línu."),

    ("halli",
     "Hversu hratt hleypur hann? Á hverri sekúndu fer línan tvo metra upp. "
     "Þessi tala kallast hallatala línunnar. Hún er reiknuð svona: hversu mikið "
     "línan fer upp, deilt með því hversu mikið hún fer til hliðar. Tveir deilt "
     "með einum eru tveir. Hallatalan er einmitt hraðinn: tveir metrar á sekúndu."),

    ("halli2_spurn",
     "Annar hlaupari er kominn níu metra eftir þrjár sekúndur. Hver er "
     "hallatalan á línunni hans? Og hvor hleypur hraðar?"),

    ("halli2_svar",
     "Níu deilt með þremur eru þrír. Hann hleypur þrjá metra á sekúndu og er "
     "því fljótari. Sérðu að línan hans er líka brattari? Því brattari sem "
     "línan er, því meiri er hraðinn."),

    # --- Dæmi 5–6: bíll sem eykur hraðann --------------------------------
    ("ferill",
     "En bílar fara ekki alltaf jafn hratt. Hugsum okkur bíl sem tekur af stað "
     "á grænu ljósi og eykur hraðann jafnt og þétt. Vegalengdin er té í öðru "
     "veldi, það er tíminn margfaldaður með sjálfum sér. Eftir eina sekúndu er "
     "bíllinn kominn einn metra, eftir tvær sekúndur fjóra metra og eftir þrjár "
     "sekúndur níu metra. Nú liggja punktarnir ekki á beinni línu, heldur á "
     "sveigðum ferli."),

    ("medal_spurn",
     "Notum það sem við lærðum af hjólreiðamanninum. Hver er meðalhraði "
     "bílsins á fyrstu sekúndunni? Og hver er hann frá sekúndu eitt til "
     "sekúndu tvö?"),

    ("medal_svar",
     "Á fyrstu sekúndunni fer bíllinn einn metra, svo meðalhraðinn er einn "
     "metri á sekúndu. Frá sekúndu eitt til tvö fer hann úr einum metra í "
     "fjóra. Það eru þrír metrar á einni sekúndu. Og frá sekúndu tvö til þrjú "
     "fer hann úr fjórum metrum í níu, það eru fimm metrar. Hraðinn eykst sem "
     "sagt með hverri sekúndu. Þess vegna verður ferillinn sífellt brattari."),

    # --- Stóra spurningin -------------------------------------------------
    ("vandi",
     "Þá kemur stóra spurningin. Hver er hraðinn nákvæmlega þegar tvær "
     "sekúndur eru liðnar? Ekki meðalhraði yfir heila sekúndu, heldur hraðinn á "
     "þessu eina augnabliki. Hann köllum við augnablikshraða. Það er einmitt "
     "talan sem hraðamælirinn sýnir."),

    # --- Dæmi 7–8: sniðill sem verður að snertli -------------------------
    ("snidill",
     "Hér kemur bragðið. Við drögum línu í gegnum punktinn við tvær sekúndur og "
     "annan punkt aðeins seinna. Slík lína kallast sniðill, og hallatala hans er "
     "meðalhraðinn á milli punktanna. Frá tveimur sekúndum upp í þrjár er hann "
     "fimm, eins og við sáum áðan. Færum nú seinni punktinn nær. Upp í tvo komma "
     "fimm er meðalhraðinn fjórir komma fimm. Upp í tvo komma einn er hann "
     "fjórir komma einn. Og upp í tvo komma núll einn er hann fjórir komma núll "
     "einn."),

    ("naer_spurn",
     "Hvað heldurðu að komi út ef við förum alla leið upp í tvo komma núll núll "
     "einn?"),

    ("naer_svar",
     "Svarið er fjórir komma núll núll einn. Talan kemst sífellt nær fjórum. "
     "Þegar punktarnir renna loks saman snertir línan ferilinn aðeins í einum "
     "punkti. Hún kallast þá snertill. Hallatala snertilsins er "
     "augnablikshraðinn, fjórir metrar á sekúndu. Og þessi tala er afleiðan."),

    # --- Dæmi 9–10: sama aðferð, nýr punktur, og regla -------------------
    ("t3_spurn",
     "Nú skaltu beita sömu aðferð sjálf eða sjálfur. Hver er hraðinn þegar "
     "þrjár sekúndur eru liðnar? Hér eru meðalhraðarnir. Frá þremur upp í fjóra "
     "er hann sjö. Upp í þrjá komma einn er hann sex komma einn. Og upp í þrjá "
     "komma núll einn er hann sex komma núll einn. Hvert stefnir talan?"),

    ("t3_svar",
     "Hún stefnir á sex. Þegar þrjár sekúndur eru liðnar fer bíllinn sex metra "
     "á sekúndu. Og ef við gerum það sama við eina sekúndu, fáum við tvo."),

    ("mynstur_spurn",
     "Skoðaðu nú töfluna. Eftir eina sekúndu er hraðinn tveir. Eftir tvær er "
     "hann fjórir. Eftir þrjár er hann sex. Sérðu regluna?"),

    ("mynstur_svar",
     "Hraðinn er alltaf tvöfaldur tíminn, það er tvö té. Við segjum því að "
     "afleiðan af té í öðru veldi sé tvö té."),

    # --- Sönnun -----------------------------------------------------------
    ("sonnun",
     "En getum við verið viss um að reglan gildi alltaf? Við höfum bara prófað "
     "þrjár tölur. Köllum tímann té og litla bilið há. Þá þurfum við "
     "vegalengdina eftir té plús há sekúndur, sem er té plús há í öðru veldi. "
     "Hugsum okkur ferning þar sem hver hlið er té plús há. Hann skiptist í "
     "fjóra hluta: stóran ferning, té í öðru veldi, tvo mjóa rétthyrninga, té "
     "sinnum há hvorn, og pínulítinn ferning, há í öðru veldi."),

    ("sonnun2",
     "Gamla vegalengdin var bara stóri ferningurinn. Breytingin er því nýju "
     "hlutarnir þrír: tvö té há, plús há í öðru veldi. Til að fá meðalhraðann "
     "deilum við með há, og fáum tvö té plús há. Þegar há verður agnarsmátt "
     "hverfur það, og eftir stendur tvö té. Reglan gildir því alltaf. Prófum: "
     "ef té er tveir fáum við fjóra, alveg eins og áðan."),

    # --- Dæmi 11–12: nota regluna ----------------------------------------
    ("nota_spurn",
     "Nú getum við notað regluna. Hver er hraði bílsins eftir fimm sekúndur? Og "
     "hvenær nær hann átta metrum á sekúndu?"),

    ("nota_svar",
     "Eftir fimm sekúndur er hraðinn tvisvar sinnum fimm, eða tíu metrar á "
     "sekúndu. Og ef tvö té eru átta, þá er té fjórir. Bíllinn nær átta metrum "
     "á sekúndu eftir fjórar sekúndur. Sérðu? Ein lítil regla svarar "
     "spurningum sem annars hefðu kallað á heila töflu af útreikningum."),

    ("bolti",
     "Eitt dæmi enn, úr raunveruleikanum. Þegar þú missir bolta fellur hann um "
     "það bil fimm sinnum té í öðru veldi metra. Það er fimm sinnum meira en "
     "hjá bílnum okkar, svo hraðinn er líka fimm sinnum meiri: fimm sinnum tvö "
     "té, eða tíu té. Eftir tvær sekúndur er hraði boltans því tuttugu metrar á "
     "sekúndu. Það eru um það bil sjötíu og tveir kílómetrar á klukkustund, eins "
     "og bíll á þjóðvegi."),

    ("samantekt",
     "Tökum saman það sem við byggðum upp. Meðalhraði er vegalengd deilt með "
     "tíma. Á grafi er hann hallatala línu. Ef við færum punktana nær og nær "
     "fáum við augnablikshraðann, hallatölu snertilsins. Það er afleiðan. Hún "
     "segir okkur hversu hratt eitthvað breytist á einu augnabliki, og þess "
     "vegna er hún notuð alls staðar: í eðlisfræði, hagfræði, læknisfræði og "
     "gervigreind. Næst þegar þú lítur á hraðamælinn veistu hvað hann er í "
     "raun að reikna."),
]
