import type { Faersla } from "./utreikningur.ts";

// deno-lint-ignore no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Hlutur = any;

/**
 * Vörpun kostnaðar er byggð á skjölun Payday, ekki raunverulegu svari (enginn kostnaður var skráður við smíði).
 * Þar til hún hefur verið borin saman við raunverulegan kostnað fá vsk-skil með innskatti viðvörun.
 */
export const KOSTNADARVORPUN_STADFEST = false;

const dags = (x: unknown): string => String(x).slice(0, 10);

function flokkurFyrirThrep(prosenta: number): Faersla["flokkur"] {
  if (prosenta === 24) return "sala_24";
  if (prosenta === 11) return "sala_11";
  return "sala_0";
}

function faerslurReiknings(r: Hlutur, dagur: string, formerki: 1 | -1): Faersla[] {
  const nettó = Number(r.amountExcludingVat) || 0;
  const vsk = Number(r.amountVat) || 0;
  const linur: Hlutur[] = Array.isArray(r.lines) ? r.lines : [];
  const ut: Faersla[] = [];
  const sala = (flokkur: Faersla["flokkur"], upphaed: number) =>
    ut.push({ dags: dagur, lykill: "sala", flokkur, upphaed: formerki * upphaed, fylgiskjal: true });

  const linuNetto = linur.map((l) =>
    (Number(l.quantity) || 0) * (Number(l.unitPriceExcludingVat) || 0) * (1 - (Number(l.discountPercentage) || 0) / 100)
  );
  const samtals = linuNetto.reduce((s, x) => s + x, 0);

  if (linur.length === 0 || samtals === 0) {
    // Engar línur: reikningurinn er flokkaður eftir hlutfalli vsk af heild.
    const hlutfall = nettó === 0 ? 0 : Math.round((vsk / nettó) * 100);
    sala(flokkurFyrirThrep(hlutfall), nettó);
  } else {
    // Heildartölur reikningsins ráða; línurnar ákveða aðeins skiptingu á þrep.
    linur.forEach((l, i) => sala(flokkurFyrirThrep(Number(l.vatPercentage)), nettó * (linuNetto[i] / samtals)));
  }
  ut.push({ dags: dagur, lykill: "utskattur", flokkur: "utskattur", upphaed: formerki * vsk, fylgiskjal: true });
  return ut;
}

/** Vsk tilheyrir tímabili útgáfudags, óháð greiðslu. Kreditfærður reikningur dregst frá á kreditdegi. */
export function faerslurUrReikningum(invoices: Hlutur[]): Faersla[] {
  const ut: Faersla[] = [];
  for (const r of invoices) {
    if (r.status === "DRAFT" || r.status === "CANCELLED" || r.cancelledDate) continue;
    ut.push(...faerslurReiknings(r, dags(r.invoiceDate), 1));
    if (r.creditDate) ut.push(...faerslurReiknings(r, dags(r.creditDate), -1));
  }
  return ut;
}

export function faerslurUrKostnadi(expenses: Hlutur[]): Faersla[] {
  const ut: Faersla[] = [];
  for (const k of expenses) {
    if (k.status === "DRAFT" || k.deductible === false) continue;
    const vsk = Number(k.amountVat) || 0;
    if (vsk === 0) continue;
    ut.push({ dags: dags(k.date), lykill: "kostnadur", flokkur: "innskattur", upphaed: vsk, fylgiskjal: Boolean(k.voucher) });
  }
  return ut;
}

export function innanTimabils(f: Faersla[], fra: string, til: string): Faersla[] {
  return f.filter((x) => x.dags >= fra && x.dags <= til);
}
