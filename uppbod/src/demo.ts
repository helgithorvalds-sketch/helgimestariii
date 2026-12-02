// Sýnishornshamur: sömu reglur og gagnagrunnurinn, en allt í minni vafrans og með gervifyrirtækjum.
// Notað til að skoða útlit og flæði. Ekkert sem gerist hér er vistað eða sent neitt.
import type { Bod, Fasi, Flokkur, Inngangur, Kafli, Stada, Timar } from "./api";

interface GrunnKafli {
  rod: number;
  nafn: string;
  heild: boolean;
  byrjunarverd: number | null;
}
interface GrunnFlokkur {
  id: number;
  kafli: number;
  nafn: string;
  lysing: string;
  byrjunarverd: number;
}
interface Grunnur {
  kaflar: GrunnKafli[];
  flokkar: GrunnFlokkur[];
}

// Raunverulegu kaflarnir og flokkarnir eru í src/demo-data.json, sem er ekki í git. Án hennar er notað lítið dæmi.
const skrar = import.meta.glob<{ default: Grunnur }>("./demo-data.json", { eager: true });
const DAEMI: Grunnur = {
  kaflar: [
    { rod: 1, nafn: "Barnavöruverslanir", heild: true, byrjunarverd: 50000 },
    { rod: 2, nafn: "Svefn", heild: true, byrjunarverd: 35000 },
    { rod: 3, nafn: "Stakir flokkar", heild: false, byrjunarverd: null },
  ],
  flokkar: [
    { id: 1, kafli: 1, nafn: "Barnavagnar og kerrur", lysing: "Stærstu kaupin fyrir fæðingu", byrjunarverd: 40000 },
    { id: 2, kafli: 1, nafn: "Bílstólar", lysing: "Ungbarnastóll heim af spítalanum", byrjunarverd: 40000 },
    { id: 3, kafli: 1, nafn: "Burðarpokar og burðarsjöl", lysing: "Bera barnið með frjálsar hendur", byrjunarverd: 15000 },
    { id: 4, kafli: 2, nafn: "Svefnráðgjöf", lysing: "Barnið sefur illa", byrjunarverd: 15000 },
    { id: 5, kafli: 2, nafn: "Barnarúm og vöggur", lysing: "Hvar á barnið að sofa", byrjunarverd: 30000 },
    { id: 6, kafli: 3, nafn: "Útifatnaður og ull", lysing: "Kuldagallar og pollagallar", byrjunarverd: 40000 },
  ],
};
const G: Grunnur = Object.values(skrar)[0]?.default ?? DAEMI;

const SKREF = 2500;
const SIDA = 48000;
const KLST = 3600_000;
const DAGUR = 24 * KLST;

interface DemoBod {
  hvad: number; // númer flokks eða kafla
  hver: number; // 0 = ég, 1.. = keppinautar
  upphaed: number;
  timi: number;
}

let fasi: Fasi = "opid";
let timar: Timar = reiknaTima("opid");
let stadfest = false;
const boddin: DemoBod[] = []; // flokkaboð
const kaflabod: DemoBod[] = []; // kaflaboð
const minnAhugi = new Set<number>();
const passar = new Set<number>();
const adrir = new Map<number, number>(); // fjöldi annarra fyrirtækja með áhuga á flokki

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
  const minnKafli = (G.kaflar.find((k) => /Barnavöruverslanir/.test(k.nafn)) ?? G.kaflar[0]).rod;
  const n = Date.now();
  for (const g of G.flokkar) {
    if (g.kafli === minnKafli || slembi(g.id + 3) > 0.93) passar.add(g.id);
    adrir.set(g.id, slembi(g.id) > 0.3 ? Math.floor(slembi(g.id + 11) * 5) : 0);
    // Keppinautar hafa þegar boðið í hluta flokkanna, svo opna uppboðið sé ekki tómt.
    const fjoldi = adrir.get(g.id) ?? 0;
    if (fjoldi === 0 || slembi(g.id + 29) < 0.45) continue;
    let upphaed = g.byrjunarverd;
    const umferdir = 1 + Math.floor(slembi(g.id + 41) * 3);
    for (let i = 0; i < umferdir; i++) {
      boddin.push({ hvad: g.id, hver: 1 + (i % Math.max(1, Math.min(fjoldi, 2))), upphaed, timi: n - (umferdir - i) * 5 * KLST - g.id * 60_000 });
      upphaed += SKREF * (1 + Math.floor(slembi(g.id + i) * 2));
    }
  }
}

