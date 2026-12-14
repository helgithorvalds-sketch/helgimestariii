import { describe, it, expect, vi, beforeEach } from "vitest";

// Örlítill gagnagrunnur í minni með sömu keðjuköllum og supabase-js notar í þjónustunni.
const tafla: Record<string, Record<string, unknown>[]> = { skil: [], skil_stillingar: [] };
vi.mock("@/integrations/supabase/client", () => {
  const fyrirspurn = (nafn: string) => {
    const skilyrdi: [string, unknown][] = [];
    let uppfaersla: Record<string, unknown> | null = null;
    const q = {
      select: () => q,
      order: () => q,
      update: (u: Record<string, unknown>) => { uppfaersla = u; return q; },
      eq: (k: string, v: unknown) => { skilyrdi.push([k, v]); return q; },
      single: () => q.then((r: { data: unknown[] }) => ({ data: r.data[0] ?? null, error: null })),
      then: (res: (r: { data: Record<string, unknown>[]; error: null }) => unknown) => {
        const rodir = tafla[nafn].filter((r) => skilyrdi.every(([k, v]) => r[k] === v));
        if (uppfaersla) rodir.forEach((r) => Object.assign(r, uppfaersla));
        return Promise.resolve(res({ data: rodir, error: null }));
      },
    };
    return q;
  };
  return { supabase: { from: fyrirspurn } };
});

import { samthykkja, merkjaSkilad, afturkalla, saekjaSkil } from "@/services/skilService";

const rod = (stada: string, o: Record<string, unknown> = {}) => ({
  id: "a", tegund: "vsk", timabil_fra: "2026-01-01", timabil_til: "2026-02-28", eindagi: "2026-04-07", stada,
  tolur: { til_greidslu: 180000 }, fravik: [], samthykkt_at: null, samthykktar_tolur: null, skilad_at: null, ...o,
});

beforeEach(() => { tafla.skil = []; });

describe("skilService", () => {
  it("samþykkir skil sem eru tilbúin og geymir tölurnar sem voru samþykktar", async () => {
    tafla.skil = [rod("tilbuid")];
    await samthykkja("a");
    expect(tafla.skil[0].stada).toBe("samthykkt");
    expect(tafla.skil[0].samthykkt_at).toEqual(expect.any(String));
    expect(tafla.skil[0].samthykktar_tolur).toEqual({ til_greidslu: 180000 });
  });
  it("neitar að samþykkja ókláruð skil og skrifar ekkert", async () => {
    tafla.skil = [rod("oklarad")];
    await expect(samthykkja("a")).rejects.toThrow();
    expect(tafla.skil[0].stada).toBe("oklarad");
    expect(tafla.skil[0].samthykkt_at).toBeNull();
  });
  it("merkir aðeins samþykkt skil sem skilað", async () => {
    tafla.skil = [rod("tilbuid")];
    await expect(merkjaSkilad("a")).rejects.toThrow();
    expect(tafla.skil[0].stada).toBe("tilbuid");
    tafla.skil = [rod("samthykkt", { samthykkt_at: "2026-04-01T00:00:00Z" })];
    await merkjaSkilad("a");
    expect(tafla.skil[0].stada).toBe("skilad");
    expect(tafla.skil[0].skilad_at).toEqual(expect.any(String));
  });
  it("afturkallar samþykki en ekki skil sem búið er að skila", async () => {
    tafla.skil = [rod("samthykkt", { samthykkt_at: "2026-04-01T00:00:00Z" })];
    await afturkalla("a");
    expect(tafla.skil[0].stada).toBe("tilbuid");
    expect(tafla.skil[0].samthykkt_at).toBeNull();
    tafla.skil = [rod("skilad", { samthykkt_at: "x", skilad_at: "y" })];
    await expect(afturkalla("a")).rejects.toThrow();
    expect(tafla.skil[0].stada).toBe("skilad");
  });
  it("sækir skil", async () => {
    tafla.skil = [rod("tilbuid")];
    expect((await saekjaSkil()).length).toBe(1);
  });
});
