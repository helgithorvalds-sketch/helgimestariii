// Sýnishornshamur: sömu reglur og gagnagrunnurinn, en allt í minni vafrans og með gervifyrirtækjum.
// Notað til að skoða útlit og flæði. Ekkert sem gerist hér er vistað eða sent neitt.
import type { Bod, Fasi, Flokkur, Inngangur, Stada, Timar } from "./api";

interface Grunnur {
  id: number;
  hluti: string;
  nafn: string;
  lysing: string;
  byrjunarverd: number;
}

// Raunverulegu flokkarnir eru í src/demo-data.json, sem er ekki í git. Án hennar er notað lítið dæmi.
const skrar = import.meta.glob<{ default: Grunnur[] }>("./demo-data.json", { eager: true });
const DAEMI: Grunnur[] = [
  { id: 1, hluti: "Vagnar og bílstólar", nafn: "Barnavagnar og kerrur", lysing: "Stærstu kaupin fyrir fæðingu", byrjunarverd: 40000 },
  { id: 2, hluti: "Vagnar og bílstólar", nafn: "Bílstólar", lysing: "Ungbarnastóll heim af spítalanum", byrjunarverd: 40000 },
  { id: 3, hluti: "Vagnar og bílstólar", nafn: "Burðarpokar og burðarsjöl", lysing: "Bera barnið með frjálsar hendur", byrjunarverd: 15000 },
  { id: 4, hluti: "Svefn", nafn: "Svefnráðgjöf", lysing: "Barnið sefur illa", byrjunarverd: 15000 },
  { id: 5, hluti: "Svefn", nafn: "Barnarúm og vöggur", lysing: "Hvar á barnið að sofa", byrjunarverd: 30000 },
  { id: 6, hluti: "Föt", nafn: "Útifatnaður og ull", lysing: "Kuldagallar og pollagallar", byrjunarverd: 40000 },
];
const GRUNNUR: Grunnur[] = Object.values(skrar)[0]?.default ?? DAEMI;

const SKREF = 2500;
const SIDA = 48000;
const KLST = 3600_000;
const DAGUR = 24 * KLST;

interface DemoBod {
  flokkur: number;
  hver: number; // 0 = ég, 1.. = keppinautar
  upphaed: number;
  timi: number;
  fasi: Fasi;
}

let fasi: Fasi = "opid";
let timar: Timar = reiknaTima("opid");
let stadfest = false;
const boddin: DemoBod[] = [];
const minnAhugi = new Set<number>();
const passar = new Set<number>();
const adrir = new Map<number, number>(); // fjöldi annarra fyrirtækja með áhuga
const framlengt = new Map<number, number>();

