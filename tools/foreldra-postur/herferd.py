#!/usr/bin/env python3
"""
Póstherferð SVIF til fyrirtækja sem gætu keypt pláss í bæklingnum fyrir verðandi foreldra.

Skriftan geymir textana (póstur 1, 2 og 3) og býr til sendingalistann úr gagnagrunninum
(`companies` með lead_source = "foreldrabok"). Hún sendir ekkert sjálf: sá sem keyrir
herferðina (sjá README.md) sendir í gegnum Gmail og skráir í `communications`.

Engin netföng eru geymd í þessari möppu. Listinn er skrifaður í --out (sjálfgefið ./out, sem er í .gitignore).

  python3 tools/foreldra-postur/herferd.py listi            # býr til out/sendingalisti.json og .csv
  python3 tools/foreldra-postur/herferd.py syna "Móðurást"  # sýnir póst 1, 2 og 3 fyrir eitt fyrirtæki
"""
from __future__ import annotations

import argparse
import csv
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from collections import Counter, OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent

VEFUR = "https://svif.is/foreldrar"
MYNDBAND = "https://svif.is/foreldrar/myndband"

# ---------------------------------------------------------------------------------------------
# Textarnir
# ---------------------------------------------------------------------------------------------

EFNI_1 = "Nýtt markaðskerfi fyrir {nafn} til að ná til verðandi foreldra"

# Nafnið stendur í þolfalli í efnislínunni („fyrir Lyfju“). Hér eru þau nöfn sem beygjast; önnur standa óbreytt.
THOLFALL = {
    "Húnar": "Húna", "Káti Fíllinn": "Káta Fílinn", "Græni Unginn": "Græna Ungann", "Helgadóttir": "Helgadóttur",
    "Unga ástin mín": "Ungu ástina mína", "Krílamolar": "Krílamola", "Fæðingin ykkar": "Fæðinguna ykkar",
    "9 mánuðir": "9 mánuði", "Apótekarinn": "Apótekarann", "Arion banki": "Arion banka",
    "Barnabílstólar": "Barnabílstóla", "Barnaloppan": "Barnaloppuna", "Björkin": "Björkina",
    "BR Tannlæknar": "BR Tannlækna", "Brosið tannlæknastofa": "Brosið tannlæknastofu",
    "Bráðaskólinn": "Bráðaskólann", "Bókabeitan": "Bókabeituna", "Clinica tannlæknastofa": "Clinica tannlæknastofu",
    "Dharma Heilsa": "Dharma Heilsu", "Dótabúðin": "Dótabúðina", "Efling sjúkraþjálfun": "Eflingu sjúkraþjálfun",
    "Faðmur": "Faðm", "Fífa": "Fífu", "Gáski sjúkraþjálfun": "Gáska sjúkraþjálfun", "Hans og Gréta": "Hans og Grétu",
    "Harpa Hrund Ljósmyndari": "Hörpu Hrund Ljósmyndara", "Heilsuklasinn": "Heilsuklasann",
    "Helga Dögg Ljósmyndir": "Helgu Dögg Ljósmyndir", "Hlýja Tannlæknastofa": "Hlýju Tannlæknastofu",
    "Hraundís": "Hraundísi", "Jurtadís": "Jurtadísi", "Krumma": "Krummu", "Krónan": "Krónuna", "Krýna": "Krýnu",
    "Kírópraktorstöðin": "Kírópraktorstöðina", "Landsbankinn": "Landsbankann", "Lyfja": "Lyfju",
    "Lífsbrunnur": "Lífsbrunn", "Lífstykkjabúðin": "Lífstykkjabúðina", "METIS Sálfræðistofa": "METIS Sálfræðistofu",
    "Mía": "Míu", "Mín líðan": "Mína líðan", "Nanna": "Nönnu", "Nestlé Barnamatur": "Nestlé Barnamat",
    "Regnboginn verslun": "Regnbogann verslun", "Rutenberg ljósmyndastofa": "Rutenberg ljósmyndastofu",
    "Rósin barnavöruverslun": "Rósina barnavöruverslun", "Salka": "Sölku", "Salma": "Sölmu",
    "Samskiptastöðin": "Samskiptastöðina", "Stígandi sjúkraþjálfun": "Stíganda sjúkraþjálfun",
    "Sundskóli Hörpu": "Sundskóla Hörpu", "Sundskóli Sóleyjar": "Sundskóla Sóleyjar",
    "Superstudio ljósmyndastofa": "Superstudio ljósmyndastofu", "Sálfræðingarnir": "Sálfræðingana",
    "Sálfræðistofan": "Sálfræðistofuna", "Sálstofan": "Sálstofuna", "Tannir tannlæknastofa": "Tannir tannlæknastofu",
    "Tannklínikin": "Tannklínikina", "Tannlæknastofan Turninn": "Tannlæknastofuna Turninn", "Textíll": "Textíl",
    "Trappa": "Tröppu", "Ugla útgáfa": "Uglu útgáfu", "Urtasmiðjan": "Urtasmiðjuna",
    "Vörður tryggingar": "Vörð tryggingar", "Yrja": "Yrju",
    "Listaakademían": "Listaakademíuna", "Pláneta": "Plánetu", "Ullarkistan": "Ullarkistuna",
    "Rakel Ósk Sigurðardóttir ljósmyndari": "Rakel Ósk Sigurðardóttur ljósmyndara",
    "Elín Björg ljósmyndari": "Elínu Björgu ljósmyndara", "Hulda Margrét ljósmyndari": "Huldu Margréti ljósmyndara",
    "Unnur Anna ljósmyndari": "Unni Önnu ljósmyndara", "Ljósa": "Ljósu", "Lucina": "Lucinu",
    "Kjólaleiga": "Kjólaleigu", "María Katrín ljósmyndastúdíó": "Maríu Katrínu ljósmyndastúdíó",
    "Tannlæknastofan Valhöll": "Tannlæknastofuna Valhöll",
    "Domus barnalæknar": "Domus barnalækna", "Lóa": "Lóu", "Skyndihjálparskólinn": "Skyndihjálparskólann",
    "Styrkur sjúkraþjálfun": "Styrk sjúkraþjálfun", "Sundskóli Marínar": "Sundskóla Marínar",
}


def efni(v: dict) -> str:
    return EFNI_1.format(nafn=THOLFALL.get(v["nafn"], v["nafn"]))

# Það eina sem breytist eftir því hvort fyrirtækið selur vörur, þjónustu eða hvort tveggja.
AFBRIGDI = {
    "vorur": {"thorf": "þau þurfa á vörunum ykkar að halda", "midla": "vörunum ykkar"},
    "thjonusta": {"thorf": "þau þurfa á þjónustunni ykkar að halda", "midla": "þjónustunni ykkar"},
    "blandad": {"thorf": "þau þurfa á ykkur að halda", "midla": "því sem þið bjóðið"},
}

UNDIRSKRIFT = ["Bestu kveðjur,", "Helgi Már Þorvaldsson", "SVIF", "853 5147", "helgithorvalds@gmail.com"]

