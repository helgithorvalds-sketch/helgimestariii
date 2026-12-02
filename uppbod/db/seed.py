#!/usr/bin/env python3
"""Býr til SQL sem fyllir uppboðsgagnagrunninn: stillingar, kafla, flokka, fyrirtæki og kóða.

Inntakið er data.json úr „Foreldrabók, þrengd“ (flokkar, byrjunarverð og fyrirtæki).
Úttakið inniheldur netföng og kóða fyrirtækjanna og á ALDREI að fara í git.

    python3 seed.py data.json seed.sql kodar.csv https://uppbod.svif.is
"""
import csv, json, math, re, secrets, sys

data_path, sql_path, csv_path, base = sys.argv[1:5]
d = json.load(open(data_path, encoding="utf-8"))
q = lambda s: "null" if s in (None, "") else "'" + str(s).replace("'", "''") + "'"

def key(c):
    if c["e"]:
        return "e:" + c["e"].strip().lower()
    host = re.sub(r"^https?://(www\.)?", "", c["w"] or "").split("/")[0].lower()
    return "h:" + host if host else "n:" + c["n"].lower()

out = ["begin;"]
out.append(
    "insert into uppbod.stilling (verd_birtast, verd_hverfa, verd_aftur, lokar, stjorn_lykill) values "
    "('2026-12-07 09:00+00', '2026-12-14 09:00+00', '2026-12-16 09:00+00', '2026-12-18 12:00+00', "
    f"'{secrets.token_hex(32)}');"
)

STAFIR = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"  # án 0, 1, I, L og O


def med(c):
    return c["t"] != "Samtök/opinbert" and (c["e"] or c["p"])


companies, fid = {}, 0
for hi, h in enumerate(d["hlutar"], 1):
    # Álag kaflans: hærra þar sem fleiri fyrirtæki ná yfir að minnsta kosti helming flokkanna
    # og gætu því viljað allan kaflann.
    breidd = {}
    for f in h["f"]:
        for c in f["c"]:
            if med(c):
                breidd[key(c)] = breidd.get(key(c), 0) + 1
    breid = sum(1 for n in breidd.values() if n >= max(2, math.ceil(len(h["f"]) / 2)))
    alag = 0.10 if breid == 0 else 0.20 if breid <= 3 else 0.30
    nafn = h["n"].replace(" (valkvætt)", "")
    out.append(f"insert into uppbod.kafli (rod, nafn, alag) values ({hi}, {q(nafn)}, {alag:.2f});")

    for ri, f in enumerate(h["f"], 1):
        fid += 1
        out.append(
            "insert into uppbod.flokkur (id, kafli_rod, rod, nafn, lysing, byrjunarverd) values "
            f"({fid}, {hi}, {ri}, {q(f['n'])}, {q(f['v'])}, {f['pr']});"
        )
        for c in f["c"]:
            if not med(c):
                continue
            co = companies.setdefault(key(c), {"n": c["n"], "e": "", "p": "", "o": "", "w": "", "fl": []})
            for k in "epow":
                co[k] = co[k] or (c[k] or "").strip()
            if fid not in co["fl"]:
                co["fl"].append(fid)

links, kodar = [], set()
for co in sorted(companies.values(), key=lambda c: c["n"].lower()):
    lykill = secrets.token_hex(32)
    while True:
        kodi = "".join(secrets.choice(STAFIR) for _ in range(8))
        if kodi not in kodar:
            kodar.add(kodi)
            break
    email = co["e"].lower() or None
    out.append(
        "with f as (insert into uppbod.fyrirtaeki (nafn, netfang, simi, tengilidur, vefur, kodi, lykill) values "
        f"({q(co['n'])}, {q(email)}, {q(co['p'])}, {q(co['o'])}, {q(co['w'])}, '{kodi}', '{lykill}') returning id) "
        "insert into uppbod.ahugi (fyrirtaeki_id, flokkur_id, passar) select f.id, x, true from f, unnest(array["
        + ",".join(map(str, co["fl"])) + "]) x;"
    )
    links.append([co["n"], email or "", co["p"], f"{kodi[:4]}-{kodi[4:]}", f"{base}/#kodi={kodi}"])
out.append("commit;")

open(sql_path, "w", encoding="utf-8").write("\n".join(out) + "\n")
with open(csv_path, "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh, delimiter=";")
    w.writerow(["Fyrirtæki", "Netfang", "Sími", "Kóði", "Hlekkur með kóða"])
    w.writerows(links)
print(f"{fid} flokkar, {len(links)} fyrirtæki ({sum(1 for l in links if l[1])} með netfang)")
