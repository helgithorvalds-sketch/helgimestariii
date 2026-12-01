#!/usr/bin/env python3
"""Býr til SQL sem fyllir uppboðsgagnagrunninn: stillingar, flokka, fyrirtæki og lykla.

Inntakið er data.json úr „Foreldrabók, þrengd“ (flokkar, byrjunarverð og fyrirtæki).
Úttakið inniheldur netföng og persónulega lykla og á ALDREI að fara í git.

    python3 seed.py data.json seed.sql hlekkir.csv https://uppbod.svif.is
"""
import csv, json, re, secrets, sys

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

companies, fid = {}, 0
for hi, h in enumerate(d["hlutar"], 1):
    for ri, f in enumerate(h["f"], 1):
        fid += 1
        out.append(
            "insert into uppbod.flokkur (id, hluti, hluti_rod, rod, nafn, lysing, byrjunarverd) values "
            f"({fid}, {q(h['n'])}, {hi}, {ri}, {q(f['n'])}, {q(f['v'])}, {f['pr']});"
        )
        for c in f["c"]:
            if c["t"] == "Samtök/opinbert" or not (c["e"] or c["p"]):
                continue
            co = companies.setdefault(key(c), {"n": c["n"], "e": "", "p": "", "o": "", "w": "", "fl": []})
            for k in "epow":
                co[k] = co[k] or (c[k] or "").strip()
            if fid not in co["fl"]:
                co["fl"].append(fid)

links = []
for co in sorted(companies.values(), key=lambda c: c["n"].lower()):
    lykill = secrets.token_hex(32)
    email = co["e"].lower() or None
    out.append(
        "with f as (insert into uppbod.fyrirtaeki (nafn, netfang, simi, tengilidur, vefur, lykill) values "
        f"({q(co['n'])}, {q(email)}, {q(co['p'])}, {q(co['o'])}, {q(co['w'])}, '{lykill}') returning id) "
        "insert into uppbod.ahugi (fyrirtaeki_id, flokkur_id, passar) select f.id, x, true from f, unnest(array["
        + ",".join(map(str, co["fl"])) + "]) x;"
    )
    links.append([co["n"], email or "", co["p"], f"{base}/#k={lykill}"])
out.append("commit;")

open(sql_path, "w", encoding="utf-8").write("\n".join(out) + "\n")
with open(csv_path, "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh, delimiter=";")
    w.writerow(["Fyrirtæki", "Netfang", "Sími", "Hlekkur"])
    w.writerows(links)
print(f"{fid} flokkar, {len(links)} fyrirtæki ({sum(1 for l in links if l[1])} með netfang)")
