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

type Heimur = { idag?: string; stillingar?: Partial<Stillingar>; skil?: SkilRod[]; faerslur?: Faersla[]; bilun?: boolean; iMidjuKafi?: (db: SkilRod[]) => void };

// Gagnagrunnur í minni með sömu skilyrtu skrifum og raunverulega fallið notar.
function heimur(o: Heimur = {}) {
  const db: SkilRod[] = structuredClone(o.skil ?? []);
  let naestaId = db.length + 1;
  const deps: SyncDeps = {
    idag: o.idag ?? "2026-05-10",
    nu: "2026-05-10T06:00:00Z",
    lesaStillingar: async () => ({ rekstrarform: "ehf", vsk_tidni: "tveggja_manada", greidir_laun: false, manadarlaun: null, ...o.stillingar }),
    lesaReglur: async () => reglur2026,
    lesaSkil: async () => structuredClone(db),
    setjaInn: async (rodir) => {
      for (const r of rodir) {
        expect("id" in r).toBe(false);
        if (!db.some((x) => x.tegund === r.tegund && x.timabil_fra === r.timabil_fra && x.timabil_til === r.timabil_til)) {
          db.push({ ...structuredClone(r), id: `n${naestaId++}` });
        }
      }
    },
    uppfaera: async (id, breyting) => {
      const leyft = ["tolur", "fravik", "eindagi", "sidast_uppfaert", "sync_villa"];
      expect(Object.keys(breyting).filter((k) => !leyft.includes(k))).toEqual([]);
      const r = db.find((x) => x.id === id);
      if (r) Object.assign(r, structuredClone(breyting));
    },
    breytaStodu: async (id, ur, i) => {
      const r = db.find((x) => x.id === id && x.stada === ur);
      if (r) { r.stada = i; r.samthykkt_at = null; }
    },
    eyda: async (ids) => {
      for (const id of ids) {
        const i = db.findIndex((x) => x.id === id && (x.stada === "oklarad" || x.stada === "tilbuid"));
        if (i >= 0) db.splice(i, 1);
      }
    },
    saekjaFaerslur: async () => {
      o.iMidjuKafi?.(db);
      if (o.bilun) throw new Error("Payday svaraði 500 á /invoices/");
      return o.faerslur ?? [];
    },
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

  it("lætur skiluð skil og tölurnar sem var skilað standa, en flaggar breytingu", async () => {
    const skil = await samthykkt();
    skil.find((x) => x.timabil_fra === "2026-03-01")!.stada = "skilad";
    skil.find((x) => x.timabil_fra === "2026-03-01")!.skilad_at = "2026-05-09T11:00:00Z";
    const h = heimur({ skil, faerslur: [...marsApril, ...sala("2026-04-20", 100000)] });
    await keyraSync(h.deps);
    const vsk = h.finna("vsk", "2026-03-01");
    expect(vsk.stada).toBe("skilad");
    expect(vsk.samthykkt_at).toBe("2026-05-09T10:00:00Z");
    expect(vsk.tolur.til_greidslu).toBe(100000);
    expect(vsk.fravik.map((x) => x.kodi)).toEqual(["breytt_eftir_skil"]);
    expect(vsk.fravik[0].lysing).toContain("124.000");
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
    const f = [...sala("2026-03-15", 500000), kostn("2026-03-16", 1000), ...sala("2026-05-15", 2000000), kostn("2026-05-16", 1000)];
    const fyrr = heimur({ idag: "2026-05-10", faerslur: f });
    await keyraSync(fyrr.deps);
    const h = heimur({ idag: "2026-07-10", skil: fyrr.db, faerslur: f });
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

  describe("skrif sem rekast á við eigandann eða áminningaverkið á meðan beðið er eftir Payday", () => {
    const grunnur = async () => {
      const h = heimur({ faerslur: marsApril });
      await keyraSync(h.deps);
      return h.db;
    };
    const vskRod = (db: SkilRod[]) => db.find((x) => x.tegund === "vsk" && x.timabil_fra === "2026-03-01")!;

    it("endurvekur ekki samþykki sem eigandinn afturkallaði á meðan", async () => {
      const skil = await grunnur();
      Object.assign(vskRod(skil), { stada: "samthykkt", samthykkt_at: "2026-05-09T10:00:00Z", samthykktar_tolur: { ...vskRod(skil).tolur } });
      const h = heimur({ skil, faerslur: marsApril, iMidjuKafi: (db) => Object.assign(vskRod(db), { stada: "tilbuid", samthykkt_at: null, samthykktar_tolur: null }) });
      await keyraSync(h.deps);
      expect(vskRod(h.db).stada).toBe("tilbuid");
      expect(vskRod(h.db).samthykkt_at).toBeNull();
    });
    it("fellir ekki niður samþykki sem eigandinn gaf á meðan", async () => {
      const h = heimur({ skil: await grunnur(), faerslur: marsApril, iMidjuKafi: (db) => Object.assign(vskRod(db), { stada: "samthykkt", samthykkt_at: "2026-05-10T05:59:59Z", samthykktar_tolur: { ...vskRod(db).tolur } }) });
      await keyraSync(h.deps);
      expect(vskRod(h.db).stada).toBe("samthykkt");
      expect(vskRod(h.db).samthykkt_at).toBe("2026-05-10T05:59:59Z");
    });
    it("afturkallar ekki að skilum hafi verið skilað á meðan", async () => {
      const skil = await grunnur();
      Object.assign(vskRod(skil), { stada: "samthykkt", samthykkt_at: "2026-05-09T10:00:00Z", samthykktar_tolur: { ...vskRod(skil).tolur } });
      const h = heimur({ skil, faerslur: marsApril, iMidjuKafi: (db) => Object.assign(vskRod(db), { stada: "skilad", skilad_at: "2026-05-10T05:59:59Z" }) });
      await keyraSync(h.deps);
      expect(vskRod(h.db).stada).toBe("skilad");
      expect(vskRod(h.db).skilad_at).toBe("2026-05-10T05:59:59Z");
    });
    it("yfirskrifar ekki athugasemd eða áminningarmerki sem voru skrifuð á meðan", async () => {
      const h = heimur({ skil: await grunnur(), faerslur: marsApril, iMidjuKafi: (db) => Object.assign(vskRod(db), { athugasemd: "ný athugasemd", aminning_7_send_at: "2026-05-10T05:59:59Z" }) });
      await keyraSync(h.deps);
      expect(vskRod(h.db).athugasemd).toBe("ný athugasemd");
      expect(vskRod(h.db).aminning_7_send_at).toBe("2026-05-10T05:59:59Z");
    });
  });

  it("bætir nýju tímabili við þegar eldri skil eru þegar til (án id á nýjum röðum)", async () => {
    const fyrr = heimur({ idag: "2026-05-10", faerslur: marsApril });
    await keyraSync(fyrr.deps);
    const fjoldi = fyrr.db.length;
    const h = heimur({ idag: "2026-07-10", skil: fyrr.db, faerslur: marsApril });
    const r = await keyraSync(h.deps);
    expect(r.villur).toEqual([]);
    expect(h.db.length).toBeGreaterThan(fjoldi);
    expect(h.finna("vsk", "2026-07-01").id).toEqual(expect.any(String));
  });

  it("býr ekki til skil sem voru þegar komin fram yfir eindaga þegar kerfið fór í gang", async () => {
    const h = heimur({ idag: "2026-06-10", faerslur: marsApril });
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-03-01")).toBeUndefined(); // eindagi 5. júní liðinn
    expect(h.finna("vsk", "2026-05-01")).toBeDefined();
  });

  it("heldur áfram að uppfæra ókláruð skil þótt þau séu komin langt fram yfir eindaga", async () => {
    const fyrr = heimur({ idag: "2026-05-10", bilun: true });
    await keyraSync(fyrr.deps);
    const h = heimur({ idag: "2026-09-20", skil: fyrr.db, faerslur: marsApril });
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-03-01").stada).toBe("tilbuid");
    expect(h.finna("vsk", "2026-03-01").tolur.til_greidslu).toBe(100000);
  });

  it("fjarlægir ósamþykkt skil sem stillingar gera ekki lengur ráð fyrir, en ekki samþykkt eða skiluð", async () => {
    const fyrr = heimur({ stillingar: { greidir_laun: true, manadarlaun: 700000 } });
    await keyraSync(fyrr.deps);
    const april = fyrr.finna("laun", "2026-04-01");
    Object.assign(april, { stada: "skilad", samthykkt_at: "x", skilad_at: "y", samthykktar_tolur: { ...april.tolur } });
    const h = heimur({ skil: fyrr.db, stillingar: { greidir_laun: false } });
    await keyraSync(h.deps);
    expect(h.db.filter((x) => x.tegund === "laun").map((x) => x.timabil_fra)).toEqual(["2026-04-01"]);
  });

  it("endurreiknar ekki launaskil sem búið er að skila þegar laun breytast", async () => {
    const fyrr = heimur({ stillingar: { greidir_laun: true, manadarlaun: 700000 } });
    await keyraSync(fyrr.deps);
    const april = fyrr.finna("laun", "2026-04-01");
    Object.assign(april, { stada: "skilad", samthykkt_at: "x", skilad_at: "y", samthykktar_tolur: { ...april.tolur } });
    const h = heimur({ skil: fyrr.db, stillingar: { greidir_laun: true, manadarlaun: 900000 } });
    await keyraSync(h.deps);
    expect(h.finna("laun", "2026-04-01").tolur.brutto).toBe(700000);
    expect(h.finna("laun", "2026-04-01").fravik).toEqual([]);
    expect(h.finna("laun", "2026-05-01").tolur.brutto).toBe(900000);
  });

  it("varar við óstaðfestum innskatti þegar kostnaður úr Payday er í tölunum", async () => {
    const h = heimur({ faerslur: marsApril });
    await keyraSync(h.deps);
    expect(h.finna("vsk", "2026-03-01").fravik.map((x) => x.kodi)).toContain("innskattur_ostadfestur");
    const an = heimur({ faerslur: sala("2026-03-15", 500000) });
    await keyraSync(an.deps);
    expect(an.finna("vsk", "2026-03-01").fravik.map((x) => x.kodi)).not.toContain("innskattur_ostadfestur");
  });

  it("varar við þegar velta í ársskilum fer yfir veltumörk", async () => {
    const h = heimur({ idag: "2026-09-10", stillingar: { vsk_tidni: "arsskil" }, faerslur: sala("2026-06-01", 4200000) });
    await keyraSync(h.deps);
    const ar = h.finna("vsk", "2026-01-01");
    expect(ar.timabil_til).toBe("2026-12-31");
    expect(ar.fravik.map((x) => x.kodi)).toContain("arsskil_yfir_morkum");
  });
});
