// Hreinir útreikningar. Engar prósentur eru skrifaðar hér; þær koma úr skil_reglur.

export type Faersla = {
  dags: string;
  lykill: string;
  flokkur: "sala_24" | "sala_11" | "sala_0" | "utskattur" | "innskattur" | "laun" | "annad";
  upphaed: number;
  fylgiskjal: boolean;
};

export type VskTolur = {
  velta_24: number;
  velta_11: number;
  velta_0: number;
  utskattur: number;
  innskattur: number;
  til_greidslu: number;
};

export type LaunaTolur = {
  brutto: number;
  lifeyrir_launthega: number;
  stadgreidsla: number;
  utborgad: number;
  tryggingagjald: number;
  lifeyrir_launagreidanda: number;
  samtals_til_skattsins: number;
};

export type Fravik = {
  kodi:
    | "mikil_breyting"
    | "vantar_fylgiskjal"
    | "breytt_eftir_samthykki"
    | "utskattur_stemmir_ekki"
    | "vantar_laun"
    | "innskattur_ostadfestur"
    | "enginn_innskattur"
    | "breytt_eftir_skil"
    | "arsskil_yfir_morkum";
  lysing: string;
};

const kr = (x: number) => Math.round(x + Number.EPSILON);
const snid = (x: number) => kr(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export function vskTolur(f: Faersla[]): VskTolur {
  const summa = (flokkur: Faersla["flokkur"]) =>
    kr(f.filter((x) => x.flokkur === flokkur).reduce((s, x) => s + x.upphaed, 0));
  const utskattur = summa("utskattur");
  const innskattur = summa("innskattur");
  return {
    velta_24: summa("sala_24"),
    velta_11: summa("sala_11"),
    velta_0: summa("sala_0"),
    utskattur,
    innskattur,
    til_greidslu: utskattur - innskattur,
  };
}

export function launaTolur(
  brutto: number,
  reglur: {
    stadgreidsla: { threp: { ad: number | null; hlutfall: number }[]; personuafslattur: number };
    tryggingagjald: { hlutfall: number };
    lifeyrir: { launthegi: number; launagreidandi: number };
  },
): LaunaTolur {
  const lifeyrir_launthega = kr(brutto * reglur.lifeyrir.launthegi);
  const stofn = brutto - lifeyrir_launthega;

  let skattur = 0;
  let nedri = 0;
  for (const t of reglur.stadgreidsla.threp) {
    const efri = t.ad === null ? Infinity : t.ad;
    if (stofn > nedri) skattur += (Math.min(stofn, efri) - nedri) * t.hlutfall;
    nedri = efri;
  }
  const stadgreidsla = Math.max(0, kr(skattur - reglur.stadgreidsla.personuafslattur));

  const lifeyrir_launagreidanda = kr(brutto * reglur.lifeyrir.launagreidandi);
  const tryggingagjald = kr((brutto + lifeyrir_launagreidanda) * reglur.tryggingagjald.hlutfall);

  return {
    brutto,
    lifeyrir_launthega,
    stadgreidsla,
    utborgad: brutto - lifeyrir_launthega - stadgreidsla,
    tryggingagjald,
    lifeyrir_launagreidanda,
    samtals_til_skattsins: stadgreidsla + tryggingagjald,
  };
}

function eins(a: Record<string, number>, b: Record<string, number>): boolean {
  const lyklar = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of lyklar) if ((a[k] ?? 0) !== (b[k] ?? 0)) return false;
  return true;
}

export function tolurEins(a: Record<string, number> | null, b: Record<string, number> | null): boolean {
  return eins(a ?? {}, b ?? {});
}

export function finnaFravik(
  nu: Record<string, number>,
  fyrra: Record<string, number> | null,
  f: Faersla[],
  samthykktar: Record<string, number> | null,
  threp: { almennt: number; laegra: number } | null,
): Fravik[] {
  const ut: Fravik[] = [];
  const adal = "til_greidslu" in nu ? "til_greidslu" : "samtals_til_skattsins";

  if (samthykktar && !eins(nu, samthykktar)) {
    ut.push({
      kodi: "breytt_eftir_samthykki",
      lysing: `Tölur breyttust eftir að þú samþykktir (var ${snid(samthykktar[adal] ?? 0)} kr., er nú ${snid(nu[adal] ?? 0)} kr.).`,
    });
  }

  if (fyrra && adal in nu && adal in fyrra) {
    const munur = Math.abs(nu[adal] - fyrra[adal]);
    if (munur > 50000 && munur > Math.abs(fyrra[adal]) * 0.5) {
      ut.push({
        kodi: "mikil_breyting",
        lysing: `Mikil breyting frá síðasta tímabili (${snid(fyrra[adal])} kr. → ${snid(nu[adal])} kr.).`,
      });
    }
  }

  if (threp && "utskattur" in nu) {
    const aaetladur = (nu.velta_24 ?? 0) * threp.almennt + (nu.velta_11 ?? 0) * threp.laegra;
    if (Math.abs(aaetladur - nu.utskattur) > 10) {
      ut.push({
        kodi: "utskattur_stemmir_ekki",
        lysing: `Útskattur (${snid(nu.utskattur)} kr.) stemmir ekki við veltu (ætti að vera um ${snid(aaetladur)} kr.).`,
      });
    }
  }

  const anFylgiskjals = f.filter((x) => x.flokkur === "innskattur" && !x.fylgiskjal).length;
  if (anFylgiskjals > 0) {
    ut.push({ kodi: "vantar_fylgiskjal", lysing: `${anFylgiskjals} kostnaðarfærsla/-ur án fylgiskjals. Innskattur fæst ekki án löglegs reiknings.` });
  }

  const velta = (nu.velta_24 ?? 0) + (nu.velta_11 ?? 0);
  if ("innskattur" in nu && velta > 0 && nu.innskattur === 0) {
    ut.push({ kodi: "enginn_innskattur", lysing: "Enginn kostnaður með vsk er skráður á tímabilinu. Skráður rekstrarkostnaður lækkar greiðsluna." });
  }

  return ut;
}

/** Skilað er endanlegt. Samþykkt fellur aftur í „tilbúið" ef tölur breytast. */
export function naestaStada(nuverandi: string, tolurBreyttar: boolean): string {
  if (nuverandi === "skilad") return "skilad";
  if (nuverandi === "samthykkt" && !tolurBreyttar) return "samthykkt";
  return "tilbuid";
}