const synilegt = () => fasi === "opid" || fasi === "lokasprettur" || fasi === "buid";
const haest = (listi: DemoBod[], hvad: number) =>
  listi.filter((b) => b.hvad === hvad).sort((a, b) => b.upphaed - a.upphaed || a.timi - b.timi)[0] as DemoBod | undefined;
const mittHaesta = (listi: DemoBod[], hvad: number) => {
  const min = listi.filter((b) => b.hvad === hvad && b.hver === 0);
  return min.length ? Math.max(...min.map((b) => b.upphaed)) : null;
};

/** Sama og uppbod._kaflastada í gagnagrunninum. */
function kaflastada(rod: number) {
  const k = G.kaflar.find((x) => x.rod === rod)!;
  const fl = G.flokkar.filter((f) => f.kafli === rod);
  const byrjunarverd = k.byrjunarverd ?? 0;
  const flokkabod = fl.reduce((s, f) => s + (haest(boddin, f.id)?.upphaed ?? 0), 0);
  const t = haest(kaflabod, rod);
  return {
    byrjunarverd,
    flokkabod,
    toppur: t?.upphaed ?? null,
    toppurHver: t?.hver ?? null,
    // Kaflinn kostar byrjunarverðið, en aldrei minna en flokkaboðin samanlagt að viðbættri lágmarkshækkun.
    kaflaverd: Math.max(byrjunarverd, flokkabod + SKREF),
    heldur: !!t && t.upphaed >= flokkabod,
  };
}

function saga(listi: DemoBod[], hvad: number): Bod[] {
  const oll = listi.filter((b) => b.hvad === hvad);
  // Bjóðendur eru númeraðir í þeirri röð sem þeir buðu fyrst, eins og í gagnagrunninum.
  const rod: number[] = [];
  for (const b of [...oll].sort((a, b) => a.timi - b.timi)) if (!rod.includes(b.hver)) rod.push(b.hver);
  const synd = synilegt() ? oll : fasi === "lokad" ? oll.filter((b) => b.hver === 0) : [];
  return synd
    .sort((a, b) => b.timi - a.timi)
    .slice(0, 15)
    .map((b) => ({ upphaed: b.upphaed, timi: new Date(b.timi).toISOString(), eg: b.hver === 0, bjodandi: rod.indexOf(b.hver) + 1 }));
}

function kafli(k: GrunnKafli): Kafli {
  const st = kaflastada(k.rod);
  const syn = synilegt();
  const mitt = mittHaesta(kaflabod, k.rod);
  const egA = st.heldur && st.toppurHver === 0;
  let lagmark: number | null = null;
  if (!k.heild) lagmark = null;
  else if (fasi === "lokad") lagmark = Math.max(st.byrjunarverd, mitt === null ? 0 : mitt + SKREF);
  else if (fasi === "opid" || fasi === "lokasprettur") lagmark = egA ? st.toppur! + SKREF : Math.max(st.kaflaverd, st.toppur === null ? 0 : st.toppur + SKREF);
  return {
    rod: k.rod,
    nafn: k.nafn,
    heild: k.heild,
    fjoldi: G.flokkar.filter((f) => f.kafli === k.rod).length,
    fasi,
    lokar: timar.lokar,
    byrjunarverd: fasi === "forskodun" || !k.heild ? null : st.byrjunarverd,
    kaflaverd: syn && k.heild ? st.kaflaverd : null,
    haesta: syn ? st.toppur : null,
    flokkabod: syn ? st.flokkabod : null,
    heldur: syn ? st.heldur : null,
    mitt,
    stada: !syn || mitt === null ? null : egA ? "leidir" : "undir",
    lagmark,
    saga: saga(kaflabod, k.rod),
  };
}

