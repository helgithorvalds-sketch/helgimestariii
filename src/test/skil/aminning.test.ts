import { describe, it, expect } from "vitest";
import { aminningarIDag, aminningarTexti, merkjaSenda } from "../../../supabase/functions/_shared/skil/aminning.ts";
import { heitiSkila, kronur } from "../../../supabase/functions/_shared/skil/texti.ts";
import type { SkilRod } from "../../../supabase/functions/_shared/skil/sync.ts";

const rod = (o: Partial<SkilRod> = {}): SkilRod => ({
  tegund: "vsk", timabil_fra: "2026-01-01", timabil_til: "2026-02-28", eindagi: "2026-04-07", stada: "tilbuid",
  tolur: { velta_24: 750000, velta_11: 0, velta_0: 0, utskattur: 180000, innskattur: 0, til_greidslu: 180000 },
  fravik: [], samthykkt_at: null, samthykktar_tolur: null, skilad_at: null, athugasemd: null,
  aminning_7_send_at: null, aminning_2_send_at: null, aminning_yfir_send_dags: null, sidast_uppfaert: null, sync_villa: null, ...o,
});
const teg = (idag: string, r: SkilRod) => aminningarIDag(idag, [r]).map((a) => a.tegund);

describe("aminningarIDag", () => {
  it("sendir 7 daga áminningu einu sinni", () => {
    expect(teg("2026-03-31", rod())).toEqual([7]);
    expect(teg("2026-03-31", rod({ aminning_7_send_at: "2026-03-31T08:00:00Z" }))).toEqual([]);
    expect(teg("2026-04-02", rod({ aminning_7_send_at: "2026-03-31T08:00:00Z" }))).toEqual([]);
  });
  it("sendir ekkert þegar meira en 7 dagar eru eftir", () => {
    expect(teg("2026-03-30", rod())).toEqual([]);
  });
  it("sendir 2 daga áminningu, líka þótt 7 daga áminning hafi farið", () => {
    expect(teg("2026-04-05", rod({ aminning_7_send_at: "2026-03-31T08:00:00Z" }))).toEqual([2]);
    expect(teg("2026-04-07", rod({ aminning_7_send_at: "2026-03-31T08:00:00Z" }))).toEqual([2]);
    expect(teg("2026-04-06", rod({ aminning_2_send_at: "2026-04-05T08:00:00Z" }))).toEqual([]);
  });
  it("sendir aðeins 2 daga áminningu ef verkið var seint á ferð", () => {
    expect(teg("2026-04-06", rod())).toEqual([2]);
  });
  it("sendir ekkert fyrir skil sem er búið að skila", () => {
    expect(teg("2026-04-06", rod({ stada: "skilad" }))).toEqual([]);
    expect(teg("2026-04-20", rod({ stada: "skilad" }))).toEqual([]);
  });
  it("minnir daglega á skil sem eru komin fram yfir eindaga, en aðeins einu sinni á dag", () => {
    expect(teg("2026-04-08", rod())).toEqual(["yfir"]);
    expect(teg("2026-04-08", rod({ aminning_yfir_send_dags: "2026-04-08" }))).toEqual([]);
    expect(teg("2026-04-09", rod({ aminning_yfir_send_dags: "2026-04-08" }))).toEqual(["yfir"]);
  });
  it("minnir líka á samþykkt skil sem á eftir að skila", () => {
    expect(teg("2026-04-06", rod({ stada: "samthykkt", samthykkt_at: "2026-04-01T00:00:00Z" }))).toEqual([2]);
  });
});

describe("merkjaSenda", () => {
  it("skráir hvaða áminning fór", () => {
    expect(merkjaSenda(7, "2026-03-31T08:00:00Z")).toEqual({ aminning_7_send_at: "2026-03-31T08:00:00Z" });
    expect(merkjaSenda(2, "2026-04-05T08:00:00Z")).toEqual({ aminning_2_send_at: "2026-04-05T08:00:00Z" });
    expect(merkjaSenda("yfir", "2026-04-08T08:00:00Z")).toEqual({ aminning_yfir_send_dags: "2026-04-08" });
  });
});

describe("textar", () => {
  it("sníður krónur með punktum", () => {
    expect(kronur(180000)).toBe("180.000 kr.");
    expect(kronur(-1250000)).toBe("-1.250.000 kr.");
    expect(kronur(0)).toBe("0 kr.");
  });
  it("nefnir skil eftir tegund og tímabili", () => {
    expect(heitiSkila(rod())).toBe("Vsk jan–feb 2026");
    expect(heitiSkila(rod({ timabil_fra: "2026-01-01", timabil_til: "2026-12-31" }))).toBe("Vsk 2026 (ársskil)");
    expect(heitiSkila(rod({ tegund: "laun", timabil_fra: "2026-04-01", timabil_til: "2026-04-30" }))).toBe("Launaskil apríl 2026");
    expect(heitiSkila(rod({ tegund: "skattframtal", timabil_fra: "2026-01-01", timabil_til: "2026-12-31" }))).toBe("Skattframtal félags 2026");
  });
  it("býr til efnislínu með upphæð og eindaga", () => {
    expect(aminningarTexti({ skil: rod(), tegund: 7 }, "https://app.is/skil").subject).toBe("Vsk jan–feb 2026: 180.000 kr., eindagi 7. apríl");
  });
  it("merkir efnislínu þegar komið er fram yfir eindaga", () => {
    expect(aminningarTexti({ skil: rod(), tegund: "yfir" }, "https://app.is/skil").subject)
      .toBe("Komið fram yfir eindaga: Vsk jan–feb 2026: 180.000 kr., eindagi 7. apríl");
  });
  it("sleppir upphæð fyrir skil án talna og sýnir endurgreiðslu rétt", () => {
    expect(aminningarTexti({ skil: rod({ tegund: "arsreikningur", timabil_fra: "2026-01-01", timabil_til: "2026-12-31", eindagi: "2027-08-31", tolur: {} }), tegund: 7 }, "x").subject)
      .toBe("Ársreikningur 2026, eindagi 31. ágúst");
    expect(aminningarTexti({ skil: rod({ tolur: { til_greidslu: -50000 } }), tegund: 2 }, "x").subject)
      .toBe("Vsk jan–feb 2026: 50.000 kr. endurgreiðsla, eindagi 7. apríl");
  });
  it("setur tölur, frávik og hlekk í meginmál og sleppir HTML úr gögnum", () => {
    const { html } = aminningarTexti({ skil: rod({ fravik: [{ kodi: "enginn_innskattur", lysing: "Enginn <b>kostnaður</b> skráður" }] }), tegund: 7 }, "https://app.is/skil");
    expect(html).toContain("180.000 kr.");
    expect(html).toContain("https://app.is/skil");
    expect(html).toContain("Enginn &lt;b&gt;kostnaður&lt;/b&gt; skráður");
    expect(html).toContain("samþykk");
  });
  it("sleppir hlekknum þegar engin slóð er stillt", () => {
    expect(aminningarTexti({ skil: rod(), tegund: 7 }, "").html).not.toContain("<a ");
  });
});
