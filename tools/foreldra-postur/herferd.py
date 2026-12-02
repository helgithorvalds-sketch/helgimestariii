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

EFNI_1 = "{nafn}: pláss í bæklingi fyrir verðandi foreldra"

# Það eina sem breytist eftir því hvað fyrirtækið selur: vörur, þjónustu eða hvort tveggja.
AFBRIGDI = {
    "vorur": {
        "vita_ekki": "hvar bestu vörurnar fást eða hvar bestu verðin og afslættirnir eru",
        "keppinautar": "keppinauta sem selja svipaðar vörur",
        "thorf": "Þegar kemur að því að kaupa",
    },
    "thjonusta": {
        "vita_ekki": "hvaða þjónusta er í boði eða hvar bestu kjörin bjóðast",
        "keppinautar": "keppinauta sem bjóða svipaða þjónustu",
        "thorf": "Þegar þau þurfa svo á þjónustunni að halda",
    },
    "blandad": {
        "vita_ekki": "hvar bestu vörurnar og besta þjónustan fást eða hvar bestu kjörin bjóðast",
        "keppinautar": "keppinauta á sama markaði",
        "thorf": "Þegar þörfin vaknar",
    },
}

UNDIRSKRIFT = ["Bestu kveðjur,", "Helgi Már Þorvaldsson", "SVIF", "853 5147", "helgithorvalds@gmail.com"]

INNIFALID = [
    "Hönnun á síðunni ykkar í bæklingnum, án aukakostnaðar",
    "Prentun og dreifing",
    "Aðgangur að kerfinu okkar, þar sem þið fylgist með dreifingunni",
    "Mánaðarlegur fundur þar sem við förum yfir hvað gengur vel og hverju má breyta",
]


def flokkasetning(flokkar: list[str]) -> str:
    """„Brjóstagjafaráðgjöf“ → í flokkinn …; tveir → í flokkana … og …; fleiri en tveir → engin nöfn"""
    if not flokkar:
        return "í bæklinginn, í fleiri en einn flokk"
    if len(flokkar) == 1:
        return f"í flokkinn „{flokkar[0]}“"
    return f"í flokkana „{flokkar[0]}“ og „{flokkar[1]}“"


def postur_1(v: dict) -> list:
    """Fyrsti pósturinn. Skilar lista af efnisgreinum; ("ul", [...]) er listi og ("hnappur", texti, slóð) hnappur."""
    a = AFBRIGDI[v["afbrigdi"]]
    return [
        "Hæhæ,",
        f"Helgi Már heiti ég og stend á bak við SVIF. Við erum að gefa út prentaðan bækling sem fer heim til "
        f"verðandi foreldra um allt land, og {v['nafn']} er eitt þeirra fyrirtækja sem við teljum að eigi heima í honum.",
        "SVIF gefur út bæklinga sem tengja fyrirtæki við fólk á stórum tímamótum í lífinu. Bæklingurinn okkar til "
        "nýrra húseigenda er þegar í dreifingu og hefur gefist mjög vel, bæklingur til nýstofnaðra fyrirtækja er á "
        "leið í dreifingu og við vinnum nú þegar með fjölda íslenskra fyrirtækja. Bæklingurinn fyrir verðandi "
        "foreldra er þriðja verkefnið okkar. Fyrirmyndin er sótt til Danmerkur, þar sem þessi leið hefur skilað "
        "mjög góðum árangri.",
        f"Hugmyndin er einföld. Verðandi foreldrar þurfa að finna og velja ótal hluti á stuttum tíma, og fæstir vita "
        f"{a['vita_ekki']}. Þess vegna söfnum við öllu sem þau þurfa á einn stað, í prentaðan bækling með traustum "
        "fyrirtækjum og afsláttum sem ná yfir allt tímabilið, frá meðgöngu að eins árs afmæli barnsins. Vinir og "
        "fjölskylda gefa verðandi foreldrum bæklinginn og hann er sendur heim til þeirra. Markmiðið er að ná til "
        "allra verðandi foreldra á landinu.",
        f"Við höfum kynnt okkur fyrirtækið ykkar og teljum að það passi mjög vel {flokkasetning(v['flokkar'])}. "
        f"Þið eigið auðvitað {a['keppinautar']}, en með bæklingnum komist þið að hjá foreldrunum löngu á undan "
        f"keppinautunum, áður en þau byrja yfirhöfuð að leita. {a['thorf']} þekkja þau ykkur nú þegar og eru með "
        "afsláttinn frá ykkur við höndina, og þá eru mun meiri líkur á að þið verðið fyrir valinu. Mest þrjú "
        "fyrirtæki komast að í hverjum flokki.",
        "Við sjáum um allt saman. Innifalið er:",
        ("ul", INNIFALID),
        "Greitt er mánaðarlega og samningurinn er til þriggja mánaða.",
        "Myndbandið útskýrir þetta allt á tveimur og hálfri mínútu:",
        ("hnappur", "Horfa á kynningarmyndbandið", MYNDBAND),
        ("hlekkur", "Nánar á vefnum: ", "svif.is/foreldrar", VEFUR),
        "Mig langaði því að athuga hvort pláss í prentaða bæklingnum sé eitthvað sem þið hefðuð áhuga á að skoða "
        "nánar. Það væri frábært að fá stutt svar, hvort sem það er já eða nei.",
        ("undirskrift", UNDIRSKRIFT),
    ]


