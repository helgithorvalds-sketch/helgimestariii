import { describe, it, expect } from "vitest";
import { skilFramundan, finnaReglu, type Stillingar } from "../../../supabase/functions/_shared/skil/timabil.ts";
import { reglur2026 as reglur } from "./reglur2026.ts";

const s: Stillingar = { rekstrarform: "ehf", vsk_tidni: "tveggja_manada", greidir_laun: true, manadarlaun: null };

describe("skilFramundan", () => {
  it("býr til vsk-skil fyrir tveggja mánaða tímabil með réttum gjalddaga", () => {
    expect(skilFramundan("2026-03-10", s, reglur)).toContainEqual({
      tegund: "vsk", timabil_fra: "2026-01-01", timabil_til: "2026-02-28", eindagi: "2026-04-07",
    });
  });
  it("býr til mánaðarleg launaskil innan gluggans", () => {
    const r = skilFramundan("2026-03-10", s, reglur);
    expect(r.filter((x) => x.tegund === "laun").map((x) => x.timabil_fra))
      .toEqual(["2026-01-01", "2026-02-01", "2026-03-01", "2026-04-01", "2026-05-01"]);
  });
  it("sleppir launaskilum ef engin laun eru greidd", () => {
    expect(skilFramundan("2026-03-10", { ...s, greidir_laun: false }, reglur).some((x) => x.tegund === "laun")).toBe(false);
  });
  it("býr til ein ársskil í stað tveggja mánaða tímabila", () => {
    expect(skilFramundan("2026-12-20", { ...s, vsk_tidni: "arsskil" }, reglur).filter((x) => x.tegund === "vsk"))
      .toEqual([{ tegund: "vsk", timabil_fra: "2026-01-01", timabil_til: "2026-12-31", eindagi: "2027-02-05" }]);
  });
  it("sýnir nóv–des vsk og desemberlaun sem falla í gjalddaga eftir áramót", () => {
    const r = skilFramundan("2026-12-14", s, reglur);
    expect(r).toContainEqual({ tegund: "vsk", timabil_fra: "2026-11-01", timabil_til: "2026-12-31", eindagi: "2027-02-05" });
    expect(r).toContainEqual({ tegund: "laun", timabil_fra: "2026-12-01", timabil_til: "2026-12-31", eindagi: "2027-01-15" });
  });
  it("býr til árleg skil fyrir félag en ekki framtal og ársreikning fyrir einstakling", () => {
    const ehf = skilFramundan("2026-12-14", s, reglur, 9).map((x) => `${x.tegund}:${x.eindagi}`);
    expect(ehf).toContain("launamidar:2027-01-20");
    expect(ehf).toContain("skattframtal:2027-05-31");
    expect(ehf).toContain("arsreikningur:2027-08-31");
    const ein = skilFramundan("2026-12-14", { ...s, rekstrarform: "einstaklingur" }, reglur, 9).map((x) => x.tegund);
    expect(ein).not.toContain("skattframtal");
    expect(ein).not.toContain("arsreikningur");
  });
  it("giskar aldrei á skil fyrir ár sem engar reglur ná yfir", () => {
    expect(skilFramundan("2028-03-10", s, reglur)).toEqual([]);
  });
  it("skilar í röð eftir eindaga", () => {
    const e = skilFramundan("2026-06-01", s, reglur).map((x) => x.eindagi);
    expect(e).toEqual([...e].sort());
  });
});

describe("finnaReglu", () => {
  it("skilar null utan gildistíma", () => {
    expect(finnaReglu(reglur, "stadgreidsla", "2027-01-31")).toBeNull();
    expect(finnaReglu(reglur, "stadgreidsla", "2026-01-31")).not.toBeNull();
  });
});
