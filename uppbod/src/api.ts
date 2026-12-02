export type Fasi = "forskodun" | "opid" | "lokad" | "lokasprettur" | "buid";

export interface Timar {
  verd_birtast: string;
  verd_hverfa: string;
  verd_aftur: string;
  lokar: string;
}

export interface Bod {
  upphaed: number;
  timi: string;
  eg: boolean;
  bjodandi: number;
}

export interface Flokkur {
  id: number;
  /** Númer kaflans sem flokkurinn er í. */
  kafli: number;
  hluti: string;
  nafn: string;
  lysing: string;
  fasi: Fasi;
  lokar: string;
  passar: boolean;
  ahugi: boolean;
  ahugasamir: number;
  byrjunarverd: number | null;
  haesta: number | null;
  fjoldi_boda: number | null;
  mitt: number | null;
  /** Satt ef kaflaboð stendur yfir þessum flokki (falið í forskoðun og lokuðum fasa). */
  kafli_heldur: boolean | null;
  stada: "leidir" | "undir" | null;
  /** Af hverju fyrirtækið er undir: annað fyrirtæki á allan kaflann, eða hærra boð í flokkinn. */
  astaeda: "kafli" | "bod" | null;
  lagmark: number | null;
  saga: Bod[];
}

/** Kafli bókarinnar: það sem ein tegund fyrirtækis selur. Hægt er að bjóða í alla flokka hans í einu. */
export interface Kafli {
  rod: number;
  nafn: string;
  /** Ósatt fyrir hóp stakra flokka sem eiga ekki saman: þar er ekki boðið í heild. */
  heild: boolean;
  fjoldi: number;
  fasi: Fasi;
  lokar: string;
  /** Lægsta kaflaboð áður en nokkuð er boðið. */
  byrjunarverd: number | null;
  /** Það sem kostar núna að taka kaflann: byrjunarverðið, en aldrei minna en flokkaboðin samanlagt. */
  kaflaverd: number | null;
  /** Hæsta kaflaboð. */
  haesta: number | null;
  /** Samanlögð hæstu boð í flokka kaflans. */
  flokkabod: number | null;
  /** Satt ef kaflaboðið stendur: jafnt eða hærra en flokkaboðin samanlagt. */
  heldur: boolean | null;
  mitt: number | null;
  stada: "leidir" | "undir" | null;
  lagmark: number | null;
  saga: Bod[];
}

export interface Stada {
  fyrirtaeki: { nafn: string; stadfest: boolean };
  nu: string;
  fasi: Fasi;
  timar: Timar;
  sidu_verd: number;
  lagmarks_haekkun: number;
  kaflar: Kafli[];
  flokkar: Flokkur[];
}

export interface Inngangur {
  nu: string;
  fasi: Fasi;
  timar: Timar;
  fjoldi_flokka: number;
  fjoldi_ahugasamra: number;
  hlutar: { nafn: string; fjoldi: number }[];
  sidur: number[];
}

export interface Stjorn {
  nu: string;
  fasi: Fasi;
  timar: Timar;
  sidu_verd: number;
  samtals: {
    fyrirtaeki: number;
    inni: number;
    stadfest: number;
    med_ahuga: number;
    bjodendur: number;
    bod: number;
    kaflabod: number;
    einkarettur: number;
    sidur: number;
    postur_bidur: number;
  };
  kaflar: {
    rod: number;
    nafn: string;
    heild: boolean;
    fjoldi: number;
    byrjunarverd: number;
    kaflaverd: number;
    flokkabod: number;
    heldur: boolean;
    bod: { nafn: string; upphaed: number; timi: string; fasi: Fasi }[];
  }[];
  flokkar: {
    id: number;
    kafli: number;
    hluti: string;
    nafn: string;
    byrjunarverd: number;
    lokar: string;
    ahugasamir: { nafn: string; heimild: string | null; timi: string | null; stadfest: boolean }[];
    bod: { nafn: string; upphaed: number; timi: string; fasi: Fasi }[];
  }[];
  fyrirtaeki: {
    id: string;
    nafn: string;
    netfang: string | null;
    simi: string | null;
    tengilidur: string | null;
    kodi: string;
    stadfest: string | null;
    sidast_inni: string | null;
    passar: number;
    ahugi: number;
    bod: number;
  }[];
  umsoknir: {
    id: number;
    nafn: string;
    netfang: string;
    simi: string | null;
    skilabod: string | null;
    timi: string;
    afgreitt: string | null;
  }[];
}

/** Villa úr uppboðinu: `kodi` er vélrænt heiti, `message` er textinn sem notandinn sér. */
export class Villa extends Error {
  constructor(
    public kodi: string,
    public detail = "",
  ) {
    super(villutexti(kodi, detail));
  }
}

