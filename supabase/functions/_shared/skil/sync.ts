import { finnaReglu, skilFramundan, type Regla, type Stillingar } from "./timabil.ts";
import { finnaFravik, launaTolur, naestaStada, tolurEins, vskTolur, type Faersla, type Fravik } from "./utreikningur.ts";
import { innanTimabils, KOSTNADARVORPUN_STADFEST } from "./payday-map.ts";
import { kronur } from "./texti.ts";

export type SkilRod = {
  id?: string;
  tegund: string;
  timabil_fra: string;
  timabil_til: string;
  eindagi: string;
  stada: string;
  tolur: Record<string, number>;
  fravik: Fravik[];
  samthykkt_at: string | null;
  samthykktar_tolur: Record<string, number> | null;
  skilad_at: string | null;
  athugasemd: string | null;
  aminning_7_send_at: string | null;
  aminning_2_send_at: string | null;
  aminning_yfir_send_dags: string | null;
  sidast_uppfaert: string | null;
  sync_villa: string | null;
};

/** Dálkarnir sem sync-verkið á. Samþykki, skil, athugasemdir og áminningar skrifar það aldrei. */
export type SyncBreyting = Partial<Pick<SkilRod, "tolur" | "fravik" | "eindagi" | "sidast_uppfaert" | "sync_villa">>;

export type SyncDeps = {
  idag: string;
  nu: string;
  lesaStillingar(): Promise<Stillingar>;
  lesaReglur(): Promise<Regla[]>;
  lesaSkil(): Promise<SkilRod[]>;
  /** Bætir við nýjum röðum (án id). Röð sem þegar er til fyrir sama tímabil er látin ósnert. */
  setjaInn(rodir: Omit<SkilRod, "id">[]): Promise<void>;
  uppfaera(id: string, breyting: SyncBreyting): Promise<void>;
  /** Breytir stöðu aðeins ef hún er enn `ur`, og fellir þá samþykki niður. */
  breytaStodu(id: string, ur: string, i: "oklarad" | "tilbuid"): Promise<void>;
  /** Eyðir aðeins röðum sem enn eru ósamþykktar. */
  eyda(ids: string[]): Promise<void>;
  saekjaFaerslur(fra: string, til: string): Promise<Faersla[]>;
};

const MANUDIR_FRAM = 6;
// Skil sem þegar eru til eru uppfærð áfram þótt þau séu komin fram yfir eindaga.
const DAGAR_AFTUR = 400;

function nyRod(d: { tegund: string; timabil_fra: string; timabil_til: string; eindagi: string }): SkilRod {
  return {
    ...d,
    stada: "oklarad",
    tolur: {},
    fravik: [],
    samthykkt_at: null,
    samthykktar_tolur: null,
    skilad_at: null,
    athugasemd: null,
    aminning_7_send_at: null,
    aminning_2_send_at: null,
    aminning_yfir_send_dags: null,
    sidast_uppfaert: null,
    sync_villa: null,
  };
}

/** Setur nýjar tölur á vinnueintak og ákveður stöðu. Samþykki fellur niður ef tölur breytast. */
function setjaTolur(rod: SkilRod, tolur: Record<string, number>, fravik: Fravik[], lokid: boolean): void {
  const breytt = rod.samthykktar_tolur !== null && !tolurEins(tolur, rod.samthykktar_tolur);
  rod.tolur = tolur;
  rod.fravik = fravik;
  rod.stada = lokid ? naestaStada(rod.stada, breytt) : "oklarad";
}