// Fyrirsjáanlegar "tilviljanir" svo sýnishornið sé eins í hvert skipti.
function slembi(n: number): number {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function reiknaTima(f: Fasi): Timar {
  const n = Date.now();
  const iso = (ms: number) => new Date(ms).toISOString();
  const bil = { birtast: 0, hverfa: 0, aftur: 0, lokar: 0 };
  if (f === "forskodun") Object.assign(bil, { birtast: 5 * DAGUR + 7 * KLST, hverfa: 12 * DAGUR, aftur: 14 * DAGUR, lokar: 16 * DAGUR });
  if (f === "opid") Object.assign(bil, { birtast: -2 * DAGUR, hverfa: 4 * DAGUR + 3 * KLST, aftur: 6 * DAGUR, lokar: 8 * DAGUR });
  if (f === "lokad") Object.assign(bil, { birtast: -8 * DAGUR, hverfa: -1 * DAGUR, aftur: 1 * DAGUR + 5 * KLST, lokar: 3 * DAGUR });
  if (f === "lokasprettur") Object.assign(bil, { birtast: -10 * DAGUR, hverfa: -3 * DAGUR, aftur: -1 * DAGUR, lokar: 1 * DAGUR + 2 * KLST });
  if (f === "buid") Object.assign(bil, { birtast: -12 * DAGUR, hverfa: -5 * DAGUR, aftur: -3 * DAGUR, lokar: -1 * KLST });
  return { verd_birtast: iso(n + bil.birtast), verd_hverfa: iso(n + bil.hverfa), verd_aftur: iso(n + bil.aftur), lokar: iso(n + bil.lokar) };
}

function upphaf() {
  const fyrstiHluti = (GRUNNUR.find((g) => /agnar/.test(g.hluti)) ?? GRUNNUR[0]).hluti;
  for (const g of GRUNNUR) {
    if (g.hluti === fyrstiHluti || slembi(g.id + 3) > 0.93) passar.add(g.id);
    adrir.set(g.id, slembi(g.id) > 0.3 ? Math.floor(slembi(g.id + 11) * 5) : 0);
  }
  saBodum();
}

/** Keppinautar bjóða í hluta flokkanna, svo opna uppboðið sé ekki tómt þegar það er skoðað. */
function saBodum() {
  const n = Date.now();
  for (const g of GRUNNUR) {
    const fjoldi = adrir.get(g.id) ?? 0;
    if (fjoldi === 0 || slembi(g.id + 29) < 0.45) continue;
    let upphaed = g.byrjunarverd;
    const umferdir = 1 + Math.floor(slembi(g.id + 41) * 3);
    for (let i = 0; i < umferdir; i++) {
      boddin.push({ flokkur: g.id, hver: 1 + (i % Math.max(1, Math.min(fjoldi, 2))), upphaed, timi: n - (umferdir - i) * 5 * KLST - g.id * 60_000, fasi: "opid" });
      upphaed += SKREF * (1 + Math.floor(slembi(g.id + i) * 2));
    }
  }
}

function fasiFlokks(id: number): Fasi {
  if (fasi === "buid" && (framlengt.get(id) ?? 0) > Date.now()) return "lokasprettur";
  return fasi;
}

function topp(id: number): DemoBod | undefined {
  return boddin
    .filter((b) => b.flokkur === id)
    .sort((a, b) => b.upphaed - a.upphaed || a.timi - b.timi)[0];
}

function flokkur(g: Grunnur): Flokkur {
  const f = fasiFlokks(g.id);
  const synilegt = f === "opid" || f === "lokasprettur" || f === "buid";
  const oll = boddin.filter((b) => b.flokkur === g.id);
  const min = oll.filter((b) => b.hver === 0);
  const mitt = min.length ? Math.max(...min.map((b) => b.upphaed)) : null;
  const t = topp(g.id);
  const ahugi = minnAhugi.has(g.id);

  // Bjóðendur eru númeraðir í þeirri röð sem þeir buðu fyrst, eins og í gagnagrunninum.
  const rod: number[] = [];
  for (const b of [...oll].sort((a, b) => a.timi - b.timi)) if (!rod.includes(b.hver)) rod.push(b.hver);

  let lagmark: number | null = null;
  if (f === "lokad") lagmark = Math.max(g.byrjunarverd, mitt === null ? 0 : mitt + SKREF);
  else if (f === "opid" || f === "lokasprettur") {
    if (!t) lagmark = g.byrjunarverd;
    else if (t.hver === 0) lagmark = (mitt ?? 0) + SKREF;
    else lagmark = t.upphaed + SKREF;
  }

  const saga: Bod[] = (synilegt ? oll : f === "lokad" ? min : [])
    .sort((a, b) => b.timi - a.timi)
    .slice(0, 15)
    .map((b) => ({ upphaed: b.upphaed, timi: new Date(b.timi).toISOString(), eg: b.hver === 0, bjodandi: rod.indexOf(b.hver) + 1 }));

  return {
    id: g.id,
    hluti: g.hluti,
    nafn: g.nafn,
    lysing: g.lysing,
    fasi: f,
    lokar: new Date(Math.max(new Date(timar.lokar).getTime(), framlengt.get(g.id) ?? 0)).toISOString(),
    passar: passar.has(g.id),
    ahugi,
    ahugasamir: (adrir.get(g.id) ?? 0) + (ahugi ? 1 : 0),
    byrjunarverd: f === "forskodun" ? null : g.byrjunarverd,
    haesta: synilegt && t ? t.upphaed : null,
    fjoldi_boda: synilegt ? oll.length : null,
    mitt,
    stada: !synilegt || mitt === null ? null : t?.hver === 0 ? "leidir" : "undir",
    lagmark,
    saga,
  };
}

function stada(): Stada {
  return {
    fyrirtaeki: { nafn: "Dæmi ehf.", stadfest },
    nu: new Date().toISOString(),
    fasi,
    timar,
    sidu_verd: SIDA,
    lagmarks_haekkun: SKREF,
    flokkar: GRUNNUR.map(flokkur),
  };
}

function villa(kodi: string, detail = ""): never {
  throw { kodi, detail };
}

function bjoda(id: number, upphaed: number): Stada {
  const g = GRUNNUR.find((x) => x.id === id) ?? villa("flokkur_ekki_til");
  if (!stadfest) villa("ostadfest");
  const f = fasiFlokks(id);
  if (f === "forskodun") villa("ekki_hafid");
  if (f === "buid") villa("lokid");
  if (!Number.isInteger(upphaed) || upphaed <= 0 || upphaed % 500 !== 0) villa("ogild_upphaed");
  if (upphaed > 2_000_000) villa("of_hatt");
  const lagmark = flokkur(g).lagmark ?? g.byrjunarverd;
  if (upphaed < lagmark) villa("of_lagt", String(lagmark));
  boddin.push({ flokkur: id, hver: 0, upphaed, timi: Date.now(), fasi: f });
  minnAhugi.add(id);
  return stada();
}

function inngangur(): Inngangur {
  const hlutar: { nafn: string; fjoldi: number }[] = [];
  for (const g of GRUNNUR) {
    const h = hlutar.find((x) => x.nafn === g.hluti);
    if (h) h.fjoldi++;
    else hlutar.push({ nafn: g.hluti, fjoldi: 1 });
  }
  const synilegt = fasi === "opid" || fasi === "lokasprettur" || fasi === "buid";
  return {
    nu: new Date().toISOString(),
    fasi,
    timar,
    fjoldi_flokka: GRUNNUR.length,
    fjoldi_ahugasamra: 64,
    hlutar,
    sidur: GRUNNUR.map((g) => (synilegt && topp(g.id) ? 2 : (adrir.get(g.id) ?? 0) > 0 ? 1 : 0)),
  };
}

export async function demoRpc(fn: string, a: Record<string, unknown>): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 220));
  switch (fn) {
    case "uppbod_inngangur":
      return inngangur();
    case "uppbod_stada":
      return stada();
    case "uppbod_stadfesta": {
      const valdir = new Set(a.p_flokkar as number[]);
      for (const g of GRUNNUR) {
        const aBod = boddin.some((b) => b.flokkur === g.id && b.hver === 0);
        if (valdir.has(g.id)) minnAhugi.add(g.id);
        else if (!aBod) minnAhugi.delete(g.id);
      }
      stadfest = true;
      return stada();
    }
    case "uppbod_ahugi": {
      const id = a.p_flokkur as number;
      if (a.p_ahugi) minnAhugi.add(id);
      else {
        if (boddin.some((b) => b.flokkur === id && b.hver === 0)) villa("bod_til");
        minnAhugi.delete(id);
      }
      return stada();
    }
    case "uppbod_bjoda":
      return bjoda(a.p_flokkur as number, a.p_upphaed as number);
    case "uppbod_tyndur_hlekkur":
      return true;
    case "uppbod_umsokn":
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(a.p_netfang ?? "")) || String(a.p_nafn ?? "").trim().length < 2) villa("ogilt");
      return true;
    default:
      return villa("samband");
  }
}

/** Stjórntæki sýnishornsins: skipta um fasa og láta keppinaut bjóða. */
export const demo = {
  fasi: () => fasi,
  setFasi(f: Fasi) {
    fasi = f;
    timar = reiknaTima(f);
    framlengt.clear();
  },
  /** Keppinautur yfirbýður í flokki (eða í fyrsta flokknum þar sem þú leiðir). Skilar heiti flokksins. */
  keppinautur(id?: number): string | null {
    if (fasi === "forskodun" || fasi === "buid") return null;
    const min = GRUNNUR.filter((g) => minnAhugi.has(g.id));
    const g =
      GRUNNUR.find((x) => x.id === id) ??
      min.find((x) => topp(x.id)?.hver === 0) ??
      min[0] ??
      GRUNNUR[0];
    const t = topp(g.id);
    const upphaed = fasi === "lokad" ? g.byrjunarverd + SKREF * 3 : t ? t.upphaed + SKREF : g.byrjunarverd;
    boddin.push({ flokkur: g.id, hver: t && t.hver !== 0 ? t.hver : 1, upphaed, timi: Date.now(), fasi });
    if ((adrir.get(g.id) ?? 0) === 0) adrir.set(g.id, 1);
    return g.nafn;
  },
};

upphaf();
