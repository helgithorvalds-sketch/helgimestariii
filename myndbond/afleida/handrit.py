# -*- coding: utf-8 -*-
"""Handrit (talaður texti) myndbandsins „Hvað er afleiða?“.

Hver bútur er lesinn sér inn af ElevenLabs og samstilltur við eina
senu-einingu í myndband.py. Tölur og tákn eru skrifuð sem orð svo að
röddin beri þau rétt fram (t.d. „há“ fyrir h og „té“ fyrir t).
"""

BUTAR = [
    ("inngangur",
     "Halló og velkomin! Í þessu myndbandi ætlum við að læra um eitt "
     "mikilvægasta hugtak stærðfræðinnar, afleiðuna. Þetta hljómar kannski "
     "flókið, en ekki hafa áhyggjur. Við byrjum alveg frá grunni og tökum eitt "
     "skref í einu. Þú þarft ekki að kunna neitt fyrir fram."),

    ("spurning",
     "Byrjum á einfaldri spurningu. Þú situr í bíl og hraðamælirinn sýnir "
     "sextíu kílómetra á klukkustund. En hvað þýðir það eiginlega? Þú hefur "
     "ekki keyrt í heila klukkustund. Mælirinn segir þér hversu hratt þú ferð "
     "einmitt núna, á þessu augnabliki. Hvernig er hægt að mæla hraða á einu "
     "augnabliki? Afleiðan svarar nákvæmlega þessari spurningu."),

    ("hradi",
     "Fyrst skulum við rifja upp hvað hraði er. Hraði er vegalengd deilt með "
     "tíma. Ef þú keyrir hundrað og tuttugu kílómetra á tveimur klukkustundum, "
     "þá er hraðinn hundrað og tuttugu deilt með tveimur. Það gerir sextíu "
     "kílómetra á klukkustund."),

    ("graf",
     "Nú teiknum við þetta upp á graf. Lárétti ásinn sýnir tímann, og lóðrétti "
     "ásinn sýnir hversu langt bíllinn er kominn. Hver punktur á grafinu segir "
     "okkur: á þessum tíma var bíllinn kominn svona langt."),

    ("beinlina",
     "Ef bíllinn fer alltaf jafn hratt, verður grafið bein lína. Hallinn á "
     "línunni segir okkur hraðann. Hallinn er einfaldlega: hversu mikið línan "
     "fer upp, deilt með því hversu mikið hún fer til hliðar. Brött lína þýðir "
     "mikill hraði. Flöt lína þýðir lítill hraði."),

    ("ferill",
     "En í raunveruleikanum fer bíll ekki alltaf jafn hratt. Hugsum okkur bíl "
     "sem leggur af stað frá umferðarljósi og eykur hraðann jafnt og þétt. Þá "
     "verður grafið ekki bein lína, heldur sveigður ferill. Í okkar dæmi er "
     "vegalengdin té í öðru veldi. Það þýðir tíminn margfaldaður með sjálfum "
     "sér. Eftir eina sekúndu er bíllinn kominn einn metra. Eftir tvær sekúndur "
     "fjóra metra. Og eftir þrjár sekúndur níu metra."),

    ("vandi",
     "Nú kemur vandinn. Ferillinn er alltaf að breyta um halla. Hann er flatur "
     "í byrjun og verður brattari og brattari. Hver er þá hraðinn nákvæmlega "
     "þegar tvær sekúndur eru liðnar? Það er engin ein bein lína sem við getum "
     "mælt."),

    ("snidill",
     "Hér kemur snjallt bragð. Við veljum annan punkt á ferlinum og drögum "
     "beina línu á milli punktanna tveggja. Slík lína kallast sniðill. Hallinn "
     "á henni er meðalhraðinn á milli punktanna. Frá tveimur sekúndum upp í "
     "þrjár sekúndur fór bíllinn úr fjórum metrum upp í níu metra. Það eru "
     "fimm metrar á einni sekúndu. Meðalhraðinn er því fimm metrar á sekúndu."),

    ("naer",
     "En þetta er meðalhraði yfir heila sekúndu, ekki hraðinn á augnablikinu "
     "sjálfu. Hvað gerist ef við færum seinni punktinn nær? Frá tveimur upp í "
     "tvo komma fimm verður meðalhraðinn fjórir komma fimm. Frá tveimur upp í "
     "tvo komma einn verður hann fjórir komma einn. Og frá tveimur upp í tvo "
     "komma núll einn verður hann fjórir komma núll einn. Sérðu mynstrið? "
     "Talan nálgast alltaf fjóra."),

    ("snertill",
     "Þegar punktarnir tveir renna nánast saman, hættir línan að skera "
     "ferilinn og snertir hann bara í einum punkti. Þessi lína kallast "
     "snertill. Hallinn á snertlinum er hraðinn á nákvæmlega þessu augnabliki. "
     "Bíllinn fer því fjóra metra á sekúndu þegar tvær sekúndur eru liðnar. "
     "Þessi tala, hallinn á snertlinum, er einmitt það sem við köllum afleiðu."),

    ("algebra",
     "Getum við sýnt þetta án þess að giska? Já! Köllum litla bilið há. Seinni "
     "punkturinn er þá í tveimur plús há. Þar er vegalengdin tveir plús há, í "
     "öðru veldi. Ef við margföldum það út fáum við fjóra, plús fjórum sinnum "
     "há, plús há í öðru veldi. Við drögum fjóra frá, og deilum með há. Þá "
     "stendur eftir fjórir plús há. Ef há verður agnarsmátt, nánast núll, þá "
     "verður svarið nákvæmlega fjórir."),

    ("almennt",
     "Það besta er að þetta virkar í hvaða punkti sem er. Ef við gerum sama "
     "útreikning fyrir hvaða tíma té sem er, fáum við að hraðinn er tveir "
     "sinnum té. Eftir eina sekúndu er hraðinn tveir. Eftir tvær sekúndur "
     "fjórir. Eftir þrjár sekúndur sex. Við segjum að afleiðan af té í öðru "
     "veldi sé tveir té."),

    ("samantekt",
     "Tökum þetta saman. Eitt: hallinn á beinni línu er hversu mikið hún fer "
     "upp, deilt með því hversu mikið hún fer til hliðar. Tvö: á sveigðum "
     "ferli tökum við tvo punkta og færum þá sífellt nær hvor öðrum. Þrjú: "
     "hallinn sem við nálgumst er afleiðan. Hún segir okkur hversu hratt "
     "eitthvað breytist á einu augnabliki. Afleiður eru notaðar alls staðar, "
     "í eðlisfræði, hagfræði, læknisfræði og jafnvel í gervigreind. "
     "Takk fyrir að horfa!"),
]
