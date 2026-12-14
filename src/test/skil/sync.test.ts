import { describe, it, expect } from "vitest";
import { keyraSync, type SkilRod, type SyncDeps } from "../../../supabase/functions/_shared/skil/sync.ts";
import type { Faersla } from "../../../supabase/functions/_shared/skil/utreikningur.ts";
import type { Stillingar } from "../../../supabase/functions/_shared/skil/timabil.ts";
import { reglur2026 } from "./reglur2026.ts";

const sala = (dags: string, netto: number): Faersla[] => [
  { dags, lykill: "sala", flokkur: "sala_24", upphaed: netto, fylgiskjal: true },
  { dags, lykill: "utskattur", flokkur: "utskattur", upphaed: netto * 0.24, fylgiskjal: true },
];
const kostn = (dags: string, vsk: number): Faersla => ({ dags, lykill: "kostnadur", flokkur: "innskattur", upphaed: vsk, fylgiskjal: true });

function heimur(o: { idag?: string; stillingar?: Partial<Stillingar>; skil?: SkilRod[]; faerslur?: Faersla[]; bilun?: boolean } = {}) {
  const db: SkilRod[] = structuredClone(o.skil ?? []);
  const deps: SyncDeps = {
    idag: o.idag ?? "2026-05-10",
    nu: "2026-05-10T06:00:00Z",
    lesaStillingar: async () => ({ rekstrarform: "ehf", vsk_tidni: "tveggja_manada", greidir_laun: false, manadarlaun: null, ...o.stillingar }),
    lesaReglur: async () => reglur2026,
    lesaSkil: async () => structuredClone(db),
    vistaSkil: async (rodir) => {
      for (const r of rodir) {
        const i = db.findIndex((x) => x.tegund === r.tegund && x.timabil_fra === r.timabil_fra);
        if (i >= 0) db[i] = structuredClone(r); else db.push(structuredClone(r));
      }
    },
    saekjaFaerslur: async () => { if (o.bilun) throw new Error("Payday svaraði 500 á /invoices/"); return o.faerslur ?? []; },
  };
  const finna = (tegund: string, fra: string) => db.find((x) => x.tegund === tegund && x.timabil_fra === fra)!;
  return { db, deps, finna };
}

const marsApril = [...sala("2026-03-15", 500000), kostn("2026-04-02", 20000)];