# Það sem fyrirtækið býður, í þolfalli: „Það eru auðvitað mörg fyrirtæki sem bjóða upp á …“.
# Lykillinn er flokkanúmerið. Fyrirtæki í einum eða tveimur flokkum fær setningu flokksins,
# fyrirtæki í fleiri flokkum fær setningu úr BJODA_NAFN, BJODA_REGLUR eða BJODA_GEIRI (sjá bjoda()).
BJODA_FLOKKUR = {
    "G1-01": "meðgöngufatnað", "G1-02": "meðgöngupúða og stuðningsvörur", "G1-03": "meðgöngunudd",
    "G1-04": "meðgöngujóga og meðgönguleikfimi", "G1-08": "sónarskoðanir",
    "G2-01": "brjóstagjafaráðgjöf", "G2-06": "ungbarnablöndur og þurrmjólk", "G2-12": "matarstóla og barnastóla",
    "G2-14": "snarl og millimál fyrir smábörn", "G2-16": "vítamín og bætiefni fyrir börn",
    "G3-08": "uppsetningu og leigu á bílstólum", "G3-10": "göngubakpoka og hjólakerrur fyrir börn",
    "G3-11": "þríhjól, jafnvægishjól og hjálma", "G3-12": "notaðar barnavörur", "G3-14": "barnavörur",
    "G4-01": "svefnráðgjöf fyrir ungbörn", "G4-03": "barnadýnur, sængur og rúmföt", "G4-04": "svefnpoka og reifar",
    "G4-06": "myrkvunargardínur og rúllugardínur", "G4-08": "veggskraut og skreytingar í barnaherbergi",
    "G4-10": "gólfefni, teppi og gólfmottur", "G4-11": "rúm og dýnur",
    "G5-03": "umhverfisvæn barnaföt", "G5-04": "barnaföt", "G5-05": "útifatnað fyrir börn",
    "G5-09": "brjóstagjafafatnað", "G5-11": "nafnmiða og merkingar á föt", "G5-13": "íslenska barnahönnun",
    "G5-14": "garn og prjónavörur",
    "G6-01": "bleyjur", "G6-05": "húðvörur fyrir börn", "G6-06": "náttúrulegar húðvörur fyrir börn",
    "G6-08": "mild þvottaefni og hreinlætisvörur",
    "G7-02": "læknisþjónustu á kvöldin og um helgar", "G7-03": "fjarlækningar", "G7-04": "heilsugæsluþjónustu",
    "G7-05": "lyf og apóteksvörur", "G7-09": "tannlækningar fyrir börn", "G7-10": "sjónmælingar og augnskoðun",
    "G7-11": "heyrnarmælingar og heyrnarþjónustu", "G7-13": "iðjuþjálfun og sjúkraþjálfun fyrir börn",
    "G7-14": "sálfræðiþjónustu fyrir börn", "G7-15": "meðferð hjá kírópraktor eða osteópata",
    "G8-01": "grindarbotnsþjálfun og endurhæfingu eftir fæðingu", "G8-02": "þjónustu kvensjúkdómalækna",
    "G8-04": "líkamsrækt með barnagæslu", "G8-05": "jóga og slökun", "G8-06": "sálfræðiþjónustu",
    "G8-08": "uppeldisráðgjöf og foreldranámskeið", "G8-09": "sjúkraþjálfun og meðferð við bak- og axlarverkjum",
    "G8-10": "nudd og dekur", "G8-11": "hársnyrtingu", "G8-12": "snyrtimeðferðir og húðvörur",
    "G8-13": "vítamín og bætiefni", "G8-14": "næringarráðgjöf",
    "G9-01": "barnahlið, læsingar og hornavarnir", "G9-02": "barnapíutæki og myndavélar",
    "G9-03": "reykskynjara og slökkvitæki", "G9-04": "öryggiskerfi og eftirlitsmyndavélar",
    "G9-05": "mygluskoðun og rakamælingar", "G9-06": "hitastýrð blöndunartæki", "G9-07": "endurskinsvörur",
    "G10-01": "þvottavélar og þurrkara", "G10-02": "rakatæki og lofthreinsitæki", "G10-03": "ryksugur",
    "G10-04": "snjalltæki fyrir heimilið", "G10-05": "heimilisþrif", "G10-06": "efnalaug og þvottaþjónustu",
    "G10-07": "heimilishjálp", "G10-08": "garðleikföng og trampólín", "G10-09": "vörur og þjónustu fyrir gæludýr",
    "G11-04": "barnareikninga og barnasparnað", "G11-05": "sjóði og fjárfestingar",
    "G11-06": "lífeyris- og fjármálaráðgjöf", "G11-07": "aðstoð við heimilisbókhald og fjármál",
    "G11-08": "aðstoð við skattframtal", "G11-09": "raðgreiðslur og greiðsludreifingu",
    "G11-10": "fríðindi og afsláttarkjör",
    "G12-02": "lögfræðiþjónustu fyrir fjölskyldur", "G12-04": "sáttamiðlun",
    "G12-05": "ráðgjöf um fæðingarorlof og réttindi", "G12-06": "íslenskunám, túlkun og þýðingar",
    "G13-01": "fasteignasölu", "G13-02": "húsnæðislán", "G13-03": "leiguíbúðir", "G13-04": "flutningaþjónustu",
    "G13-05": "geymsluhúsnæði", "G13-06": "málningarvinnu og iðnaðarþjónustu", "G13-07": "sérsmíði og innréttingar",
    "G14-01": "dagvistun", "G14-02": "leikskólapláss fyrir yngstu börnin", "G14-03": "leikskólapláss",
    "G14-04": "barnapössun", "G14-05": "au pair-þjónustu og barnfóstrur", "G14-06": "barnagæslu",
    "G15-01": "ungbarnasund", "G15-02": "ungbarnanudd og ungbarnajóga", "G15-03": "tónlistarnámskeið fyrir ungbörn",
    "G15-04": "krílaleikfimi og hreyfinámskeið", "G15-08": "leikföng", "G15-09": "leikföng", "G15-10": "barnabækur",
    "G15-12": "innileiksvæði fyrir börn", "G15-13": "veitingar í barnvænu umhverfi",
    "G15-14": "afþreyingu fyrir fjölskyldur", "G15-N2": "barnasýningar",
    "G16-01": "fjölskyldubíla", "G16-02": "notaða bíla", "G16-03": "bílaleigu og bílafjármögnun",
    "G16-04": "rafbíla og hleðslustöðvar", "G16-05": "bílaþrif", "G16-06": "fjölskylduferðir", "G16-07": "flugferðir",
    "G16-08": "ferðatryggingar", "G16-09": "gistingu fyrir fjölskyldur", "G16-10": "passamyndir",
    "G16-N1": "dekk og dekkjaþjónustu",
    "G17-01": "nýburamyndatökur", "G17-04": "myndabækur og ljósmyndaprentun", "G17-05": "veggmyndir og strigaprentun",
    "G17-06": "handaför, fótspor og minjagripi", "G17-07": "skartgripi", "G17-09": "minningabækur",
    "G17-10": "fæðingarkort og tilkynningar", "G17-11": "gjafakörfur og gjafir fyrir nýbura",
    "G17-12": "gjafabréf og upplifanir", "G17-13": "blóm og blómaskreytingar",
    "G18-01": "skírnarkjóla og hátíðarföt", "G18-02": "skírnargjafir", "G18-03": "nafngjafar- og skírnarathafnir",
    "G18-04": "veisluþjónustu og veitingar", "G18-05": "kökur og bakkelsi", "G18-06": "veislusali",
    "G18-07": "leigu á veisluvörum og borðbúnaði", "G18-08": "blöðrur, partývörur og skreytingar",
    "G18-09": "skemmtun og leiktæki fyrir barnaafmæli",
    "G19-01": "matarkassa", "G19-02": "heimsendingu á matvöru", "G19-03": "heimsendingu á veitingum",
    "G19-04": "tilbúna rétti", "G19-05": "matvöru", "G19-06": "heilsuvörur og lífrænar vörur",
    "G19-07": "kaffi og veitingar", "G19-08": "mjólkurvörur", "G19-N1": "fisk og kjöt",
    "G20-01": "internet og ljósleiðara", "G20-03": "rafmagn",
}
BJODA_GEIRI = {
    "G1": "vörur og þjónustu fyrir meðgönguna", "G2": "vörur fyrir brjóstagjöf og matartíma barna",
    "G3": "barnavagna, bílstóla og annan barnabúnað", "G4": "vörur fyrir svefn og barnaherbergi",
    "G5": "barnaföt", "G6": "bleyjur og húðvörur fyrir börn", "G7": "heilbrigðisþjónustu fyrir börn",
    "G8": "heilsu- og vellíðunarþjónustu fyrir foreldra", "G9": "öryggisvörur fyrir heimilið",
    "G10": "heimilistæki og vörur fyrir heimilið", "G11": "fjármála- og tryggingaþjónustu",
    "G12": "lögfræðiþjónustu", "G13": "þjónustu tengda húsnæði og flutningum", "G14": "barnagæslu og dagvistun",
    "G15": "leikföng og afþreyingu fyrir börn", "G16": "bíla og ferðaþjónustu",
    "G17": "myndatökur, minjagripi og gjafir", "G18": "vörur og þjónustu fyrir skírn og veislur",
    "G19": "mat og matvöru", "G20": "fjarskiptaþjónustu", "G21": "þjónustu fyrir foreldra",
}


