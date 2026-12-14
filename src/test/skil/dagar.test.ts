import { describe, it, expect } from "vitest";
import { erFridagur, naestiVirkiDagur, eindagiEftirTimabil } from "../../../supabase/functions/_shared/skil/dagar.ts";

describe("eindagiEftirTimabil", () => {
  it("færir vsk-gjalddaga yfir páska", () => {
    expect(eindagiEftirTimabil("2026-02-28", { dagur: 5, manudir_eftir: 2 })).toBe("2026-04-07");
  });
  it("færir gjalddaga af frídegi verslunarmanna, eins og skattadagatöl 2019 og 2024 sýna", () => {
    expect(eindagiEftirTimabil("2024-06-30", { dagur: 5, manudir_eftir: 2 })).toBe("2024-08-06");
    expect(eindagiEftirTimabil("2019-06-30", { dagur: 5, manudir_eftir: 2 })).toBe("2019-08-06");
  });
  it("færir laugardag yfir á mánudag", () => {
    expect(eindagiEftirTimabil("2026-10-31", { dagur: 5, manudir_eftir: 2 })).toBe("2026-12-07");
  });
  it("færir eindaga launaskila af sunnudegi", () => {
    expect(eindagiEftirTimabil("2026-01-31", { dagur: 15, manudir_eftir: 1 })).toBe("2026-02-16");
  });
  it("fer yfir áramót", () => {
    expect(eindagiEftirTimabil("2026-12-31", { dagur: 5, manudir_eftir: 2 })).toBe("2027-02-05");
    expect(eindagiEftirTimabil("2026-12-31", { dagur: 15, manudir_eftir: 1 })).toBe("2027-01-15");
  });
});

describe("erFridagur", () => {
  it("þekkir fasta og hreyfanlega frídaga", () => {
    expect(erFridagur("2026-06-17")).toBe(true);
    expect(erFridagur("2026-08-03")).toBe(true); // frídagur verslunarmanna
    expect(erFridagur("2026-05-14")).toBe(true);

    expect(erFridagur("2026-04-23")).toBe(true); // sumardagurinn fyrsti
    expect(erFridagur("2026-05-25")).toBe(true); // annar í hvítasunnu
  });
  it("telur aðfangadag og venjulega virka daga ekki frídaga", () => {
    expect(erFridagur("2026-12-24")).toBe(false);

    expect(erFridagur("2026-12-14")).toBe(false);
  });
});

describe("naestiVirkiDagur", () => {
  it("hoppar yfir alla páskana frá skírdegi", () => {
    expect(naestiVirkiDagur("2026-04-02")).toBe("2026-04-07");
  });
  it("skilar sama degi ef hann er virkur", () => {
    expect(naestiVirkiDagur("2026-12-14")).toBe("2026-12-14");
  });
});