function flokkur(g: GrunnFlokkur): Flokkur {
  const syn = synilegt();
  const st = kaflastada(g.kafli);
  const t = haest(boddin, g.id);
  const mitt = mittHaesta(boddin, g.id);
  const mittKafla = mittHaesta(kaflabod, g.kafli);
  const ahugi = minnAhugi.has(g.id);

  let stada: Flokkur["stada"] = null;
  if (syn) {
    if (st.heldur && st.toppurHver === 0) stada = "leidir";
    else if (st.heldur) stada = mitt !== null || mittKafla !== null ? "undir" : null;
    else if (mitt !== null) stada = t?.hver === 0 ? "leidir" : "undir";
  }

  let lagmark: number | null = null;
  if (fasi === "lokad") lagmark = Math.max(g.byrjunarverd, mitt === null ? 0 : mitt + SKREF);
  else if (fasi === "opid" || fasi === "lokasprettur") {
    if (!t) lagmark = g.byrjunarverd;
    else if (t.hver === 0) lagmark = (mitt ?? 0) + SKREF;
    else lagmark = t.upphaed + SKREF;
  }

  return {
    id: g.id,
    kafli: g.kafli,
    hluti: G.kaflar.find((k) => k.rod === g.kafli)!.nafn,
    nafn: g.nafn,
    lysing: g.lysing,
    fasi,
    lokar: timar.lokar,
    passar: passar.has(g.id),
    ahugi,
    ahugasamir: (adrir.get(g.id) ?? 0) + (ahugi ? 1 : 0),
    byrjunarverd: fasi === "forskodun" ? null : g.byrjunarverd,
    haesta: syn && t ? t.upphaed : null,
    fjoldi_boda: syn ? boddin.filter((b) => b.hvad === g.id).length : null,
    mitt,
    kafli_heldur: syn ? st.heldur : null,
    stada,
    astaeda: stada === "undir" ? (st.heldur ? "kafli" : "bod") : null,
    lagmark,
    saga: saga(boddin, g.id),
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
    kaflar: G.kaflar.map(kafli),
    flokkar: G.flokkar.map(flokkur),
  };
}

function villa(kodi: string, detail = ""): never {
  throw { kodi, detail };
}

function athugaBod(upphaed: number, lagmark: number | null, hamark: number) {
  if (!stadfest) villa("ostadfest");
  if (fasi === "forskodun") villa("ekki_hafid");
  if (fasi === "buid") villa("lokid");
  if (!Number.isInteger(upphaed) || upphaed <= 0 || upphaed % 500 !== 0) villa("ogild_upphaed");
  if (upphaed > hamark) villa("of_hatt");
  if (lagmark !== null && upphaed < lagmark) villa("of_lagt", String(lagmark));
}

function aBod(id: number): boolean {
  const g = G.flokkar.find((x) => x.id === id);
  return boddin.some((b) => b.hvad === id && b.hver === 0) || (!!g && kaflabod.some((b) => b.hvad === g.kafli && b.hver === 0));
}

function inngangur(): Inngangur {
  const syn = synilegt();
  return {
    nu: new Date().toISOString(),
    fasi,
    timar,
    fjoldi_flokka: G.flokkar.length,
    fjoldi_ahugasamra: 64,
    hlutar: G.kaflar.map((k) => ({ nafn: k.nafn, fjoldi: G.flokkar.filter((f) => f.kafli === k.rod).length })),
    sidur: G.flokkar.map((g) => (syn && (haest(boddin, g.id) || haest(kaflabod, g.kafli)) ? 2 : (adrir.get(g.id) ?? 0) > 0 ? 1 : 0)),
  };
}