function villutexti(kodi: string, detail: string): string {
  switch (kodi) {
    case "olykill":
      return "Innskráningin er ekki lengur gild. Sláið kóðann inn aftur.";
    case "okodi":
      return "Þessi kóði finnst ekki. Athugið að hann er átta stafir, til dæmis K7QF-2MXD.";
    case "kafli_ekki_til":
      return "Þessi kafli finnst ekki.";
    case "kafli_ekki_i_bodi":
      return "Ekki er boðið í þennan hóp í heild. Bjóðið í staka flokka.";
    case "ostadfest":
      return "Staðfestu flokkana þína áður en þú býður.";
    case "ekki_hafid":
      return "Uppboðið er ekki hafið.";
    case "lokid":
      return "Þessum flokki er lokið.";
    case "ogild_upphaed":
      return "Boð þarf að vera í heilum 500 krónum.";
    case "of_hatt":
      return "Þetta er óvenju há upphæð. Athugaðu hvort aukanúll hafi slæðst með.";
    case "of_lagt":
      return detail
        ? `Annað boð barst á undan. Lægsta mögulega boð er nú ${Number(detail).toLocaleString("de-DE")} kr.`
        : "Boðið er of lágt.";
    case "bod_til":
      return "Ekki er hægt að afskrá áhuga á flokki sem þið hafið boðið í, hvorki beint né með kaflaboði.";
    case "flokkur_ekki_til":
      return "Þessi flokkur finnst ekki.";
    case "ogilt":
      return "Fylltu út nafn fyrirtækis og gilt netfang.";
    case "of_margar":
      return "Of margar umsóknir í bili. Reyndu aftur eftir klukkustund.";
    case "netfang_til":
      return "Þetta netfang er þegar á skrá.";
    default:
      return "Náði ekki sambandi. Athugaðu netið og reyndu aftur.";
  }
}

export const DEMO = import.meta.env.MODE === "demo";
const BASE = (import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/$/, "");
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "";

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  // Skilyrðið er skrifað út hér svo sýnishornið (og gögnin þess) lendi aldrei í raunútgáfunni.
  if (import.meta.env.MODE === "demo") {
    try {
      const { demoRpc } = await import("./demo");
      return (await demoRpc(fn, args)) as T;
    } catch (e) {
      const v = e as { kodi?: string; detail?: string };
      throw new Villa(v.kodi ?? "samband", v.detail ?? "");
    }
  }
  let res: Response;
  try {
    res = await fetch(`${BASE}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(KEY ? { apikey: KEY, Authorization: `Bearer ${KEY}` } : {}),
      },
      body: JSON.stringify(args),
    });
  } catch {
    throw new Villa("samband");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const m = /^UPPBOD:(\w+)/.exec(body?.message ?? "");
    throw new Villa(m ? m[1] : "samband", body?.details ?? "");
  }
  return body as T;
}

export const api = {
  inngangur: () => rpc<Inngangur>("uppbod_inngangur"),
  innskra: (kodi: string) => rpc<{ lykill: string; nafn: string }>("uppbod_innskra", { p_kodi: kodi }),
  stada: (lykill: string) => rpc<Stada>("uppbod_stada", { p_lykill: lykill }),
  stadfesta: (lykill: string, flokkar: number[]) =>
    rpc<Stada>("uppbod_stadfesta", { p_lykill: lykill, p_flokkar: flokkar }),
  ahugi: (lykill: string, flokkur: number, ahugi: boolean) =>
    rpc<Stada>("uppbod_ahugi", { p_lykill: lykill, p_flokkur: flokkur, p_ahugi: ahugi }),
  bjoda: (lykill: string, flokkur: number, upphaed: number) =>
    rpc<Stada>("uppbod_bjoda", { p_lykill: lykill, p_flokkur: flokkur, p_upphaed: upphaed }),
  bjodaKafla: (lykill: string, kafli: number, upphaed: number) =>
    rpc<Stada>("uppbod_bjoda_kafla", { p_lykill: lykill, p_kafli: kafli, p_upphaed: upphaed }),
  tyndurHlekkur: (netfang: string) => rpc<boolean>("uppbod_tyndur_hlekkur", { p_netfang: netfang }),
  umsokn: (nafn: string, netfang: string, simi: string, skilabod: string) =>
    rpc<boolean>("uppbod_umsokn", { p_nafn: nafn, p_netfang: netfang, p_simi: simi, p_skilabod: skilabod }),
  stjorn: (lykill: string) => rpc<Stjorn>("uppbod_stjorn", { p_lykill: lykill }),
  umsoknAfgreidd: (lykill: string, id: number) =>
    rpc<boolean>("uppbod_stjorn_umsokn_afgreidd", { p_lykill: lykill, p_id: id }),
};