# Fyrirtæki í mörgum flokkum sama geira: fyrsta reglan þar sem flokkurinn er meðal flokka fyrirtækisins gildir.
BJODA_REGLUR = [
    ("G17-01", "nýbura- og fjölskyldumyndatökur"), ("G17-04", "ljósmyndaprentun og myndabækur"),
    ("G17-07", "skartgripi"), ("G12-02", "lögfræðiþjónustu fyrir fjölskyldur"), ("G14-03", "leikskólapláss"),
    ("G8-01", "sjúkraþjálfun og grindarbotnsþjálfun"), ("G8-06", "sálfræðiþjónustu og ráðgjöf"),
    ("G8-10", "nudd og dekur"), ("G8-04", "líkamsrækt með barnagæslu"), ("G9-04", "öryggiskerfi og brunavarnir"),
    ("G10-05", "heimilisþrif"), ("G10-01", "heimilistæki"), ("G10-03", "heimilistæki"),
    ("G13-01", "fasteignasölu"), ("G16-01", "fjölskyldubíla"), ("G16-06", "fjölskylduferðir og gistingu"),
    ("G18-05", "kökur og bakkelsi"), ("G18-07", "leigu á veislubúnaði og leiktækjum"),
    ("G18-08", "partývörur og skreytingar"), ("G18-04", "veisluþjónustu"),
    ("G19-N1", "ferskan fisk og tilbúna rétti"), ("G19-02", "matarkassa og heimsendingu á mat"),
    ("G19-06", "lífræna matvöru"), ("G20-01", "internet og farsímaþjónustu"),
]
# Fyrirtæki sem ná yfir marga geira, eða sem reglurnar lýsa ekki rétt: skrifað í höndunum.
BJODA_NAFN = {
    "Móðurást": "vörur fyrir brjóstagjöf og ungbörn", "Bíum Bíum": "barnaföt og barnavörur",
    "Petit": "barnaföt og barnavörur", "Lyfja": "lyf og apóteksvörur", "Apótekarinn": "lyf og apóteksvörur",
    "Lyfjaval": "lyf og apóteksvörur", "Lyfjaver": "lyf og apóteksvörur", "Akureyrarapótek": "lyf og apóteksvörur",
    "Garðs Apótek": "lyf og apóteksvörur", "Reykjavíkur Apótek": "lyf og apóteksvörur",
    "Barnið okkar": "barnavagna, bílstóla og aðrar barnavörur", "Fífa": "barnavagna, bílstóla og aðrar barnavörur",
    "Nine Kids": "barnavagna, bílstóla og aðrar barnavörur", "Hagkaup": "barnaföt, leikföng og matvöru",
    "Dótabúðin": "leikföng og barnavörur", "Mini Play": "leikföng og barnavörur",
    "Regnboginn verslun": "leikföng og barnavörur", "Epal": "húsgögn og hönnunarvörur",
    "Húsgagnaheimilið": "barnahúsgögn og barnavörur", "IKEA Ísland": "húsgögn og vörur fyrir barnaherbergið",
    "ILVA": "húsgögn og vörur fyrir barnaherbergið", "JYSK": "húsgögn, dýnur og rúmföt", "Mía": "barnavörur",
    "I Am Happy": "barnavörur", "Bebis": "barnavörur", "Kara Kids": "barnavörur", "Lindsay": "barnavörur",
    "Minimo": "barnavörur og vörur fyrir barnaherbergið", "DIMM": "vörur fyrir heimilið og barnaherbergið",
    "Fæðingarheimilið": "þjónustu fyrir meðgöngu og fæðingu", "9 mánuðir": "þjónustu fyrir meðgöngu og fæðingu",
    "Aha": "netverslun og heimsendingu", "Coolshop Ísland": "barnavörur og heimilistæki",
    "Arion banki": "barnasparnað og tryggingar fyrir fjölskyldur",
    "Landsbankinn": "barnasparnað og tryggingar fyrir fjölskyldur",
    "Sjóvá": "barna- og fjölskyldutryggingar", "TM": "barna- og fjölskyldutryggingar",
    "Vörður tryggingar": "barna- og fjölskyldutryggingar",
    "Krónan": "matvöru og barnavörur", "Costco Iceland": "matvöru og heimilisvörur", "Krambúðin": "matvöru",
    "Nettó": "matvöru", "Fjarðarkaup": "matvöru", "Kjörbúðin": "matvöru",
    "Tvö Líf": "meðgöngu- og brjóstagjafafatnað", "Curvy & Stout": "meðgöngufatnað",
    "Undrabörn": "brjóstagjafafatnað og fatnað fyrir mömmur", "Taubleyjur.is": "taubleyjur",
    "Mamma veit best": "heilsuvörur og bætiefni", "Systrasamlagið": "heilsuvörur og lífrænar vörur",
    "Heilsuval": "heilsuvörur", "Vistvæna Búðin": "umhverfisvænar vörur", "Villimey": "náttúrulegar húðvörur",
    "Urtasmiðjan": "náttúrulegar húðvörur", "BYKO": "byggingavörur og vörur fyrir heimilið",
    "Heimilistæki": "heimilistæki", "H&M Ísland": "barnaföt", "66°Norður": "útifatnað fyrir börn",
    "Útilíf": "útifatnað fyrir börn", "Cintamani": "útifatnað", "Icewear": "útifatnað",
    "Varma": "ullarföt fyrir börn", "Handprjónasamband Íslands": "prjónavörur og ullarföt",
    "Lín Design": "rúmföt og barnaföt", "Superstudio ljósmyndastofa": "myndatökur",
    "Barna & fjölskylduljósmyndir": "myndatökur", "Litmynd Ljósmyndastofa": "myndatökur",
    "Örninn": "reiðhjól og hjólabúnað fyrir börn", "Hjólasprettur": "reiðhjól og hjólabúnað",
    "Markið": "hjól og hjólakerrur fyrir börn", "Barnaheimilið Ós": "leikskólapláss",
    "Bráðaskólinn": "skyndihjálparnámskeið", "Forlagið": "barnabækur", "Föndra": "föndur- og handavinnuvörur",
    "Hönd í hönd doula": "doula-þjónustu og fæðingarfræðslu", "Jógasetrið": "meðgöngujóga og mömmujóga",
    "Yogaljós": "meðgöngujóga og mömmujóga", "Faðmur": "meðgöngujóga og ungbarnajóga",
    "Krumma": "leikföng og leiktæki", "Penninn Eymundsson": "bækur og gjafavörur", "World Class": "mömmutíma og líkamsrækt", "Samskiptastöðin": "uppeldisráðgjöf og foreldranámskeið",
    "Polarn O. Pyret": "barnaföt", "Rósin barnavöruverslun": "barnavörur",
    "CrossFit Reykjavík": "líkamsrækt", "Hress heilsurækt": "líkamsrækt með barnagæslu",
    "Sporthúsið": "líkamsrækt með barnagæslu", "Ævintýraland Kringlunnar": "barnagæslu og leiksvæði",
    "Síminn": "fjarskiptaþjónustu", "AURUM": "skartgripi", "Skartgripaverslunin Jens": "skartgripi",
    "Barnaloppan": "notaðar barnavörur", "Lindex Ísland": "barnaföt", "Flügger Ísland": "málningu", "Málning": "málningu", "Hekla": "bíla",
    "Almenni lífeyrissjóðurinn": "lífeyrissparnað og húsnæðislán",
    "Frjálsi lífeyrissjóðurinn": "lífeyrissparnað og húsnæðislán",
    "Lífeyrissjóður verzlunarmanna": "lífeyrissparnað og húsnæðislán",
    "Stapi lífeyrissjóður": "lífeyrissparnað og húsnæðislán", "Birta lífeyrissjóður": "lífeyrissparnað og húsnæðislán",
    "Festa lífeyrissjóður": "lífeyrissparnað og húsnæðislán", "Gildi lífeyrissjóður": "lífeyrissparnað og húsnæðislán",
    "Lífeyrissjóður starfsmanna ríkisins": "lífeyrissparnað og húsnæðislán",
    "Brú lífeyrissjóður starfsmanna sveitarfélaga": "lífeyrissparnað", "Aurbjörg": "fjármálaþjónustu",
    "Leikhópurinn Lotta": "barnasýningar", "Smárabíó": "afþreyingu fyrir fjölskyldur",
    "Daladýrð": "afþreyingu fyrir fjölskyldur", "Skemmtigarðurinn Gufunesi": "afþreyingu og barnaafmæli",
    "Brauð & Co": "brauð og bakkelsi", "Sandholt": "kökur og bakkelsi", "Kjötkompaní": "kjöt og veisluþjónustu",
    "Múlakaffi veisluþjónusta": "veisluþjónustu", "Veislulist": "veisluþjónustu",
    "Arna ís- og kaffibar": "kaffi og veitingar", "Kaffi Dalur": "kaffi og veitingar",
    "Bautinn": "veitingar og veislur", "Greifinn": "veitingar og veislur", "Harpa": "viðburði og veislusali",
    "Hof": "viðburði og veislusali", "Félagsstofnun stúdenta": "húsnæði og leikskólapláss",
    "Kara Connect": "fjarheilbrigðisþjónustu", "Lífland": "vörur fyrir heimilið og gæludýrin",
    "Mín líðan": "sálfræðiþjónustu", "Sálfræðingarnir": "sálfræðiþjónustu", "Svefnráðgjöf.is": "svefnráðgjöf",
    "Partyland": "partývörur og skreytingar", "Polka": "gjafir og hátíðarföt fyrir börn",
    "Stoð": "stuðningsvörur og hjálpartæki", "Forest Lagoon": "slökun og upplifanir",
    "Hvammsvík Hot Springs": "slökun og upplifanir", "Garðheimar": "blóm og gjafavörur",
    "Efnalaugin Björg": "efnalaug og þvottaþjónustu", "Orka náttúrunnar": "rafmagn og hleðslulausnir",
    "Orkusalan": "rafmagn og hleðslulausnir", "Icepharma": "barnamat", "Innnes": "barnamat",
    "Yrja": "pela, snuð og matarbúnað fyrir börn", "Barnabílstólar": "barnabílstóla",
    "DAO Nuddstofa": "nudd og slökun", "Fyrsta árið": "minningabækur og minjagripi", "Wolt": "heimsendingu á mat",
    "Montessori.is": "leikföng og spil", "Spilavinir": "leikföng og spil",
    "Ljósa": "sónarskoðanir og fæðingarfræðslu", "Noah Nappies": "taubleyjur",
    "Nálastungur & nudd": "ungbarnanudd", "Playroom": "leikföng og þroskaleikföng",
    "María Katrín ljósmyndastúdíó": "nýbura- og meðgöngumyndatökur", "OJK-ÍSAM": "barnamat",
    "Ofurkaup / barnasvefn.is": "svefnvörur fyrir ungbörn", "Kjólaleiga": "leigu á meðgöngukjólum",
}
# Ef ekkert af ofangreindu á við: almenn setning eftir því hvað fyrirtækið selur.
BJODA_ALMENNT = {
    "vorur": "vörur fyrir börn og verðandi foreldra",
    "thjonusta": "þjónustu fyrir verðandi foreldra",
    "blandad": "vörur og þjónustu fyrir verðandi foreldra",
}


