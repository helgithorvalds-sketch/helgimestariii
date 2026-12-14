// Dagsetningar eru alltaf strengir á forminu YYYY-MM-DD. Reiknað í UTC svo tímabelti skipti ekki máli.

const DAGUR_MS = 86_400_000;

export function fraStreng(d: string): Date {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd));
}

export function iStreng(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function baetaVidDogum(d: string, dagar: number): string {
  return iStreng(new Date(fraStreng(d).getTime() + dagar * DAGUR_MS));
}

export function dagarMilli(fra: string, til: string): number {
  return Math.round((fraStreng(til).getTime() - fraStreng(fra).getTime()) / DAGUR_MS);
}

/** Páskadagur (gregoríska reiknireglan). */
function paskadagur(ar: number): string {
  const a = ar % 19, b = Math.floor(ar / 100), c = ar % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const man = Math.floor((h + l - 7 * m + 114) / 31), dag = ((h + l - 7 * m + 114) % 31) + 1;
  return iStreng(new Date(Date.UTC(ar, man - 1, dag)));
}

function fyrstiVikudagurFra(d: string, vikudagur: number): string {
  let x = d;
  while (fraStreng(x).getUTCDay() !== vikudagur) x = baetaVidDogum(x, 1);
  return x;
}

// Frídagur verslunarmanna færir gjalddaga: skattadagatöl 2019 og 2024 sýna 6. ágúst þegar 5. ágúst var sá mánudagur.
function fridagarArs(ar: number): Set<string> {
  const p = paskadagur(ar);
  return new Set([
    `${ar}-01-01`,
    baetaVidDogum(p, -3), // skírdagur
    baetaVidDogum(p, -2), // föstudagurinn langi
    p,
    baetaVidDogum(p, 1), // annar í páskum
    fyrstiVikudagurFra(`${ar}-04-19`, 4), // sumardagurinn fyrsti
    `${ar}-05-01`,
    baetaVidDogum(p, 39), // uppstigningardagur
    baetaVidDogum(p, 50), // annar í hvítasunnu
    `${ar}-06-17`,
    fyrstiVikudagurFra(`${ar}-08-01`, 1), // frídagur verslunarmanna
    `${ar}-12-25`,
    `${ar}-12-26`,
  ]);
}

export function erFridagur(d: string): boolean {
  const vikudagur = fraStreng(d).getUTCDay();
  if (vikudagur === 0 || vikudagur === 6) return true;
  return fridagarArs(Number(d.slice(0, 4))).has(d);
}

export function naestiVirkiDagur(d: string): string {
  let x = d;
  while (erFridagur(x)) x = baetaVidDogum(x, 1);
  return x;
}

/** Eindagi: tiltekinn dagur mánaðar, N mánuðum eftir mánuðinn sem tímabilinu lýkur í, færður á næsta virka dag. */
export function eindagiEftirTimabil(timabilTil: string, regla: { dagur: number; manudir_eftir: number }): string {
  const t = fraStreng(timabilTil);
  const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + regla.manudir_eftir, regla.dagur));
  return naestiVirkiDagur(iStreng(d));
}
