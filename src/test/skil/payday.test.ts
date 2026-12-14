import { describe, it, expect } from "vitest";
import { faerslurUrReikningum, faerslurUrKostnadi, innanTimabils } from "../../../supabase/functions/_shared/skil/payday-map.ts";
import { paydayToken, paydayAllt, PaydayVilla } from "../../../supabase/functions/_shared/skil/payday.ts";
import { vskTolur } from "../../../supabase/functions/_shared/skil/utreikningur.ts";
import fixture from "./fixtures-payday-invoices.json";

const reikn = (o: Record<string, unknown>) => ({
  invoiceDate: "2026-11-10T00:00:00Z", status: "SENT", cancelledDate: null, creditDate: null,
  amountExcludingVat: 100000, amountVat: 24000,
  lines: [{ quantity: 1, unitPriceExcludingVat: 100000, vatPercentage: 24, discountPercentage: 0 }],
  ...o,
});

describe("faerslurUrReikningum", () => {
  it("reiknar vsk tímabils úr svari með sömu lögun og Payday skilar", () => {
    const f = innanTimabils(faerslurUrReikningum(fixture.invoices), "2026-11-01", "2026-12-31");
    expect(vskTolur(f)).toEqual({ velta_24: 200000, velta_11: 0, velta_0: 0, utskattur: 48000, innskattur: 0, til_greidslu: 48000 });
  });
  it("telur vsk á útgáfudegi óháð því hvort reikningur er greiddur", () => {
    const f = faerslurUrReikningum([reikn({ status: "SENT" }), reikn({ status: "PAID" })]);
    expect(vskTolur(f).utskattur).toBe(48000);
  });
  it("sleppir drögum og ógiltum reikningum", () => {
    expect(faerslurUrReikningum([reikn({ status: "DRAFT" }), reikn({ status: "CANCELLED" }), reikn({ cancelledDate: "2026-11-12T00:00:00Z" })])).toEqual([]);
  });
  it("dregur kreditfærðan reikning frá á kreditdegi", () => {
    const f = faerslurUrReikningum([reikn({ creditDate: "2027-01-15T00:00:00Z" })]);
    expect(vskTolur(innanTimabils(f, "2026-11-01", "2026-12-31")).utskattur).toBe(24000);
    expect(vskTolur(innanTimabils(f, "2027-01-01", "2027-02-28"))).toMatchObject({ velta_24: -100000, utskattur: -24000 });
  });
  it("skiptir blönduðum reikningi rétt á þrep", () => {
    const f = faerslurUrReikningum([reikn({
      amountExcludingVat: 300000, amountVat: 35000,
      lines: [
        { quantity: 1, unitPriceExcludingVat: 100000, vatPercentage: 24, discountPercentage: 0 },
        { quantity: 2, unitPriceExcludingVat: 50000, vatPercentage: 11, discountPercentage: 0 },
        { quantity: 1, unitPriceExcludingVat: 100000, vatPercentage: 0, discountPercentage: 0 },
      ],
    })]);
    expect(vskTolur(f)).toMatchObject({ velta_24: 100000, velta_11: 100000, velta_0: 100000, utskattur: 35000 });
  });
  it("notar heildartölur reiknings þegar línur vantar", () => {
    expect(vskTolur(faerslurUrReikningum([reikn({ lines: null })]))).toMatchObject({ velta_24: 100000, utskattur: 24000 });
  });
});

describe("faerslurUrKostnadi", () => {
  const k = (o: Record<string, unknown>) => ({ date: "2026-11-20T00:00:00Z", status: "PAID", deductible: true, amountVat: 2400, voucher: { id: "x" }, ...o });
  it("telur innskatt af frádráttarbærum kostnaði", () => {
    expect(vskTolur(faerslurUrKostnadi([k({})])).innskattur).toBe(2400);
  });
  it("sleppir drögum og ófrádráttarbærum kostnaði", () => {
    expect(faerslurUrKostnadi([k({ status: "DRAFT" }), k({ deductible: false })])).toEqual([]);
  });
  it("merkir kostnað án fylgiskjals", () => {
    expect(faerslurUrKostnadi([k({ voucher: null })])[0].fylgiskjal).toBe(false);
  });
});

describe("Payday-biðlari", () => {
  const svar = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
  it("sækir token með clientId og clientSecret", async () => {
    let sent: unknown;
    const token = await paydayToken("id", "leyndo", async (_u, init) => { sent = JSON.parse(String(init?.body)); return svar(200, { accessToken: "abc" }); });
    expect(token).toBe("abc");
    expect(sent).toEqual({ clientId: "id", clientSecret: "leyndo" });
  });
  it("kastar PaydayVilla með stöðukóða þegar innskráning mistekst", async () => {
    await expect(paydayToken("id", "x", async () => svar(401, { error: "invalid_client" }))).rejects.toMatchObject({ status: 401 });
  });
  it("fylgir blaðsíðum þar til allar eru sóttar", async () => {
    const sidur: string[] = [];
    const r = await paydayAllt<{ n: number }>("t", "/invoices/", { dateFrom: "2026-11-01" }, "invoices", async (u) => {
      const page = Number(new URL(String(u)).searchParams.get("page"));
      sidur.push(String(page));
      return svar(200, { invoices: [{ n: page }], page, pages: 3 });
    });
    expect(r.map((x) => x.n)).toEqual([1, 2, 3]);
    expect(sidur).toEqual(["1", "2", "3"]);
  });
  it("sækir fylki án umbúða þar til stutt síða kemur", async () => {
    const r = await paydayAllt<number>("t", "/expenses", {}, null, async (u) => {
      const page = Number(new URL(String(u)).searchParams.get("page"));
      return svar(200, page === 1 ? Array.from({ length: 100 }, (_, i) => i) : [100]);
    });
    expect(r.length).toBe(101);
  });
  it("kastar PaydayVilla á 500 í stað þess að skila tómu", async () => {
    await expect(paydayAllt("t", "/invoices/", {}, "invoices", async () => svar(500, {}))).rejects.toBeInstanceOf(PaydayVilla);
  });
  it("hættir ef endapunktur hunsar blaðsíðunúmer og skilar sömu síðu aftur", async () => {
    let kall = 0;
    const sida = Array.from({ length: 100 }, (_, i) => ({ id: `k${i}` }));
    const r = await paydayAllt<{ id: string }>("t", "/expenses", {}, null, async () => { kall++; return svar(200, sida); });
    expect(r.length).toBe(100);
    expect(kall).toBe(2);
  });
});