def postur_1(v: dict) -> list:
    """Fyrsti pósturinn. Skilar lista af efnisgreinum; ("hnappur", texti, slóð) er hnappur."""
    return [
        "Hæhæ,",
        f"Helgi Már heiti ég og stend á bak við SVIF. Við erum að kynna nýtt markaðskerfi sem hefur notið mikilla "
        f"vinsælda víða í Evrópu en hefur ekki verið í boði á Íslandi fyrr en nú, og við teljum að {v['nafn']} "
        "myndi þar af leiðandi passa mjög vel inn í það.",
        "Hugmyndin er einföld. Bein markaðssetning til verðandi foreldra. Verðandi foreldrar þurfa á ótal vörum og "
        "þjónustu að halda á stuttum tíma og fæstir af þessum foreldrum vita hvar bestu kjörin bjóðast. Þess vegna höfum við hannað prentaða afsláttarbók sem inniheldur allar þær "
        "vörur og þjónustu sem verðandi foreldrar þurfa að huga að, allt frá sex mánuðum fyrir fæðingu að eins "
        "árs afmæli barnsins. Við höfum lagt mikla vinnu í að rannsaka þarfir verðandi foreldra og viljum að "
        "bókin sýni þeim öll skrefin og alla þá þjónustu sem þau geta þurft á að halda, og hjálpi þeim að fá "
        "bestu mögulegu kjörin. Markmið okkar er að ná til allra verðandi foreldra á landinu.",
        f"Ávinningurinn fyrir ykkur er augljós. Það eru auðvitað mörg fyrirtæki sem bjóða upp á {v['bjoda']} og "
        "keppa um sömu foreldrana. Með kerfinu okkar fá verðandi foreldrar afsláttarbókina í hendurnar eins "
        "snemma og hægt er, og þannig sjáum við til þess að fyrirtækið ykkar sé það fyrsta sem þeim dettur í hug "
        f"þegar {AFBRIGDI[v['afbrigdi']]['thorf']}.",
        "Við sjáum um allt: hönnun, prentun og dreifingu, án aukakostnaðar. Þið fáið líka aðgang að kerfinu okkar "
        "og mánaðarlegan fund þar sem við förum yfir hvað gengur vel og hverju má breyta.",
        "Við höfum þegar sent sambærilega bók til nýrra húseigenda með mjög lofandi árangri og teljum þetta "
        "rökrétt næsta skref.",
        "Kynningarmyndbandið okkar útskýrir einnig þetta allt:",
        ("hnappur", "Horfa á kynningarmyndbandið", MYNDBAND),
        ("hlekkur", "Nánar á vefnum: ", "svif.is/foreldrar", VEFUR),
        "Það væri frábært að fá stutt svar, hvort sem það er já eða nei. Ef þið hafið áhuga bókum við símtal og "
        f"ræðum hvernig best væri að miðla {AFBRIGDI[v['afbrigdi']]['midla']} til verðandi foreldra.",
        ("undirskrift", UNDIRSKRIFT),
    ]