def postur_2(v: dict) -> list:
    """Eftirfylgni daginn eftir, send sem svar í sama þræði til þeirra sem hafa ekki svarað."""
    return [
        "Hæhæ aftur,",
        "Mig langaði bara að fylgja eftir póstinum sem ég sendi í gær um prentaða bæklinginn fyrir verðandi "
        "foreldra, ef hann skyldi hafa farið fram hjá ykkur.",
        f"Í stuttu máli: bæklingurinn fer heim til verðandi foreldra um allt land, með afsláttum fyrir meðgönguna "
        f"og fyrsta árið. Við teljum að {v['nafn']} eigi heima í honum, mest þrjú fyrirtæki komast að í hverjum "
        "flokki og við sjáum um hönnun, prentun og dreifingu.",
        ("hlekkur", "Myndbandið útskýrir þetta á tveimur og hálfri mínútu: ", "svif.is/foreldrar/myndband", MYNDBAND),
        "Er þetta eitthvað sem þið hefðuð áhuga á að heyra meira um? Stutt já eða nei dugar alveg.",
        ("undirskrift", UNDIRSKRIFT),
    ]


def postur_3(v: dict) -> list:
    """Síðasti pósturinn, sendur sem svar í sama þræði ef enn hefur ekkert svar borist."""
    return [
        "Hæhæ,",
        "Þetta er síðasti pósturinn frá mér um bæklinginn fyrir verðandi foreldra.",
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
    'style="display:inline-block;background:#1c2a70;color:#ffffff;font-weight:bold;'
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
    "aha.is": "Aha",
    "Aha.is": "Aha",
}

# Flokkaheiti sem lesast illa í setningu („passi mjög vel í flokkinn …“)
FLOKKUR = {
    "Barnafatnaður — tískuverslanir og keðjur": "Barnafatnaður",
    "Sónar og fósturgreining á einkastofum": "Sónar og fósturgreining",
    "Kaffi og kaffihús fyrir þreytta foreldra": "Kaffihús",
    "Hársnyrtistofur og hárlos eftir fæðingu": "Hársnyrtistofur",
    "Gæludýr og nýtt barn": "Gæludýravörur",
    "Flug með ungbarn": "Flug og ferðalög",
    "Bak-, háls- og axlarvandi foreldra": "Sjúkraþjálfun og meðferð fyrir foreldra",
    "Brjóstapumpur til sölu": "Brjóstapumpur",
    "Einkareknar ljósmæður og heimafæðingar": "Ljósmæður og heimafæðingar",
}

# Netföng sem eru ekki pósthólf fyrirtækisins: sýnidæmi úr vefsniðmátum, „nospam“ og atvikaskráning
SLEPPA_NETFANG = re.compile(
    r"@(mysite|yourstore|company|example|domain|email|yourdomain|sentry|wixpress)\.|^(nospam|noreply|no-reply|atvik)@", re.I
)

# Fyrirtæki sem eru þegar í húseigendabæklingnum (Nýi kaflinn). Þau eru ekki skráð með léni í gagnagrunninum.
I_HUSEIGENDABAEKLINGI = {
    "sticker.is", "straumlind.is", "parki.is", "vis.is", "webpro.is", "kora.is", "hklagnir.is", "hringidan.is",
    "lasar.is", "litamalun.is", "gluggavinir.is", "isorka.is", "ormsson.is", "murbudin.is",
}
ALMENN_LEN = {"gmail.com", "simnet.is", "internet.is", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "live.com"}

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