describe("keyraSync", () => {
  it("býr til skil fyrir lokið tímabil, tilbúin til samþykkis með reiknuðum tölum", async () => {
    const h = heimur({ faerslur: marsApril });
    const r = await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    expect(r.villur).toEqual([]);
    expect(vsk.stada).toBe("tilbuid");
    expect(vsk.eindagi).toBe("2026-06-05");
    expect(vsk.tolur).toEqual({ velta_24: 500000, velta_11: 0, velta_0: 0, utskattur: 120000, innskattur: 20000, til_greidslu: 100000 });
    expect(vsk.samthykkt_at).toBeNull();
  });

  it("heldur opnu tímabili ókláruðu með stöðunni hingað til", async () => {
    const h = heimur({ faerslur: sala("2026-05-05", 100000) });
    await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-05-01");
    expect(vsk.stada).toBe("oklarad");
    expect(vsk.tolur.til_greidslu).toBe(24000);
  });

  it("býr til núllskýrslu fyrir lokið tímabil án færslna", async () => {
    const h = heimur({ faerslur: [] });
    await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    expect(vsk.stada).toBe("tilbuid");
    expect(vsk.tolur.til_greidslu).toBe(0);
    expect(vsk.fravik).toEqual([]);
  });

  it("hreyfir ekki við tölum eða stöðu þegar Payday bilar, en skráir villuna", async () => {
    const fyrir = heimur({ faerslur: marsApril });
    await keyraSync(fyrir.deps);
    const h = heimur({ skil: fyrir.db, bilun: true });
    const r = await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    expect(r.villur.length).toBe(1);
    expect(vsk.tolur.til_greidslu).toBe(100000);
    expect(vsk.stada).toBe("tilbuid");
    expect(vsk.sync_villa).toContain("Payday");
  });

  it("hreinsar villuna þegar Payday svarar aftur", async () => {
    const bilad = heimur({ bilun: true });
    await keyraSync(bilad.deps);
    expect(bilad.finna("vsk", "2026-03-01").stada).toBe("oklarad");
    const h = heimur({ skil: bilad.db, faerslur: marsApril });
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-03-01").sync_villa).toBeNull();
    expect(h.finna("vsk", "2026-03-01").stada).toBe("tilbuid");
  });

  const samthykkt = async () => {
    const h = heimur({ faerslur: marsApril });
    await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    vsk.stada = "samthykkt";
    vsk.samthykkt_at = "2026-05-09T10:00:00Z";
    vsk.samthykktar_tolur = { ...vsk.tolur };
    return h.db;
  };

  it("heldur samþykki þegar tölur eru óbreyttar", async () => {
    const h = heimur({ skil: await samthykkt(), faerslur: marsApril });
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-03-01").stada).toBe("samthykkt");
    expect(h.finna("vsk", "2026-03-01").samthykkt_at).toBe("2026-05-09T10:00:00Z");
  });

  it("fellir samþykki niður og flaggar þegar tölur breytast eftir samþykki", async () => {
    const h = heimur({ skil: await samthykkt(), faerslur: [...marsApril, ...sala("2026-04-20", 100000)] });
    await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    expect(vsk.stada).toBe("tilbuid");
    expect(vsk.samthykkt_at).toBeNull();
    expect(vsk.tolur.til_greidslu).toBe(124000);
    expect(vsk.samthykktar_tolur?.til_greidslu).toBe(100000);
    expect(vsk.fravik.map((x) => x.kodi)).toContain("breytt_eftir_samthykki");
  });

  it("lætur skiluð skil standa en flaggar breytingu", async () => {
    const skil = await samthykkt();
    skil.find((x) => x.timabil_fra === "2026-03-01")!.stada = "skilad";
    skil.find((x) => x.timabil_fra === "2026-03-01")!.skilad_at = "2026-05-09T11:00:00Z";
    const h = heimur({ skil, faerslur: [...marsApril, ...sala("2026-04-20", 100000)] });
    await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    expect(vsk.stada).toBe("skilad");
    expect(vsk.samthykkt_at).toBe("2026-05-09T10:00:00Z");
    expect(vsk.fravik.map((x) => x.kodi)).toContain("breytt_eftir_samthykki");
  });

  it("skrifar sömu raðir í annarri keyrslu með sömu gögnum", async () => {
    const h = heimur({ faerslur: marsApril });
    await keyraSync(h.deps);
    const fyrri = structuredClone(h.db);
    await keyraSync(h.deps);
    expect(h.db).toEqual(fyrri);
  });

  it("varðveitir áminningar og athugasemdir sem þegar eru skráðar", async () => {
    const h = heimur({ faerslur: marsApril });
    await keyraSync(h.deps);
    h.finna("vsk", "2026-03-01").aminning_7_send_at = "2026-05-08T08:00:00Z";
    h.finna("vsk", "2026-03-01").athugasemd = "bíð eftir kvittun";
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-03-01").aminning_7_send_at).toBe("2026-05-08T08:00:00Z");
    expect(h.finna("vsk", "2026-03-01").athugasemd).toBe("bíð eftir kvittun");
  });

  it("reiknar launaskil út frá mánaðarlaunum í stillingum", async () => {
    const h = heimur({ stillingar: { greidir_laun: true, manadarlaun: 700000 } });
    await keyraSync(h.deps);
    const laun = h.finna("laun", "2026-04-01");
    expect(laun.stada).toBe("tilbuid");
    expect(laun.eindagi).toBe("2026-05-15");
    expect(laun.tolur.samtals_til_skattsins).toBe(199985);
    expect(laun.tolur.utborgad).toBe(521577);
  });

  it("biður um laun ef þau vantar í stillingar", async () => {
    const h = heimur({ stillingar: { greidir_laun: true, manadarlaun: null } });
    await keyraSync(h.deps);
    const laun = h.finna("laun", "2026-04-01");
    expect(laun.stada).toBe("oklarad");
    expect(laun.fravik.map((x) => x.kodi)).toEqual(["vantar_laun"]);
  });

  it("ber saman við fyrra tímabil og flaggar mikla breytingu", async () => {
    const h = heimur({ idag: "2026-07-10", faerslur: [...sala("2026-03-15", 500000), kostn("2026-03-16", 1000), ...sala("2026-05-15", 2000000), kostn("2026-05-16", 1000)] });
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-05-01").fravik.map((x) => x.kodi)).toContain("mikil_breyting");
  });

  it("býr til árleg skil án talna", async () => {
    const h = heimur({ idag: "2027-01-10" });
    await keyraSync(h.deps);
    const fr = h.finna("skattframtal", "2026-01-01");
    expect(fr.eindagi).toBe("2027-05-31");
    expect(fr.tolur).toEqual({});
    expect(fr.stada).toBe("tilbuid");
  });
});
