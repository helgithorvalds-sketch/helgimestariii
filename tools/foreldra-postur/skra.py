#!/usr/bin/env python3
"""
Skráir senda pósta úr póstherferðinni í gagnagrunninn, svo kaflinn „Póstherferð“ á Svif foreldrar sýni þá.

Inntakið er sendingaskráin (JSON-listi með i, to, efni, ids = raðir fyrirtækisins í companies) og
dagbækur sendingarinnar (JSONL, ein lína á póst: {"i": 12, "to": "...", "id": "<gmail message id>", "thread": "<gmail thread id>"}).
Fyrir hvern sendan póst:
  - ein röð í communications á fyrstu röð fyrirtækisins: channel "email", direction "outbound",
    source_ref "foreldrar:<póstur>:<thread>:<message>"
  - fyrir póst 1: companies.email_sent_at á allar raðir fyrirtækisins
Póstur sem er þegar skráður (sama source_ref) er ekki skráður aftur, svo óhætt er að keyra þetta oft.

  python3 tools/foreldra-postur/skra.py --postur 1 --sending sending.json send/log-*.jsonl
"""
from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import herferd as h  # noqa: E402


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
            texti = r.read().decode()
            return json.loads(texti) if texti else None
    except urllib.error.HTTPError as villa:
        sys.exit(f"{adferd} {slod}: {villa.code} {villa.read().decode()[:300]}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("dagbaekur", nargs="+")
    p.add_argument("--sending", required=True)
    p.add_argument("--postur", type=int, choices=(1, 2, 3), required=True)
    args = p.parse_args()

    sending = {e["i"]: e for e in json.loads(Path(args.sending).read_text())}
    sent, villur = {}, []
    for skra in args.dagbaekur:
        for linu in Path(skra).read_text().splitlines():
            if not linu.strip():
                continue
            d = json.loads(linu)
            if d.get("id") and d.get("thread"):
                if d["i"] in sent:
                    villur.append(f"póstur {d['i']} er tvisvar í dagbókunum")
                sent[d["i"]] = d
            else:
                villur.append(f"póstur {d.get('i')}: {d.get('error', 'ekkert id')}")

    til = set()
    for byrjun in range(0, 100000, 1000):
        q = urllib.parse.urlencode({"select": "source_ref", "source_ref": f"like.foreldrar:{args.postur}:*",
                                    "limit": 1000, "offset": byrjun})
        hluti = kall("GET", f"communications?{q}") or []
        til |= {r["source_ref"] for r in hluti}
        if len(hluti) < 1000:
            break

    nu = datetime.now(timezone.utc).isoformat()
    nyjar, ids_1 = [], []
    for i, d in sorted(sent.items()):
        e = sending.get(i)
        if not e:
            villur.append(f"póstur {i} er ekki í sendingaskránni")
            continue
        if d.get("to") and d["to"].lower() != e["to"].lower():
            villur.append(f"póstur {i} fór á {d['to']} en átti að fara á {e['to']}")
        ref = f"foreldrar:{args.postur}:{d['thread']}:{d['id']}"
        if ref in til:
            continue
        nyjar.append({"company_id": e["ids"][0], "channel": "email", "direction": "outbound", "subject": e["efni"],
                      "body": f"Póstur {args.postur} í foreldraherferð, sendur á {e['to']}",
                      "occurred_at": d.get("at") or nu, "source_ref": ref})
        ids_1 += e["ids"]
    for b in range(0, len(nyjar), 100):
        kall("POST", "communications", nyjar[b : b + 100])
    if args.postur == 1:
        for b in range(0, len(ids_1), 100):
            kall("PATCH", f"companies?id=in.({','.join(ids_1[b : b + 100])})", {"email_sent_at": nu})
    print(f"Sendir póstar í dagbókum: {len(sent)} af {len(sending)}. Nýskráðir: {len(nyjar)}. Þegar skráðir: {len(sent) - len(nyjar)}.")
    vantar = sorted(set(sending) - set(sent))
    if vantar:
        print(f"Ósendir ({len(vantar)}):", ", ".join(f"{i} {sending[i]['nafn']}" for i in vantar[:60]))
    for v in villur:
        print("ATH:", v)


if __name__ == "__main__":
    main()
