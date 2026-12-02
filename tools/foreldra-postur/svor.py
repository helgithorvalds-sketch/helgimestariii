#!/usr/bin/env python3
"""
Skráir svör úr póstherferðinni í gagnagrunninn, svo þau birtist á Svif foreldrar („Póstherferð“).

Inntakið er JSON-listi, eitt stak á hvert svar:
  {"til": "netfangið sem pósturinn var sendur á", "id": "<gmail message id svarsins>", "at": "2026-12-02T15:33:53Z",
   "efni": "Re: …", "texti": "það sem viðkomandi skrifaði, án tilvitnunar í upphaflega póstinn",
   "stada": "ja" | "spyr" | "nei",
   "folk": [{"name": "Tinna Sigurðardóttir", "phone": "", "email": "tinna@trappa.is"}, …]}   # sá sem svaraði fyrst

Fyrir hvert svar: ein röð í communications (source_ref "foreldrar:svar:<id>") á fyrstu röð fyrirtækisins, og á
allar raðir þess: last_call_outcome (ja = interested, spyr = call_again, nei = rejected), owner ef hann er auður,
og fólkið bætt við contacts. Svar sem er þegar skráð er ekki skráð aftur.

  python3 tools/foreldra-postur/svor.py svor.json
"""
from __future__ import annotations

import json
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import skra  # noqa: E402

UTKOMA = {"ja": "interested", "spyr": "call_again", "nei": "rejected"}


def main():
    svor = json.loads(Path(sys.argv[1]).read_text())
    til = {r["source_ref"] for r in (skra.kall("GET", "communications?select=source_ref&source_ref=like.foreldrar:svar:*&limit=5000") or [])}
    n = 0
    for s in svor:
        q = "companies?select=id,owner,contacts&lead_source=eq.foreldrabok&email=ilike." + s["til"].replace("&", "%26")
        radir = skra.kall("GET", q) or []
        if not radir:
            print("ATH: fann ekkert fyrirtæki með netfangið", s["til"])
            continue
        ref = f"foreldrar:svar:{s['id']}"
        if ref not in til:
            skra.kall("POST", "communications", [{
                "company_id": radir[0]["id"], "channel": "email", "direction": "inbound", "subject": s.get("efni") or "",
                "body": s["texti"], "occurred_at": s["at"], "source_ref": ref}])
            n += 1
        folk = [p for p in s.get("folk", []) if p.get("name") or p.get("email")]
        for r in radir:
            fyrir = r["contacts"] or []
            thekkt = {(c.get("email") or "").lower() for c in fyrir} | {(c.get("name") or "").lower() for c in fyrir}
            nytt = [{"id": str(uuid.uuid4()), "name": p.get("name", ""), "phone": p.get("phone", ""), "email": p.get("email", "")}
                    for p in folk if (p.get("email") or "").lower() not in thekkt and (p.get("name") or "").lower() not in thekkt]
            breyting = {"last_call_outcome": UTKOMA[s["stada"]]}
            if nytt:
                breyting["contacts"] = fyrir + nytt
            if not (r["owner"] or "").strip() and folk:
                breyting["owner"] = folk[0]["name"] + (f", {folk[0]['titill']}" if folk[0].get("titill") else "")
            skra.kall("PATCH", f"companies?id=eq.{r['id']}", breyting)
    print(f"Svör í skrá: {len(svor)}. Nýskráð: {n}.")


if __name__ == "__main__":
    main()