def postur_2(v: dict) -> list:
    """Eftirfylgni daginn eftir, send sem svar í sama þræði til þeirra sem hafa ekki svarað."""
    return [
        "Hæhæ aftur,",
        "Mig langaði bara að fylgja eftir póstinum sem ég sendi í gær um prentuðu afsláttarbókina fyrir verðandi "
        "foreldra, ef hann skyldi hafa farið fram hjá ykkur.",
        f"Í stuttu máli: afsláttarbókin fer heim til verðandi foreldra um allt land, með afsláttum fyrir meðgönguna "
        f"og fyrsta árið. Við teljum að {v['nafn']} eigi heima í henni, mest þrjú fyrirtæki komast að í hverjum "
        "flokki og við sjáum um hönnun, prentun og dreifingu.",
        ("hlekkur", "Myndbandið útskýrir þetta á tveimur og hálfri mínútu: ", "svif.is/foreldrar/myndband", MYNDBAND),
        "Er þetta eitthvað sem þið hefðuð áhuga á að heyra meira um? Stutt já eða nei dugar alveg.",
        ("undirskrift", UNDIRSKRIFT),
    ]


def postur_3(v: dict) -> list:
    """Síðasti pósturinn, sendur sem svar í sama þræði ef enn hefur ekkert svar borist."""
    return [
        "Hæhæ,",
        "Þetta er síðasti pósturinn frá mér um afsláttarbókina fyrir verðandi foreldra.",
        f"Við erum að raða fyrirtækjum í flokkana þessa dagana og mig langaði að heyra í ykkur áður en plássin "
        f"fyllast, því mest þrjú fyrirtæki komast að í hverjum flokki og við teljum að {v['nafn']} eigi heima þar.",
        "Ef þið viljið heyra meira get ég farið yfir þetta með ykkur í stuttu símtali, þegar ykkur hentar. Ef þetta "
        "er ekki fyrir ykkur er það auðvitað ekkert mál. Þá dugar stutt „nei takk“ og við höfum ekki frekar "
        "samband vegna þessa.",
        ("hlekkur", "Myndbandið: ", "svif.is/foreldrar/myndband", MYNDBAND),
        ("hlekkur", "Vefurinn: ", "svif.is/foreldrar", VEFUR),
        ("undirskrift", UNDIRSKRIFT),
    ]


POSTAR = {1: postur_1, 2: postur_2, 3: postur_3}

# ---------------------------------------------------------------------------------------------
# Úttak: HTML (eins og fyrri fjöldapóstar SVIF) og hreinn texti
# ---------------------------------------------------------------------------------------------

P = 'style="margin:0 0 16px"'
A = 'style="color:#1f55ff"'
HNAPPUR = (
    'style="display:inline-block;background-color:#1c2a70;color:#ffffff;font-weight:bold;'
    'text-decoration:none;padding:12px 24px;border-radius:999px"'
)


def sem_html(blokkir: list) -> str:
    ut = []
    for b in blokkir:
        if isinstance(b, str):
            ut.append(f"<p {P}>{html.escape(b)}</p>")
        elif b[0] == "ul":
            li = "".join(f'<li style="margin:0 0 6px">{html.escape(x)}</li>' for x in b[1])
            ut.append(f'<ul style="margin:0 0 16px;padding-left:22px">{li}</ul>')
        elif b[0] == "hnappur":
            ut.append(f'<p {P}><a href="{b[2]}" {HNAPPUR}>{html.escape(b[1])}</a></p>')
        elif b[0] == "hlekkur":
            ut.append(f'<p {P}>{html.escape(b[1])}<a href="{b[3]}" {A}>{html.escape(b[2])}</a></p>')
        elif b[0] == "undirskrift":
            linur = [html.escape(x) for x in b[1][:-1]]
            linur.append(f'<a href="mailto:{b[1][-1]}" {A}>{b[1][-1]}</a>')
            ut.append(f"<p {P}>{'<br>'.join(linur)}</p>")
    return (
        '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a">'
        + "".join(ut)
        + "</div>"
    )


def sem_texti(blokkir: list) -> str:
    ut = []
    for b in blokkir:
        if isinstance(b, str):
            ut.append(b)
        elif b[0] == "ul":
            ut.append("\n".join(f"- {x}" for x in b[1]))
        elif b[0] == "hnappur":
            ut.append(f"{b[1]}: {b[2]}")
        elif b[0] == "hlekkur":
            ut.append(f"{b[1]}{b[3]}")
        elif b[0] == "undirskrift":
            ut.append("\n".join(b[1]))
    return "\n\n".join(ut)


# ---------------------------------------------------------------------------------------------
# Sendingalistinn
# ---------------------------------------------------------------------------------------------

# Tegund fyrirtækis (línan „Tegund: …“ í pitch) → afbrigði textans
TEGUND = {
    "Verslun": "vorur",
    "Netverslun": "vorur",
    "Framleiðandi/vörumerki": "vorur",
    "Heildsali/umboð": "vorur",
    "Keðja": "vorur",
    "Þjónusta": "thjonusta",
    "Vettvangur/app": "blandad",
}
# Keðjur sem selja þjónustu eða mat, ekki vörur af hillu
KEDJUR = {
    "World Class": "thjonusta", "Löður": "thjonusta", "Centerhotels": "thjonusta", "Íslandshótel": "thjonusta",
    "Keahotels": "thjonusta", "Dekkjahöllin": "thjonusta", "N1 hjólbarðar": "thjonusta", "Sólning": "thjonusta",
    "Sambíóin": "thjonusta", "CrossFit Katla": "thjonusta", "Serrano": "blandad", "Subway Ísland": "blandad",
    "Te & Kaffi": "blandad", "Almar bakari": "blandad", "Bakarameistarinn": "blandad", "Brauð & Co": "blandad",
}
# Opinberar stofnanir og félagasamtök fá ekki sölupóst (geirinn G21 er „efnisfélagar, ekki auglýsendur“).
SLEPPA_TEGUND = {"Samtök/opinbert"}

# Nöfn sem hreinsunin nær ekki rétt
NAFN = {
    "Krónan Snjallverslun": "Krónan",
    "PRENT - Litlaprent - Miðaprent": "Litlaprent",
    "Sjóvá-Almennar tryggingar hf.": "Sjóvá",
    "Abaco Heilsulind / Derma Klíník": "Abaco Heilsulind",
    "Bíumbíum": "Bíum Bíum",
    "Von brjósti": "Von í brjósti",
    "aha.is": "Aha",
    "Aha.is": "Aha",
}

# Netföng sem eru ekki pósthólf fyrirtækisins: sýnidæmi úr vefsniðmátum, „nospam“ og atvikaskráning
SLEPPA_NETFANG = re.compile(
    r"@(mysite|yourstore|company|example|domain|email|yourdomain|sentry|wixpress)\.|^(nospam|noreply|no-reply|atvik|bokhald)@"
    # ekki pósthólf fyrirtækisins sjálfs: verslunarmiðstöð, bókunarkerfi, vefsmiður og útibú úti á landi
    r"|^(smaralind@smaralind\.is|hello@noona\.app|skapari@skapari\.is|akranes@sjova\.is)$", re.I
)

# Fyrirtæki sem eru þegar í húseigendabæklingnum (Nýi kaflinn). Þau eru ekki skráð með léni í gagnagrunninum.
I_HUSEIGENDABAEKLINGI = {
    "sticker.is", "straumlind.is", "parki.is", "vis.is", "webpro.is", "kora.is", "hklagnir.is", "hringidan.is",
    "lasar.is", "litamalun.is", "gluggavinir.is", "isorka.is", "ormsson.is", "murbudin.is",
}
ALMENN_LEN = {"gmail.com", "simnet.is", "internet.is", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "live.com"}