def byggja_lista(radir: list[dict], svif: tuple[set[str], set[str]] = (set(), set())) -> tuple[list[dict], dict]:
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
             "ids": [], "vefur": r["website_url"], "hafnad": False, "sent": None, "utkoma": None},
        )
        f["nofn"][r["name"]] += 1
        if (r["email"] or "").strip():
            f["netfong"][r["email"].strip().lower()] += 1
        f["tegundir"][i.get("Tegund") or ""] += 1
        f["flokkar"].append(r["category"] or "")
        f["ids"].append(r["id"])
        f["hafnad"] = f["hafnad"] or bool(r["rejected"]) or r["last_call_outcome"] == "rejected"
        f["sent"] = f["sent"] or r["email_sent_at"]
        f["utkoma"] = f["utkoma"] or r["last_call_outcome"]

    listi, sleppt = [], Counter()
    netfong_notud: dict[str, str] = {}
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
        netfang = f["netfong"].most_common(1)[0][0]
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

        # tveir bestu flokkarnir: sterkasta tengingin við barneignir fyrst, svo mesta eftirspurnin
        def rod(kat: str):
            c = flokkar.get(kat.split(" · ")[0], {})
            return (TENGING.get(c.get("tenging"), 3), EFTIRSPURN.get(c.get("eftirspurn"), 3))

        einstakir = list(OrderedDict.fromkeys(k for k in f["flokkar"] if k))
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
                # fyrirtæki í mörgum flokkum fær engin flokkaheiti í póstinn: röng ágiskun er verri en engin
                "flokkar": [
                    FLOKKUR.get(h, h) for h in (k.split(" · ", 1)[1] if " · " in k else k for k in radad[:2])
                ] if len(einstakir) <= 2 else [],
                "fjoldi_flokka": len(einstakir),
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
    listi, sleppt = byggja_lista(radir, saekja_svif_fyrirtaeki())
    ut = Path(args.out)
    ut.mkdir(parents=True, exist_ok=True)
    for v in listi:
        v["efni"] = EFNI_1.format(nafn=v["nafn"])
    (ut / "sendingalisti.json").write_text(json.dumps(listi, ensure_ascii=False, indent=1))
    with open(ut / "sendingalisti.csv", "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["Nafn í pósti", "Netfang", "Afbrigði", "Tegund", "Flokkar í pósti", "Fjöldi flokka", "Tenging", "Efnislína", "Vefur"])
        for v in listi:
            w.writerow([v["nafn"], v["netfang"], v["afbrigdi"], v["tegund"], " | ".join(v["flokkar"]), v["fjoldi_flokka"],
                        ["Sterk", "Miðlungs", "Veik", "?"][v["tenging"]], v["efni"], v["vefur"] or ""])
    print(f"{len(radir)} raðir, {len(listi)} fyrirtæki á sendingalista → {ut}/sendingalisti.json og .csv")
    print("Afbrigði:", dict(Counter(v["afbrigdi"] for v in listi)))
    print("Tenging:", dict(Counter(["Sterk", "Miðlungs", "Veik", "?"][v["tenging"]] for v in listi)))
    print("Sleppt:", sleppt)


def skipun_syna(args):
    listi, _ = byggja_lista(saekja_radir(), saekja_svif_fyrirtaeki())
    v = next((x for x in listi if x["nafn"].lower() == args.nafn.lower()), None)
    if not v:
        sys.exit(f"Fann ekki „{args.nafn}“ á sendingalistanum")
    for n in (1, 2, 3):
        efni = EFNI_1.format(nafn=v["nafn"])
        print(f"\n===== Póstur {n} · til {v['netfang']} · {'' if n == 1 else 'Re: '}{efni} =====\n")
        blokkir = POSTAR[n](v)
        print(sem_html(blokkir) if args.html else sem_texti(blokkir))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="skipun", required=True)
    a = sub.add_parser("listi", help="búa til sendingalistann")
    a.add_argument("--out", default=str(HERE / "out"))
    a.set_defaults(f=skipun_listi)
    b = sub.add_parser("syna", help="sýna póstana fyrir eitt fyrirtæki")
    b.add_argument("nafn")
    b.add_argument("--html", action="store_true")
    b.set_defaults(f=skipun_syna)
    args = p.parse_args()
    args.f(args)