export async function demoRpc(fn: string, a: Record<string, unknown>): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 220));
  switch (fn) {
    case "uppbod_inngangur":
      return inngangur();
    case "uppbod_innskra":
      // Í sýnishorninu gildir hvaða átta stafa kóði sem er.
      if (String(a.p_kodi ?? "").replace(/[^A-Za-z0-9]/g, "").length !== 8) villa("okodi");
      return { lykill: "synishorn", nafn: "Dæmi ehf." };
    case "uppbod_stada":
      return stada();
    case "uppbod_stadfesta": {
      const valdir = new Set(a.p_flokkar as number[]);
      for (const g of G.flokkar) {
        if (valdir.has(g.id)) minnAhugi.add(g.id);
        else if (!aBod(g.id)) minnAhugi.delete(g.id);
      }
      stadfest = true;
      return stada();
    }
    case "uppbod_ahugi": {
      const id = a.p_flokkur as number;
      if (a.p_ahugi) minnAhugi.add(id);
      else {
        if (aBod(id)) villa("bod_til");
        minnAhugi.delete(id);
      }
      return stada();
    }
    case "uppbod_bjoda": {
      const g = G.flokkar.find((x) => x.id === a.p_flokkur) ?? villa("flokkur_ekki_til");
      const upphaed = a.p_upphaed as number;
      athugaBod(upphaed, flokkur(g).lagmark, 2_000_000);
      boddin.push({ hvad: g.id, hver: 0, upphaed, timi: Date.now() });
      minnAhugi.add(g.id);
      return stada();
    }
    case "uppbod_bjoda_kafla": {
      const k = G.kaflar.find((x) => x.rod === a.p_kafli) ?? villa("kafli_ekki_til");
      if (!k.heild) villa("kafli_ekki_i_bodi");
      const upphaed = a.p_upphaed as number;
      athugaBod(upphaed, kafli(k).lagmark, 10_000_000);
      kaflabod.push({ hvad: k.rod, hver: 0, upphaed, timi: Date.now() });
      for (const g of G.flokkar) if (g.kafli === k.rod) minnAhugi.add(g.id);
      return stada();
    }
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
  },
  /** Keppinautur yfirbýður í flokki þar sem þið leiðið (eða í fyrsta flokknum ykkar). */
  keppinautur() {
    if (fasi === "forskodun" || fasi === "buid") return;
    const min = G.flokkar.filter((g) => minnAhugi.has(g.id));
    const g = min.find((x) => haest(boddin, x.id)?.hver === 0) ?? min[0] ?? G.flokkar[0];
    const t = haest(boddin, g.id);
    const upphaed = fasi === "lokad" ? g.byrjunarverd + SKREF * 3 : t ? t.upphaed + SKREF : g.byrjunarverd;
    boddin.push({ hvad: g.id, hver: t && t.hver !== 0 ? t.hver : 1, upphaed, timi: Date.now() });
    if ((adrir.get(g.id) ?? 0) === 0) adrir.set(g.id, 1);
  },
  /** Keppinautur býður í heilan kafla: þann sem þið eigið boð í, annars fyrsta kaflann ykkar. */
  keppinauturKafli() {
    if (fasi === "forskodun" || fasi === "buid") return;
    const heilir = G.kaflar.filter((x) => x.heild);
    const minn = G.flokkar.find((g) => minnAhugi.has(g.id) && heilir.some((x) => x.rod === g.kafli))?.kafli ?? heilir[0].rod;
    const k = heilir.find((x) => kaflabod.some((b) => b.hvad === x.rod && b.hver === 0)) ?? heilir.find((x) => x.rod === minn)!;
    const st = kaflastada(k.rod);
    const upphaed = fasi === "lokad" ? st.byrjunarverd + SKREF * 2 : Math.max(st.kaflaverd, st.toppur === null ? 0 : st.toppur + SKREF);
    kaflabod.push({ hvad: k.rod, hver: 9, upphaed, timi: Date.now() });
  },
};

upphaf();
