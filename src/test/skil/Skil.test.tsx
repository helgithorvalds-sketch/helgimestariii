import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SkilSpjald } from "@/components/skil/SkilSpjald";
import { SkilSmaatridi } from "@/components/skil/SkilSmaatridi";
import type { SkilRod } from "@/services/skilService";

const rod = (o: Partial<SkilRod> = {}): SkilRod => ({
  id: "a", tegund: "vsk", timabil_fra: "2026-01-01", timabil_til: "2026-02-28", eindagi: "2026-04-07", stada: "tilbuid",
  tolur: { velta_24: 750000, velta_11: 0, velta_0: 0, utskattur: 180000, innskattur: 0, til_greidslu: 180000 },
  fravik: [], samthykkt_at: null, samthykktar_tolur: null, skilad_at: null, athugasemd: null,
  aminning_7_send_at: null, aminning_2_send_at: null, aminning_yfir_send_dags: null, sidast_uppfaert: null, sync_villa: null, ...o,
});
const engin = { onSamthykkja: vi.fn(), onSkilad: vi.fn(), onAfturkalla: vi.fn(), onLoka: vi.fn(), onAthugasemd: vi.fn() };
const smaatridi = (r: SkilRod, o = {}) => render(<SkilSmaatridi skil={r} idag="2026-03-20" {...engin} {...o} />);

describe("SkilSpjald", () => {
  it("sýnir heiti, upphæð, daga til eindaga og stöðu", () => {
    render(<SkilSpjald skil={rod()} idag="2026-03-20" onOpna={() => {}} />);
    expect(screen.getByText("Vsk jan–feb 2026")).toBeInTheDocument();
    expect(screen.getByText("180.000 kr.")).toBeInTheDocument();
    expect(screen.getByText(/18 dagar eftir/)).toBeInTheDocument();
    expect(screen.getByText("Tilbúið til samþykkis")).toBeInTheDocument();
  });
  it("varar við þegar komið er fram yfir eindaga", () => {
    render(<SkilSpjald skil={rod()} idag="2026-04-09" onOpna={() => {}} />);
    expect(screen.getByText(/Komið fram yfir eindaga/)).toBeInTheDocument();
  });
  it("sýnir ekki viðvörun um eindaga á skilum sem búið er að skila", () => {
    render(<SkilSpjald skil={rod({ stada: "skilad", samthykkt_at: "x", skilad_at: "2026-04-01T10:00:00Z" })} idag="2026-04-09" onOpna={() => {}} />);
    expect(screen.queryByText(/Komið fram yfir eindaga/)).not.toBeInTheDocument();
  });
  it("sýnir ábendingu á skilum sem búið er að skila ef tölur breyttust eftir skil", () => {
    render(<SkilSpjald skil={rod({ stada: "skilad", samthykkt_at: "x", skilad_at: "2026-04-01T10:00:00Z", fravik: [{ kodi: "breytt_eftir_skil", lysing: "Tölur breyttust" }] })} idag="2026-04-09" onOpna={() => {}} />);
    expect(screen.getByText("1 ábending")).toBeInTheDocument();
  });
  it("opnar smáatriði þegar smellt er", () => {
    const onOpna = vi.fn();
    render(<SkilSpjald skil={rod()} idag="2026-03-20" onOpna={onOpna} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onOpna).toHaveBeenCalled();
  });
});

describe("SkilSmaatridi", () => {
  it("býður aðeins upp á að samþykkja þegar skil eru tilbúin", () => {
    smaatridi(rod());
    expect(screen.getByRole("button", { name: "Samþykkja" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Merkja sem skilað" })).not.toBeInTheDocument();
  });
  it("býður upp á að merkja sem skilað eftir samþykki, með tölunum og hlekk á Payday", () => {
    smaatridi(rod({ stada: "samthykkt", samthykkt_at: "2026-03-19T10:00:00Z" }));
    expect(screen.getByRole("button", { name: "Merkja sem skilað" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Samþykkja" })).not.toBeInTheDocument();
    expect(screen.getByText("Þessar tölur eiga að standa í skýrslunni")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Opna Payday/ })).toHaveAttribute("href", "https://payday.is");
  });
  it("leyfir hvorki samþykki né skil á ókláruðum skilum", () => {
    smaatridi(rod({ stada: "oklarad" }));
    expect(screen.queryByRole("button", { name: "Samþykkja" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Merkja sem skilað" })).not.toBeInTheDocument();
  });
  it("krefst þess að farið sé yfir alvarleg frávik áður en hægt er að samþykkja", () => {
    const onSamthykkja = vi.fn();
    smaatridi(rod({ fravik: [{ kodi: "utskattur_stemmir_ekki", lysing: "Útskattur stemmir ekki við veltu." }] }), { onSamthykkja });
    const hnappur = screen.getByRole("button", { name: "Samþykkja" });
    expect(hnappur).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Ég hef farið yfir frávikin" }));
    expect(hnappur).toBeEnabled();
    fireEvent.click(hnappur);
    expect(onSamthykkja).toHaveBeenCalledTimes(1);
  });
  it("krefst ekki yfirferðar fyrir ábendingar", () => {
    smaatridi(rod({ fravik: [{ kodi: "enginn_innskattur", lysing: "Enginn kostnaður skráður." }] }));
    expect(screen.getByText("Enginn kostnaður skráður.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Samþykkja" })).toBeEnabled();
  });
  it("sýnir sundurliðun talna og villu frá Payday", () => {
    smaatridi(rod({ sync_villa: "Payday svaraði 500 á /invoices/" }));
    expect(screen.getByText("Útskattur")).toBeInTheDocument();
    expect(screen.getByText(/Ekki tókst að uppfæra tölur/)).toBeInTheDocument();
  });
  it("birtist sem gluggi í document.body sem skrunar innan skjásins", () => {
    const { container } = smaatridi(rod());
    const gluggi = screen.getByRole("dialog");
    expect(container.contains(gluggi)).toBe(false);
    expect(document.body.contains(gluggi)).toBe(true);
    expect(gluggi.className).toMatch(/max-h-\[90dvh\]/);
    expect(gluggi.className).toMatch(/overflow-y-auto/);
  });
  it("merkir dagsetningu árlegra skila sem áætlaða", () => {
    smaatridi(rod({ tegund: "skattframtal", timabil_fra: "2026-01-01", timabil_til: "2026-12-31", eindagi: "2027-05-31", tolur: {}, stada: "oklarad" }));
    expect(screen.getByText(/áætluð út frá skattadagatali/)).toBeInTheDocument();
  });
  it("sendir tölurnar sem voru á skjánum með samþykkinu", () => {
    const onSamthykkja = vi.fn();
    smaatridi(rod(), { onSamthykkja });
    fireEvent.click(screen.getByRole("button", { name: "Samþykkja" }));
    expect(onSamthykkja).toHaveBeenCalledWith(rod().tolur);
  });
});
