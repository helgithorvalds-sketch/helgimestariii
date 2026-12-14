const GRUNNUR = "https://api.payday.is";
const A_SIDU = 100;

type FetchFn = (url: string | URL, init?: RequestInit) => Promise<Response>;

export class PaydayVilla extends Error {
  status: number;
  constructor(status: number, slod: string) {
    super(`Payday svaraði ${status} á ${slod}`);
    this.name = "PaydayVilla";
    this.status = status;
  }
}

export async function paydayToken(clientId: string, clientSecret: string, fetchFn: FetchFn = fetch): Promise<string> {
  const svar = await fetchFn(`${GRUNNUR}/auth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Api-Version": "alpha" },
    body: JSON.stringify({ clientId, clientSecret }),
  });
  if (!svar.ok) throw new PaydayVilla(svar.status, "/auth/token");
  const { accessToken } = await svar.json();
  if (!accessToken) throw new PaydayVilla(svar.status, "/auth/token");
  return accessToken;
}

/** Sækir allar blaðsíður. listKey er lykillinn sem geymir fylkið, eða null ef svarið er fylkið sjálft. */
export async function paydayAllt<T>(
  token: string,
  path: string,
  query: Record<string, string>,
  listKey: string | null,
  fetchFn: FetchFn = fetch,
): Promise<T[]> {
  const ut: T[] = [];
  let fyrriSida = "";
  for (let page = 1; page <= 500; page++) {
    const url = new URL(GRUNNUR + path);
    for (const [k, v] of Object.entries(query)) url.searchParams.set(k, v);
    url.searchParams.set("perpage", String(A_SIDU));
    url.searchParams.set("page", String(page));
    const svar = await fetchFn(url, { headers: { Authorization: `Bearer ${token}`, "Api-Version": "alpha" } });
    if (!svar.ok) throw new PaydayVilla(svar.status, path);
    const body = await svar.json();
    const listi: T[] = listKey ? body[listKey] : body;
    if (!Array.isArray(listi)) throw new PaydayVilla(svar.status, path);
    // Vörn gegn endapunkti sem hunsar blaðsíðunúmer: sama síða aftur myndi margfalda upphæðir.
    const thessiSida = JSON.stringify(listi);
    if (listi.length > 0 && thessiSida === fyrriSida) break;
    fyrriSida = thessiSida;
    ut.push(...listi);
    const sidur = listKey ? Number(body.pages) : NaN;
    if (Number.isFinite(sidur) ? page >= sidur : listi.length < A_SIDU) break;
  }
  return ut;
}
