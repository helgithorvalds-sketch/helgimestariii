import { describe, it, expect } from "vitest";
import { vskTolur, launaTolur, finnaFravik, naestaStada, type Faersla } from "../../../supabase/functions/_shared/skil/utreikningur.ts";
import { finnaReglu } from "../../../supabase/functions/_shared/skil/timabil.ts";
import { reglur2026 } from "./reglur2026.ts";

const launaReglur = {
  stadgreidsla: finnaReglu(reglur2026, "stadgreidsla", "2026-06-30"),
  tryggingagjald: finnaReglu(reglur2026, "tryggingagjald", "2026-06-30"),
  lifeyrir: finnaReglu(reglur2026, "lifeyrir", "2026-06-30"),
};
const threp = finnaReglu(reglur2026, "vsk_threp", "2026-06-30");
const f: Faersla = { dags: "2026-01-10", lykill: "k", flokkur: "innskattur", upphaed: 1000, fylgiskjal: true };
const kodar = (x: { kodi: string }[]) => x.map((y) => y.kodi);

describe("vskTolur", () => {
  it("skilar núllskýrslu fyrir tímabil án færslna", () => {
    expect(vskTolur([])).toEqual({ velta_24: 0, velta_11: 0, velta_0: 0, utskattur: 0, innskattur: 0, til_greidslu: 0 });
  });
  it("dregur innskatt frá útskatti", () => {
    const t = vskTolur([
      { dags: "2026-01-10", lykill: "1100", flokkur: "sala_24", upphaed: 1000000, fylgiskjal: true },
      { dags: "2026-01-10", lykill: "x", flokkur: "utskattur", upphaed: 240000, fylgiskjal: true },
      { dags: "2026-02-01", lykill: "y", flokkur: "innskattur", upphaed: 60000, fylgiskjal: true },
    ]);
    expect(t.velta_24).toBe(1000000);
    expect(t.til_greidslu).toBe(180000);
  });
  it("gefur neikvæða tölu þegar innskattur er hærri (endurgreiðsla)", () => {
    expect(vskTolur([{ ...f, upphaed: 50000 }]).til_greidslu).toBe(-50000);
  });
  it("námundar heildartölur í heilar krónur", () => {
    expect(vskTolur([{ ...f, flokkur: "utskattur", upphaed: 100.4 }, { ...f, flokkur: "utskattur", upphaed: 100.4 }]).utskattur).toBe(201);
  });
});

describe("launaTolur", () => {
  it("reiknar 700.000 kr. laun eftir reglum 2026", () => {
    const l = launaTolur(700000, launaReglur);
    expect(l.lifeyrir_launthega).toBe(28000);
    expect(l.stadgreidsla).toBe(150423);
    expect(l.utborgad).toBe(521577);
    expect(l.lifeyrir_launagreidanda).toBe(80500);
    expect(l.tryggingagjald).toBe(49562);
    expect(l.samtals_til_skattsins).toBe(199985);
  });
  it("fer aldrei í neikvæða staðgreiðslu", () => {
    expect(launaTolur(200000, launaReglur).stadgreidsla).toBe(0);
  });
  it("notar efsta þrep á laun yfir 1.398.450 kr.", () => {
    // stofn 1.920.000: 498122*0,3149 + 900328*0,3799 + 521550*0,4629 − 72492
    expect(launaTolur(2000000, launaReglur).stadgreidsla).toBe(667827);
  });
});

describe("finnaFravik", () => {
  it("flaggar mikla breytingu frá fyrra tímabili", () => {
    expect(kodar(finnaFravik({ til_greidslu: 500000 }, { til_greidslu: 180000 }, [], null, threp))).toContain("mikil_breyting");
  });
  it("flaggar ekki litla breytingu", () => {
    expect(kodar(finnaFravik({ til_greidslu: 190000 }, { til_greidslu: 180000 }, [], null, threp))).not.toContain("mikil_breyting");
  });
  it("flaggar innskatt án fylgiskjals", () => {
    expect(kodar(finnaFravik({ til_greidslu: 180000 }, null, [{ ...f, fylgiskjal: false }], null, threp))).toEqual(["vantar_fylgiskjal"]);
  });
  it("flaggar tölur sem breyttust eftir samþykki", () => {
    expect(kodar(finnaFravik({ til_greidslu: 190000 }, null, [], { til_greidslu: 180000 }, threp))).toContain("breytt_eftir_samthykki");
  });
  it("flaggar útskatt sem stemmir ekki við veltu", () => {
    expect(kodar(finnaFravik({ velta_24: 1000000, velta_11: 0, utskattur: 200000, innskattur: 5 }, null, [], null, threp)))
      .toContain("utskattur_stemmir_ekki");
    expect(kodar(finnaFravik({ velta_24: 1000000, velta_11: 100000, utskattur: 251000, innskattur: 5 }, null, [], null, threp)))
      .not.toContain("utskattur_stemmir_ekki");
  });
  it("bendir á að enginn innskattur sé skráður þegar velta er til staðar", () => {
    expect(kodar(finnaFravik({ velta_24: 1210000, velta_11: 0, utskattur: 290400, innskattur: 0, til_greidslu: 290400 }, null, [], null, threp)))
      .toEqual(["enginn_innskattur"]);
  });
  it("skilar engu fyrir núllskýrslu", () => {
    expect(finnaFravik(vskTolur([]), null, [], null, threp)).toEqual([]);
  });
});

describe("naestaStada", () => {
  it("fylgir reglum um samþykki", () => {
    expect(naestaStada("oklarad", true)).toBe("tilbuid");
    expect(naestaStada("oklarad", false)).toBe("tilbuid");
    expect(naestaStada("tilbuid", true)).toBe("tilbuid");
    expect(naestaStada("samthykkt", true)).toBe("tilbuid");
    expect(naestaStada("samthykkt", false)).toBe("samthykkt");
    expect(naestaStada("skilad", true)).toBe("skilad");
  });
});
