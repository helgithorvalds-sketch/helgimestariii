import type { Fasi, Timar } from "./api";

/** 42500 → "42.500" */
export const kr = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const DAGAR = ["sun.", "mán.", "þri.", "mið.", "fim.", "fös.", "lau."];
const DAGAR_LANGIR = ["sunnudag", "mánudag", "þriðjudag", "miðvikudag", "fimmtudag", "föstudag", "laugardag"];
const MANUDIR = ["jan.", "feb.", "mars", "apr.", "maí", "júní", "júlí", "ág.", "sept.", "okt.", "nóv.", "des."];
const tveir = (n: number) => String(n).padStart(2, "0");

// Ísland er á UTC allt árið, svo allir sjá íslenskan tíma óháð stillingum tækisins.
/** "mán. 7. des. kl. 09:00" */
export function dagsetning(iso: string): string {
  const d = new Date(iso);
  return `${DAGAR[d.getUTCDay()]} ${d.getUTCDate()}. ${MANUDIR[d.getUTCMonth()]} kl. ${tveir(d.getUTCHours())}:${tveir(d.getUTCMinutes())}`;
}

/** "mánudag 7. des. kl. 09:00" */
export function dagsetningLong(iso: string): string {
  const d = new Date(iso);
  return `${DAGAR_LANGIR[d.getUTCDay()]} ${d.getUTCDate()}. ${MANUDIR[d.getUTCMonth()]} kl. ${tveir(d.getUTCHours())}:${tveir(d.getUTCMinutes())}`;
}

/** "7. des." */
export function dagur(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()}. ${MANUDIR[d.getUTCMonth()]}`;
}

/** "7. des. 09:14" fyrir boðsögu */
export function timastimpill(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()}. ${MANUDIR[d.getUTCMonth()]} ${tveir(d.getUTCHours())}:${tveir(d.getUTCMinutes())}`;
}

export interface Nidurtalning {
  d: number;
  h: string;
  m: string;
  s: string;
  buid: boolean;
}

export function nidurtalning(til: string, nu: number): Nidurtalning {
  const ms = Math.max(0, new Date(til).getTime() - nu);
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: tveir(Math.floor((s % 86400) / 3600)),
    m: tveir(Math.floor((s % 3600) / 60)),
    s: tveir(s % 60),
    buid: ms === 0,
  };
}

export const FASAR: { fasi: Exclude<Fasi, "buid">; nafn: string; hvad: string }[] = [
  { fasi: "forskodun", nafn: "Forskoðun", hvad: "Flokkarnir sjást, verðin ekki" },
  { fasi: "opid", nafn: "Opið uppboð", hvad: "Hæsta boð sést og hækkar" },
  { fasi: "lokad", nafn: "Lokuð boð", hvad: "Verð falin, boðið blint" },
  { fasi: "lokasprettur", nafn: "Lokasprettur", hvad: "Verðin birtast aftur" },
];

/** Hvenær næsta breyting verður og hvað hún heitir, fyrir niðurtalninguna. */
export function naest(fasi: Fasi, t: Timar): { til: string; texti: string } | null {
  switch (fasi) {
    case "forskodun":
      return { til: t.verd_birtast, texti: "Verð birtast eftir" };
    case "opid":
      return { til: t.verd_hverfa, texti: "Verð hverfa eftir" };
    case "lokad":
      return { til: t.verd_aftur, texti: "Verð birtast aftur eftir" };
    case "lokasprettur":
      return { til: t.lokar, texti: "Uppboði lýkur eftir" };
    default:
      return null;
  }
}

export function fasabil(fasi: Fasi, t: Timar): string {
  switch (fasi) {
    case "forskodun":
      return `til ${dagur(t.verd_birtast)}`;
    case "opid":
      return `${dagur(t.verd_birtast)} til ${dagur(t.verd_hverfa)}`;
    case "lokad":
      return `${dagur(t.verd_hverfa)} til ${dagur(t.verd_aftur)}`;
    case "lokasprettur":
      return `${dagur(t.verd_aftur)} til ${dagur(t.lokar)}`;
    default:
      return "";
  }
}

export function ahugatexti(n: number, minn: boolean): string {
  if (n === 0) return "Enginn hefur skráð áhuga";
  if (n === 1) return minn ? "Þið eruð ein um flokkinn" : "1 fyrirtæki hefur áhuga";
  return minn ? `${n} fyrirtæki hafa áhuga, þið meðtalin` : `${n} fyrirtæki hafa áhuga`;
}
