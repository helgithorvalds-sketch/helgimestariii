#!/usr/bin/env python3
"""
Bætir fyrirtækjum úr nýrri leit við „Svif foreldrar“ (companies, lead_source = "foreldrabok")
og fyllir inn netföng sem vantaði.

Inntakið eru JSON-skrár úr leitinni, hver með:
  {"ny": [{nafn, vefur, netfang, simi, svaedi, tegund, flokkar: ["G1-04", …], lysing, rok, heimild, stadfest}],
   "netfong": [{nafn, netfang, heimild}]}

Hvert nýtt fyrirtæki fær eina röð í hverjum flokki, á sama sniði og fyrri innflutningur
(pitch = lýsing og svo línurnar Athugasemd, Tegund, Staðfest, Lykill). Fyrirtæki sem er þegar á listanum
(sama lén eða sama nafn) er ekki bætt við aftur. Án --skrifa er ekkert skrifað, bara sýnt hvað myndi gerast.

  python3 tools/foreldra-postur/baeta_vid.py leit/ut-*.json            # prufukeyrsla
  python3 tools/foreldra-postur/baeta_vid.py leit/ut-*.json --skrifa   # skrifar í gagnagrunninn
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import herferd as h  # noqa: E402

TEGUNDIR = {"Verslun", "Netverslun", "Keðja", "Þjónusta", "Framleiðandi/vörumerki", "Heildsali/umboð", "Vettvangur/app"}
NETFANG = re.compile(r"^[^@\s]+@[^@\s]+\.[a-z]{2,}$")
MERKI = "Bætt við í seinni leit 2.12.2026"


def env() -> tuple[str, str]:
    e = {}
    for linu in (h.ROOT / ".env").read_text().splitlines():
        if "=" in linu:
            k, v = linu.split("=", 1)
            e[k.strip()] = v.strip().strip('"')
    return e["VITE_SUPABASE_URL"], e["VITE_SUPABASE_PUBLISHABLE_KEY"]


def kall(adferd: str, slod: str, gogn=None):
    url, lykill = env()
    req = urllib.request.Request(
        f"{url}/rest/v1/{slod}",
        data=json.dumps(gogn).encode() if gogn is not None else None,
        method=adferd,
        headers={"apikey": lykill, "Authorization": f"Bearer {lykill}", "Content-Type": "application/json",
                 "Prefer": "return=minimal"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status
    except urllib.error.HTTPError as villa:
        sys.exit(f"{adferd} {slod}: {villa.code} {villa.read().decode()[:300]}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("skrar", nargs="+")
    p.add_argument("--skrifa", action="store_true", help="skrifa í gagnagrunninn")
    args = p.parse_args()

    radir = h.saekja_radir()
    flokkar = {
        c["id"]: c
        for c in json.loads((h.ROOT / "research/foreldrabaeklingur/foreldrabaeklingur-gogn.json").read_text())["categories"]
    }
    geiri_af = {}  # "G7" → "G7 · Heilsa barna"
    for r in radir:
        if r["industry"]:
            geiri_af[r["industry"].split(" · ")[0]] = r["industry"]

    # það sem er til: lén, nöfn, og raðir hvers fyrirtækis
    til_len, til_nofn, radir_af_nafni = set(), set(), {}
    for r in radir:
        for d in (h.len_ur(r["website_url"]), (r["email"] or "@").split("@")[1].lower()):
            if d and d not in h.ALMENN_LEN:
                til_len.add(d)
        til_nofn.add(h.einfalda(r["name"]))
        til_nofn.add(h.einfalda(h.hreinsa_nafn(r["name"])))
        radir_af_nafni.setdefault(r["name"], []).append(r)
    svif_len, svif_nofn = h.saekja_svif_fyrirtaeki()

    ny, netfong, hafnad = [], [], Counter()
    for skra in args.skrar:
        gogn = json.loads(Path(skra).read_text())
        for f in gogn.get("ny", []):
            nafn = (f.get("nafn") or "").strip()
            lén = h.len_ur(f.get("vefur"))
            netfang = (f.get("netfang") or "").strip().lower()
            kjarni = [k for k in f.get("flokkar", []) if k in h.KJARNI and k in flokkar]
            if not nafn or not lén:
                hafnad["vantar nafn eða vef"] += 1
            elif not kjarni:
                hafnad["enginn kjarnaflokkur"] += 1
            elif lén in til_len or h.einfalda(nafn) in til_nofn:
                hafnad["þegar á listanum"] += 1
            elif lén in svif_len or h.einfalda(nafn) in svif_nofn:
                hafnad["þegar í SVIF-bæklingi eða í viðræðum"] += 1
            elif netfang and (not NETFANG.match(netfang) or h.SLEPPA_NETFANG.search(netfang)):
                hafnad["netfangið er ekki gilt pósthólf"] += 1
            else:
                til_len.add(lén)
                til_nofn.add(h.einfalda(nafn))
                ny.append({**f, "nafn": nafn, "netfang": netfang, "flokkar": kjarni, "len": lén})
        for n in gogn.get("netfong", []):
            netfang = (n.get("netfang") or "").strip().lower()
            if netfang and NETFANG.match(netfang) and not h.SLEPPA_NETFANG.search(netfang) and n.get("nafn") in radir_af_nafni:
                netfong.append({"nafn": n["nafn"], "netfang": netfang})

    innsetning = []
    for f in ny:
        tegund = f.get("tegund") if f.get("tegund") in TEGUNDIR else "Þjónusta"
        pitch = "\n".join(
            [
                (f.get("lysing") or "").strip().replace("\n", " "),
                f"Athugasemd: {(f.get('rok') or '').strip().replace(chr(10), ' ')} ({MERKI}; heimild: {f.get('heimild') or f['vefur']})",
                f"Tegund: {tegund}",
                *([f"Býður: {f['bjoda'].strip()}"] if (f.get("bjoda") or "").strip() else []),
                f"Staðfest: {'já' if f.get('stadfest') else 'nei'}",
                "Sími frá: vefur fyrirtækisins",
                f"Lykill: h:{f['len']}",
            ]
        )
        for k in f["flokkar"]:
            g = k.split("-")[0]
            innsetning.append(
                {
                    "name": f["nafn"], "owner": "", "company_id": "", "stage": "lead", "lead_source": "foreldrabok",
                    "website_url": f["vefur"], "phone": (f.get("simi") or "").strip() or None,
                    "email": f["netfang"] or None, "address": (f.get("svaedi") or "").strip() or None,
                    "industry": geiri_af.get(g, g), "category": f"{k} · {flokkar[k]['flokkur']}", "pitch": pitch,
                }
            )

    med = sum(1 for f in ny if f["netfang"])
    print(f"Ný fyrirtæki: {len(ny)} ({med} með netfang), {len(innsetning)} raðir. Hafnað: {dict(hafnad)}")
    print("Eftir flokkum:", dict(Counter(k for f in ny for k in f["flokkar"]).most_common()))
    print(f"Netföng sem vantaði: {len(netfong)} fundin")
    if not args.skrifa:
        for f in ny[:400]:
            print(f"  + {f['nafn']} | {f['netfang'] or 'ekkert netfang'} | {','.join(f['flokkar'])} | {(f.get('rok') or '')[:90]}")
        print("\nEkkert skrifað. Bættu --skrifa við til að setja þetta í gagnagrunninn.")
        return
    for i in range(0, len(innsetning), 100):
        kall("POST", "companies", innsetning[i : i + 100])
    for n in netfong:
        ids = [r["id"] for r in radir_af_nafni[n["nafn"]] if not (r["email"] or "").strip()]
        if ids:
            kall("PATCH", f"companies?id=in.({','.join(ids)})", {"email": n["netfang"]})
    print("Skrifað í gagnagrunninn.")


if __name__ == "__main__":
    main()
