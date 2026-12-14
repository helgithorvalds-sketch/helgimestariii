import { baetaVidDogum, eindagiEftirTimabil, fraStreng, iStreng, naestiVirkiDagur } from "./dagar.ts";

export type Regla = {
  tegund: string;
  lykill: string;
  // deno-lint-ignore no-explicit-any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  gildi: any;
  gildir_fra: string;
  gildir_til: string | null;
};

export type Stillingar = {
  rekstrarform: "ehf" | "einstaklingur";
  vsk_tidni: "tveggja_manada" | "arsskil";
  greidir_laun: boolean;
  manadarlaun: number | null;
};

export type SkilDrog = { tegund: string; timabil_fra: string; timabil_til: string; eindagi: string };

/** Reglan sem gildir á tilteknum degi, eða null. Aldrei er gripið til reglu frá öðru ári. */
// deno-lint-ignore no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function finnaReglu(reglur: Regla[], lykill: string, dags: string): any | null {
  const r = reglur.find((x) => x.lykill === lykill && x.gildir_fra <= dags && (x.gildir_til === null || dags <= x.gildir_til));
  return r ? r.gildi : null;
}

const dagur = (ar: number, man: number, d: number) => iStreng(new Date(Date.UTC(ar, man - 1, d)));
const sidastiDagur = (ar: number, man: number) => iStreng(new Date(Date.UTC(ar, man, 0)));

export function skilFramundan(idag: string, stillingar: Stillingar, reglur: Regla[], manudirFram = 4, dagarAftur = 60): SkilDrog[] {
  const fra = baetaVidDogum(idag, -dagarAftur);
  const t = fraStreng(idag);
  const til = iStreng(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + manudirFram, t.getUTCDate())));
  const ut: SkilDrog[] = [];
  const baeta = (tegund: string, timabil_fra: string, timabil_til: string, eindagi: string) => {
    if (eindagi >= fra && eindagi <= til) ut.push({ tegund, timabil_fra, timabil_til, eindagi });
  };

  for (let ar = t.getUTCFullYear() - 2; ar <= t.getUTCFullYear() + 1; ar++) {
    const arslok = dagur(ar, 12, 31);

    if (stillingar.vsk_tidni === "arsskil") {
      const r = finnaReglu(reglur, "vsk_arsskil", arslok);
      if (r) baeta("vsk", dagur(ar, 1, 1), arslok, naestiVirkiDagur(dagur(ar + 1, r.manudur, r.dagur)));
    } else {
      for (let m = 1; m <= 11; m += 2) {
        const lok = sidastiDagur(ar, m + 1);
        const r = finnaReglu(reglur, "vsk_gjalddagi", lok);
        if (r) baeta("vsk", dagur(ar, m, 1), lok, eindagiEftirTimabil(lok, r));
      }
    }

    if (stillingar.greidir_laun) {
      for (let m = 1; m <= 12; m++) {
        const lok = sidastiDagur(ar, m);
        const r = finnaReglu(reglur, "laun_eindagi", lok);
        if (r) baeta("laun", dagur(ar, m, 1), lok, eindagiEftirTimabil(lok, r));
      }
    }

    const arlegt = finnaReglu(reglur, "arlegt", arslok);
    if (arlegt) {
      const tegundir = stillingar.rekstrarform === "ehf"
        ? ["launamidar", "skattframtal", "arsreikningur"]
        : ["launamidar"];
      for (const tg of tegundir) {
        if (tg === "launamidar" && !stillingar.greidir_laun) continue;
        const d = arlegt[tg];
        if (d) baeta(tg, dagur(ar, 1, 1), arslok, naestiVirkiDagur(dagur(ar + 1, d.manudur, d.dagur)));
      }
    }
  }

  return ut.sort((a, b) => a.eindagi.localeCompare(b.eindagi) || a.tegund.localeCompare(b.tegund));
}