# ---------------------------------------------------------------------------------------------
# Hverjir fá póstinn: aðeins fyrirtæki sem eru beint fyrir verðandi foreldra og ungbörn.
#
# KJARNI: flokkar þar sem varan eða þjónustan er til vegna meðgöngu, fæðingar eða barns á fyrsta ári.
# Fyrirtæki fær póstinn ef það er í að minnsta kosti einum kjarnaflokki, og rökin fyrir plássinu eru
# þeir flokkar (dálkurinn „Rök“ í listanum).
# TENGT: almenn fyrirtæki með raunverulega þörf á fyrsta árinu (t.d. skírnartertur, þrif, myndaprentun).
# Þau eru ekki á listanum nema beðið sé um það með --tengt.
# Allt annað (veitingastaðir, afþreying, lögmenn, bílar, fasteignir, fjarskipti …) fær ekki póst.
# ---------------------------------------------------------------------------------------------
def _f(geiri: str, *nr: str) -> set[str]:
    return {f"{geiri}-{n}" for n in nr}


KJARNI = (
    _f("G1", "01", "02", "03", "04", "05", "06", "07", "08", "09", "N1")
    | _f("G2", *[f"{i:02d}" for i in range(1, 17)])
    | _f("G3", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "12", "13", "14")
    | _f("G4", "01", "02", "03", "04", "05", "07", "08", "N1")
    | _f("G5", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "12", "13")
    | _f("G6", "01", "02", "03", "04", "05", "06", "07", "09")
    | _f("G7", "01", "05", "06", "07", "09", "12", "13", "14", "15", "16", "17")
    | _f("G8", "01", "03", "08", "14", "15")
    | _f("G9", "01", "02")
    | _f("G10", "07")
    | _f("G11", "01", "02", "04", "N1")
    | _f("G14", "01", "04", "05")
    | _f("G15", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10")
    | _f("G17", "01", "02", "06", "09", "10", "11")
    | _f("G18", "01", "02")
)
TENGT = (
    _f("G3", "11") | _f("G4", "06") | _f("G5", "11", "14") | _f("G6", "08") | _f("G7", "10", "11")
    | _f("G8", "02", "05", "06", "07", "10") | _f("G10", "01", "05") | _f("G11", "03", "05", "07")
    | _f("G14", "02", "03", "06") | _f("G15", "11", "12") | _f("G17", "03", "04", "07", "12")
    | _f("G18", "04", "05", "08") | _f("G19", "02", "05", "08")
)

# Fyrirtæki sem eru í kjarnaflokki en eru almenn fyrirtæki, ekki sérstaklega fyrir verðandi foreldra
# eða ungbörn. Þau fá ekki póstinn nema Helgi biðji um það. Ástæðan stendur við hvern hóp.
ALMENN = {
    "byggingavörur, bílar, málning og heimilistæki: barnavaran er aukaatriði":
        ["BYKO", "Hekla", "Flügger Ísland", "Heimilistæki", "Coolshop Ísland"],
    "almennar húsgagna- og hönnunarverslanir": ["JYSK", "ILVA", "DIMM", "Epal", "Hrím Hönnunarhús", "Líf & List"],
    "almennar matvöruverslanir og markaðstorg án sérstakrar barnadeildar":
        ["Costco Iceland", "Fjarðarkaup", "Kjörbúðin", "Krambúðin", "Aha", "Bland.is", "Visteyri", "RV"],
    "nytjamarkaðir, ekki barnavöruverslanir": ["Góði hirðirinn", "Hertex", "Fjarðabásar"],
    "almennar prentsmiðjur": ["Garðbúinn", "Litlaprent", "Pedromyndir", "Pixel prentþjónusta", "Stafræna Prentsmiðjan",
                              "Svansprent", "Pixlar Ljósmynda og Prentþjónusta"],
    "almennar skartgripaverslanir": ["AURUM", "Skartgripaverslunin Jens", "GÞ Skartgripir og úr", "Meba"],
    "almennar útivistar-, hjóla- og handavinnuverslanir":
        ["Cintamani", "Útilíf", "Hjólasprettur", "Markið", "Örninn", "Everest", "Handprjónasamband Íslands", "Föndra"],
    "almennar heilsuvöruverslanir og stoðtæki": ["Stoð", "Heilsuval", "Systrasamlagið", "Heilsubankinn"],
    "afþreying fyrir eldri börn, ekki ungbörn":
        ["Skopp", "Ballettskóli Eddu Scheving", "Danskompaní", "STEPS Dancecenter", "Kubbabúðin", "Spilavinir",
         "CrossFit Reykjavík"],
    "leikskóli og sparisjóður án sérstaks tilboðs til verðandi foreldra": ["Barnaheimilið Ós", "Smári Sparisjóður"],
    "almennar bóka- og gjafavöruverslanir": ["Penninn Eymundsson", "Dúka"],
    "úr seinni leit: bílavörur, útivist, lyfjafyrirtæki og almenn netverslun":
        ["Bílasmiðurinn", "GG Sport", "TRI verslun", "Alvogen", "Heimkaup", "Takk Hreinlæti", "AB varahlutir",
         "Bílanaust", "Kaupx"],
}
ALMENN_NOFN = {nafn for hopur in ALMENN.values() for nafn in hopur}

TENGING = {"Sterk": 0, "Miðlungs": 1, "Veik": 2}
EFTIRSPURN = {"Allir": 0, "Margir": 1, "Sumir": 2}


def hreinsa_nafn(nafn: str) -> str:
    if nafn in NAFN:
        return NAFN[nafn]
    n = re.sub(r"\s*\([^)]*\)", "", nafn)          # (svigar)
    n = re.split(r"\s+[-–]\s+", n)[0]              # „ - deild“
    n = re.sub(r",?\s+(ehf|hf|slf|sf|ohf)\.?$", "", n, flags=re.I)
    return NAFN.get(n.strip(), n.strip())


def saekja_radir() -> list[dict]:
    env = {}
    for linu in (ROOT / ".env").read_text().splitlines():
        if "=" in linu:
            k, v = linu.split("=", 1)
            env[k.strip()] = v.strip().strip('"')
    url, lykill = env["VITE_SUPABASE_URL"], env["VITE_SUPABASE_PUBLISHABLE_KEY"]
    dalkar = "id,name,email,website_url,industry,category,pitch,rejected,email_sent_at,last_call_outcome"
    radir, byrjun = [], 0
    while True:
        q = urllib.parse.urlencode(
            {"select": dalkar, "lead_source": "eq.foreldrabok", "order": "category.asc,name.asc,id.asc",
             "limit": 1000, "offset": byrjun}
        )
        req = urllib.request.Request(
            f"{url}/rest/v1/companies?{q}", headers={"apikey": lykill, "Authorization": f"Bearer {lykill}"}
        )
        with urllib.request.urlopen(req, timeout=60) as r:
            hluti = json.load(r)
        radir += hluti
        if len(hluti) < 1000:
            return radir
        byrjun += 1000


def len_ur(slod: str | None) -> str:
    if not slod:
        return ""
    return urllib.parse.urlparse(slod if "//" in slod else "//" + slod).netloc.lower().removeprefix("www.")


def einfalda(nafn: str) -> str:
    n = re.sub(r"\(.*?\)|\b(ehf|hf|tryggingar)\b\.?", "", nafn.lower())
    return re.sub(r"[^a-z0-9áðéíóúýþæö]", "", n)


def saekja_svif_fyrirtaeki() -> tuple[set[str], set[str]]:
    """Lén og nöfn fyrirtækja sem eru þegar í SVIF-bæklingi eða í viðræðum um pláss í einum þeirra.

    Þau fá ekki þennan póst: Helgi er þegar í sambandi við þau. Þetta eru fyrirtækin á „Svif fyrirtæki“
    (stage svif_fyrirtæki), þau sem eru merkt skráð í SVIF og húseigendabæklingurinn hér að ofan.
    """
    env = {}
    for linu in (ROOT / ".env").read_text().splitlines():
        if "=" in linu:
            k, v = linu.split("=", 1)
            env[k.strip()] = v.strip().strip('"')
    url, lykill = env["VITE_SUPABASE_URL"], env["VITE_SUPABASE_PUBLISHABLE_KEY"]
    q = urllib.parse.urlencode(
        {"select": "name,email,website_url", "lead_source": "not.eq.foreldrabok", "limit": 2000,
         "or": "(stage.in.(svif,svif_fyrirtæki),registered_in_svif.eq.true,svif_valid.eq.true,monthly_payment_active.eq.true)"}
    )
    req = urllib.request.Request(
        f"{url}/rest/v1/companies?{q}", headers={"apikey": lykill, "Authorization": f"Bearer {lykill}"}
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        radir = json.load(r)
    len_, nofn = set(I_HUSEIGENDABAEKLINGI), set()
    for r in radir:
        for d in (len_ur(r["website_url"]), (r["email"] or "@").split("@")[1].lower()):
            if d and d not in ALMENN_LEN:
                len_.add(d)
        nofn.add(einfalda(r["name"]))
    return len_, nofn


def pitch_linur(pitch: str | None) -> dict:
    d = {}
    for linu in (pitch or "").split("\n")[1:]:
        if ": " in linu:
            k, v = linu.split(": ", 1)
            d[k] = v
    return d


def bjoda(nafn: str, numer: list[str], afbrigdi: str) -> str:
    """„tannlækningar fyrir börn“: það sem kemur á eftir „sem bjóða upp á“ í pósti 1, í þolfalli.

    Röðin: handskrifað fyrir fyrirtækið → flokkurinn ef hann er einn → regla eða geiri ef allir flokkarnir
    eru í sama geira → almenn setning. Röng lýsing er verri en almenn, svo ekkert er giskað á milli geira.
    """
    if nafn in BJODA_NAFN:
        return BJODA_NAFN[nafn]
    if len(numer) == 1 and numer[0] in BJODA_FLOKKUR:
        return BJODA_FLOKKUR[numer[0]]
    geirar = {n.split("-")[0] for n in numer}
    if len(geirar) == 1:
        for flokkur, texti in BJODA_REGLUR:
            if flokkur in numer:
                return texti
        return BJODA_GEIRI.get(geirar.pop(), BJODA_ALMENNT[afbrigdi])
    return BJODA_ALMENNT[afbrigdi]


def byggja_lista(
    radir: list[dict], svif: tuple[set[str], set[str]] = (set(), set()), tengt: bool = False
) -> tuple[list[dict], dict]:
    svif_len, svif_nofn = svif
    flokkar = {
        c["id"]: c
        for c in json.loads((ROOT / "research/foreldrabaeklingur/foreldrabaeklingur-gogn.json").read_text())["categories"]
    }
    fyrirtaeki: "OrderedDict[str, dict]" = OrderedDict()
    for r in radir:
        i = pitch_linur(r["pitch"])
        lykill = i.get("Lykill") or "n:" + r["name"]
        f = fyrirtaeki.setdefault(
            lykill,
            {"lykill": lykill, "nofn": Counter(), "netfong": Counter(), "tegundir": Counter(), "flokkar": [],
             "ids": [], "vefur": r["website_url"], "hafnad": False, "sent": None, "utkoma": None, "bydur": ""},
        )
        f["nofn"][r["name"]] += 1
        if (r["email"] or "").strip():
            f["netfong"][r["email"].strip().lower()] += 1
        f["tegundir"][i.get("Tegund") or ""] += 1
        f["flokkar"].append(r["category"] or "")
        f["ids"].append(r["id"])
        f["bydur"] = f["bydur"] or (i.get("Býður") or "").strip()
        f["hafnad"] = f["hafnad"] or bool(r["rejected"]) or r["last_call_outcome"] == "rejected"
        f["sent"] = f["sent"] or r["email_sent_at"]
        f["utkoma"] = f["utkoma"] or r["last_call_outcome"]

    listi, sleppt = [], Counter()
    netfong_notud: dict[str, str] = {}
    nofn_notud: set[str] = set()
    for f in fyrirtaeki.values():
        tegund = f["tegundir"].most_common(1)[0][0]
        nafn = hreinsa_nafn(f["nofn"].most_common(1)[0][0])
        if not f["netfong"]:
            sleppt["ekkert netfang"] += 1
            continue
        if tegund in SLEPPA_TEGUND:
            sleppt["samtök / opinber stofnun"] += 1
            continue
        if f["hafnad"]:
            sleppt["hefur hafnað"] += 1
            continue
        allir = list(OrderedDict.fromkeys(k for k in f["flokkar"] if k))
        i_kjarna = [k for k in allir if k.split(" · ")[0] in KJARNI]
        i_tengdu = [k for k in allir if k.split(" · ")[0] in TENGT]
        if not i_kjarna and not (tengt and i_tengdu):
            sleppt["tengt en ekki beint fyrir verðandi foreldra" if i_tengdu else "passar ekki nógu vel í bókina"] += 1
            continue
        if nafn in ALMENN_NOFN:
            sleppt["almennt fyrirtæki, ekki sérstaklega fyrir verðandi foreldra"] += 1
            continue
        if nafn in nofn_notud:
            sleppt["sama fyrirtæki og annað á listanum"] += 1
            continue
        nothaef = [n for n, _ in f["netfong"].most_common() if not SLEPPA_NETFANG.search(n)]
        netfang = nothaef[0] if nothaef else f["netfong"].most_common(1)[0][0]
        if ({len_ur(f["vefur"]), netfang.split("@")[1]} - ALMENN_LEN) & svif_len or einfalda(nafn) in svif_nofn:
            sleppt["þegar í SVIF-bæklingi eða í viðræðum um pláss"] += 1
            continue
        if SLEPPA_NETFANG.search(netfang):
            sleppt["netfangið er ekki pósthólf fyrirtækisins"] += 1
            continue
        if netfang in netfong_notud:
            sleppt["sama netfang og annað fyrirtæki á listanum"] += 1
            continue
        netfong_notud[netfang] = nafn
        nofn_notud.add(nafn)

        # tveir bestu flokkarnir: sterkasta tengingin við barneignir fyrst, svo mesta eftirspurnin
        def rod(kat: str):
            c = flokkar.get(kat.split(" · ")[0], {})
            return (TENGING.get(c.get("tenging"), 3), EFTIRSPURN.get(c.get("eftirspurn"), 3))

        # lýsingin í póstinum og rökin byggja aðeins á þeim flokkum sem réttlæta plássið
        einstakir = i_kjarna or i_tengdu
        radad = sorted(einstakir, key=rod)
        afbrigdi = KEDJUR.get(nafn) or TEGUND.get(tegund, "blandad")
        if len({TEGUND.get(t) for t in f["tegundir"] if t in TEGUND}) > 1 and nafn not in KEDJUR:
            afbrigdi = "blandad"
        listi.append(
            {
                "lykill": f["lykill"],
                "nafn": nafn,
                "netfang": netfang,
                "afbrigdi": afbrigdi,
                "tegund": tegund,
                # það sem fyrirtækið býður, í þolfalli: flokkurinn ef þeir eru einn eða tveir, annars geirinn
                # fyrirtæki úr seinni leit koma með sína eigin lýsingu (línan „Býður: …“ í pitch)
                "bjoda": BJODA_NAFN.get(nafn) or f["bydur"] or bjoda(nafn, [k.split(" · ")[0] for k in einstakir], afbrigdi),
                "fjoldi_flokka": len(einstakir),
                "hopur": "kjarni" if i_kjarna else "tengt",
                # rökin fyrir plássinu: flokkarnir sem fyrirtækið á heima í, og vandi foreldranna sem þeir leysa
                "rok": "; ".join(
                    f"{k.split(' · ', 1)[1]}"
                    + (f" ({flokkar[k.split(' · ')[0]]['eftirspurn'].lower()} foreldrar)" if k.split(" · ")[0] in flokkar else "")
                    for k in radad[:4]
                ) + (f" og {len(radad) - 4} flokkar í viðbót" if len(radad) > 4 else ""),
                "tenging": min((rod(k)[0] for k in einstakir), default=3),
                "vefur": f["vefur"],
                "company_ids": f["ids"],
                "postur_1_sendur": f["sent"],
            }
        )
    # sterkasta tengingin við barneignir fer fyrst út
    listi.sort(key=lambda x: (x["tenging"], x["nafn"].lower()))
    return listi, dict(sleppt)


def skipun_listi(args):
    radir = saekja_radir()
    listi, sleppt = byggja_lista(radir, saekja_svif_fyrirtaeki(), tengt=args.tengt)
    ut = Path(args.out)
    ut.mkdir(parents=True, exist_ok=True)
    for v in listi:
        v["efni"] = efni(v)
    (ut / "sendingalisti.json").write_text(json.dumps(listi, ensure_ascii=False, indent=1))
    with open(ut / "sendingalisti.csv", "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["Nafn í pósti", "Netfang", "Rök: flokkar sem fyrirtækið á heima í", "„…sem bjóða upp á“", "Afbrigði", "Tegund", "Hópur", "Efnislína", "Vefur"])
        for v in listi:
            w.writerow([v["nafn"], v["netfang"], v["rok"], v["bjoda"], v["afbrigdi"], v["tegund"], v["hopur"],
                        v["efni"], v["vefur"] or ""])
    print(f"{len(radir)} raðir, {len(listi)} fyrirtæki á sendingalista → {ut}/sendingalisti.json og .csv")
    print("Afbrigði:", dict(Counter(v["afbrigdi"] for v in listi)))
    print("Tenging:", dict(Counter(["Sterk", "Miðlungs", "Veik", "?"][v["tenging"]] for v in listi)))
    print("Sleppt:", sleppt)


def skipun_syna(args):
    listi, _ = byggja_lista(saekja_radir(), saekja_svif_fyrirtaeki(), tengt=True)
    v = next((x for x in listi if x["nafn"].lower() == args.nafn.lower()), None)
    if not v:
        sys.exit(f"Fann ekki „{args.nafn}“ á sendingalistanum")
    for n in (1, 2, 3):
        print(f"\n===== Póstur {n} · til {v['netfang']} · {'' if n == 1 else 'Re: '}{efni(v)} =====\n")
        blokkir = POSTAR[n](v)
        print(sem_html(blokkir) if args.html else sem_texti(blokkir))


def skipun_eftirfylgni(args):
    """Póstur 2 eða 3: þau sem fengu fyrri póst, hafa ekki svarað, og pósturinn skilaði sér."""
    n = args.postur
    env = {}
    for linu in (ROOT / ".env").read_text().splitlines():
        if "=" in linu:
            k, v = linu.split("=", 1)
            env[k.strip()] = v.strip().strip('"')
    url, lykill = env["VITE_SUPABASE_URL"], env["VITE_SUPABASE_PUBLISHABLE_KEY"]

    def saekja(slod: str) -> list[dict]:
        ut, byrjun = [], 0
        while True:
            req = urllib.request.Request(
                f"{url}/rest/v1/{slod}&limit=1000&offset={byrjun}",
                headers={"apikey": lykill, "Authorization": f"Bearer {lykill}"},
            )
            with urllib.request.urlopen(req, timeout=60) as r:
                hluti = json.load(r)
            ut += hluti
            if len(hluti) < 1000:
                return ut
            byrjun += 1000

    radir = saekja_radir()
    listi, _ = byggja_lista(radir, tengt=True)
    af_id = {i: v for v in listi for i in v["company_ids"]}
    lykill_af_id = {r["id"]: (pitch_linur(r["pitch"]).get("Lykill") or "n:" + r["name"]) for r in radir}
    rod_af_id = {r["id"]: r for r in radir}
    stada: dict[str, dict] = {}
    for c in saekja("communications?select=company_id,subject,body,occurred_at,source_ref&source_ref=like.foreldrar:*&order=occurred_at.asc"):
        k = lykill_af_id.get(c["company_id"])
        if not k:
            continue
        f = stada.setdefault(k, {"id": c["company_id"], "sent": {}, "svar": False, "skil": False})
        hlutar = c["source_ref"].split(":")
        if hlutar[1] in ("1", "2", "3"):
            m = re.search(r"sendur (?:aftur )?á (\S+@\S+)", c["body"] or "")
            f["sent"][int(hlutar[1])] = {"thread": hlutar[2], "msg": hlutar[3], "efni": c["subject"], "at": c["occurred_at"],
                                         "to": m.group(1).rstrip(".,)") if m else None}
        elif hlutar[1] == "svar":
            f["svar"] = True
        elif hlutar[1] == "skil":
            f["skil"] = True
    ut = []
    for k, f in stada.items():
        r = rod_af_id[f["id"]]
        fyrri = f["sent"].get(n - 1)
        # Björkin og önnur sem fengu póstinn aftur á nýtt netfang: seinni sendingin skilaði sér þótt sú fyrri hafi ekki gert það
        if not fyrri or n in f["sent"] or f["svar"] or r["rejected"] or r["last_call_outcome"] in ("interested", "call_again", "rejected"):
            continue
        fyrsti = f["sent"][1]
        if f["skil"] and fyrsti["to"] and (r["email"] or "").lower() == fyrsti["to"].lower():
            continue
        v = af_id.get(f["id"]) or {"nafn": hreinsa_nafn(r["name"]), "afbrigdi": "blandad", "bjoda": "", "company_ids": [f["id"]]}
        ut.append({"i": len(ut) + 1, "to": fyrsti["to"] or r["email"], "efni": "Re: " + fyrsti["efni"], "thread": fyrsti["thread"],
                   "msg": (f["sent"].get(n - 1) or fyrsti)["msg"], "nafn": v["nafn"], "ids": v["company_ids"],
                   "html": sem_html(POSTAR[n](v))})
    mappa = Path(args.out)
    mappa.mkdir(parents=True, exist_ok=True)
    (mappa / f"postur-{n}.json").write_text(json.dumps(ut, ensure_ascii=False, indent=1))
    print(f"Póstur {n}: {len(ut)} viðtakendur → {mappa}/postur-{n}.json ({len(stada)} fyrirtæki hafa fengið póst 1)")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="skipun", required=True)
    a = sub.add_parser("listi", help="búa til sendingalistann")
    a.add_argument("--out", default=str(HERE / "out"))
    a.add_argument("--tengt", action="store_true", help="taka líka með almenn fyrirtæki í tengdum flokkum (TENGT)")
    a.set_defaults(f=skipun_listi)
    b = sub.add_parser("syna", help="sýna póstana fyrir eitt fyrirtæki")
    b.add_argument("nafn")
    b.add_argument("--html", action="store_true")
    b.set_defaults(f=skipun_syna)
    c = sub.add_parser("eftirfylgni", help="búa til lista fyrir póst 2 eða 3 úr því sem er skráð í gagnagrunninum")
    c.add_argument("--postur", type=int, choices=(2, 3), required=True)
    c.add_argument("--out", default=str(HERE / "out"))
    c.set_defaults(f=skipun_eftirfylgni)
    args = p.parse_args()
    args.f(args)