export async function keyraSync(deps: SyncDeps): Promise<{ uppfaert: number; villur: string[] }> {
  const [stillingar, reglur, tilStadar] = await Promise.all([deps.lesaStillingar(), deps.lesaReglur(), deps.lesaSkil()]);
  const villur: string[] = [];
  const lykill = (r: { tegund: string; timabil_fra: string; timabil_til: string }) => `${r.tegund}|${r.timabil_fra}|${r.timabil_til}`;
  const eldri = new Map(tilStadar.map((r) => [lykill(r), r]));

  // Ný skil verða aðeins til ef eindagi er ekki liðinn; þau sem þegar eru til fylgja áfram.
  const drog = skilFramundan(deps.idag, stillingar, reglur, MANUDIR_FRAM, DAGAR_AFTUR)
    .filter((d) => eldri.has(lykill(d)) || d.eindagi >= deps.idag);
  const gildir = new Set(drog.map(lykill));

  // Ósamþykkt skil sem stillingar gera ekki lengur ráð fyrir (t.d. launaskil eftir að hætt er að greiða laun).
  const munadarlaus = tilStadar.filter((r) => r.id && !gildir.has(lykill(r)) && (r.stada === "oklarad" || r.stada === "tilbuid"));

  const vinna = drog.map((d) => {
    const e = eldri.get(lykill(d));
    return { eldri: e ?? null, rod: e ? { ...structuredClone(e), eindagi: d.eindagi } : nyRod(d), snert: false };
  });

  // Vsk: ein sókn í Payday fyrir öll tímabil. Ef hún bregst standa fyrri tölur óhreyfðar.
  const vskRodir = vinna.filter((v) => v.rod.tegund === "vsk").map((v) => v.rod);
  let faerslur: Faersla[] | null = null;
  let vskVilla: string | null = null;
  if (vskRodir.length > 0) {
    const fra = vskRodir.map((r) => r.timabil_fra).sort()[0];
    const til = vskRodir.map((r) => r.timabil_til).sort().at(-1)!;
    try {
      faerslur = await deps.saekjaFaerslur(fra, til);
    } catch (e) {
      vskVilla = e instanceof Error ? e.message : String(e);
      villur.push(vskVilla);
    }
  }

  const fyrraTimabil = (r: SkilRod): Record<string, number> | null => {
    const fyrri = [...vinna.map((v) => v.rod), ...tilStadar]
      .filter((x) => x.tegund === r.tegund && x.timabil_til < r.timabil_fra && Object.keys(x.tolur).length > 0)
      .sort((a, b) => b.timabil_til.localeCompare(a.timabil_til))[0];
    return fyrri ? fyrri.tolur : null;
  };

  for (const v of vinna) {
    const r = v.rod;
    const lokid = r.timabil_til < deps.idag;
    const skilad = r.stada === "skilad";

    if (r.tegund === "vsk") {
      if (faerslur === null) {
        r.sync_villa = vskVilla;
        v.snert = true;
        continue;
      }
      const f = innanTimabils(faerslur, r.timabil_fra, r.timabil_til);
      const tolur = { ...vskTolur(f) };
      r.sync_villa = null;
      if (skilad) {
        // Tölurnar sem var skilað standa. Breyting í Payday eftir skil er aðeins tilkynnt.
        const skiladar = r.samthykktar_tolur ?? r.tolur;
        r.fravik = tolurEins(tolur, skiladar) ? [] : [{
          kodi: "breytt_eftir_skil",
          lysing: `Tölur í Payday breyttust eftir að þú skilaðir (skilað: ${kronur(skiladar.til_greidslu ?? 0)}, nú: ${kronur(tolur.til_greidslu)}). Það gæti þurft leiðréttingarskýrslu.`,
        }];
      } else {
        const fravik = finnaFravik(tolur, fyrraTimabil(r), f, r.samthykktar_tolur, finnaReglu(reglur, "vsk_threp", r.timabil_til));
        if (!KOSTNADARVORPUN_STADFEST && f.some((x) => x.flokkur === "innskattur")) {
          fravik.push({
            kodi: "innskattur_ostadfestur",
            lysing: "Innskattur er lesinn úr kostnaði í Payday og lesturinn hefur ekki enn verið sannreyndur. Berðu innskattinn saman við Payday áður en þú samþykkir.",
          });
        }
        const arsskil = finnaReglu(reglur, "vsk_arsskil", r.timabil_til);
        const velta = tolur.velta_24 + tolur.velta_11;
        if (stillingar.vsk_tidni === "arsskil" && arsskil && velta >= arsskil.mork) {
          fravik.push({
            kodi: "arsskil_yfir_morkum",
            lysing: `Velta ársins (${kronur(velta)}) er komin yfir ${kronur(arsskil.mork)} mörkin fyrir ársskil. Þá þarf að skila á gjalddaga tveggja mánaða tímabilsins sem mörkunum var náð í. Hafðu samband við bókarann.`,
          });
        }
        setjaTolur(r, tolur, fravik, lokid);
      }
      v.snert = true;
    } else if (r.tegund === "laun") {
      if (skilad) continue; // Launabreyting endurreiknar ekki mánuði sem búið er að skila.
      const lr = {
        stadgreidsla: finnaReglu(reglur, "stadgreidsla", r.timabil_til),
        tryggingagjald: finnaReglu(reglur, "tryggingagjald", r.timabil_til),
        lifeyrir: finnaReglu(reglur, "lifeyrir", r.timabil_til),
      };
      if (stillingar.manadarlaun === null || !lr.stadgreidsla || !lr.tryggingagjald || !lr.lifeyrir) {
        r.tolur = {};
        r.fravik = [{
          kodi: "vantar_laun",
          lysing: stillingar.manadarlaun === null
            ? "Mánaðarlaun vantar í stillingar, svo ekki er hægt að reikna launaskil."
            : "Reglur um staðgreiðslu vantar fyrir þetta tímabil.",
        }];
        r.stada = "oklarad";
      } else {
        const tolur = { ...launaTolur(stillingar.manadarlaun, lr) };
        setjaTolur(r, tolur, finnaFravik(tolur, null, [], r.samthykktar_tolur, null), lokid);
      }
      r.sync_villa = null;
      v.snert = true;
    } else {
      // Árleg skil hafa engar tölur; þau verða tilbúin til samþykkis þegar árinu lýkur.
      if (r.stada === "oklarad" && lokid) r.stada = "tilbuid";
      v.snert = true;
    }
  }

  // Skrif. Nýjar raðir fara inn heilar; á eldri röðum eru aðeins dálkar sync-verksins uppfærðir
  // og stöðu breytt með skilyrði, svo samþykki sem gefið var á meðan er aldrei yfirskrifað.
  const nyjar = vinna.filter((v) => !v.eldri).map((v) => ({ ...v.rod, sidast_uppfaert: deps.nu }));
  if (nyjar.length > 0) await deps.setjaInn(nyjar);

  for (const v of vinna) {
    if (!v.eldri?.id || !v.snert) continue;
    const { rod: r, eldri: e } = v;
    const breyting: SyncBreyting = r.sync_villa && r.tegund === "vsk" && faerslur === null
      ? { sync_villa: r.sync_villa }
      : { tolur: r.tolur, fravik: r.fravik, eindagi: r.eindagi, sync_villa: r.sync_villa, sidast_uppfaert: deps.nu };
    await deps.uppfaera(e.id, breyting);
    if (r.stada !== e.stada && (r.stada === "oklarad" || r.stada === "tilbuid")) {
      await deps.breytaStodu(e.id, e.stada, r.stada);
    }
  }

  if (munadarlaus.length > 0) await deps.eyda(munadarlaus.map((r) => r.id!));

  return { uppfaert: vinna.length, villur };
}
