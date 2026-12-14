import { finnaReglu, skilFramundan, type Regla, type Stillingar } from "./timabil.ts";
import { finnaFravik, launaTolur, naestaStada, tolurEins, vskTolur, type Faersla, type Fravik } from "./utreikningur.ts";
import { innanTimabils } from "./payday-map.ts";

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

export type SyncDeps = {
  idag: string;
  nu: string;
  lesaStillingar(): Promise<Stillingar>;
  lesaReglur(): Promise<Regla[]>;
  lesaSkil(): Promise<SkilRod[]>;
  vistaSkil(rodir: SkilRod[]): Promise<void>;
  saekjaFaerslur(fra: string, til: string): Promise<Faersla[]>;
};

const MANUDIR_FRAM = 6;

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

/** Setur nýjar tölur á röð og ákveður stöðu. Samþykki fellur niður ef tölur breytast; skilað stendur alltaf. */
function setjaTolur(rod: SkilRod, tolur: Record<string, number>, fravik: Fravik[], lokid: boolean): void {
  const breytt = rod.samthykktar_tolur !== null && !tolurEins(tolur, rod.samthykktar_tolur);
  rod.tolur = tolur;
  rod.fravik = fravik;
  if (rod.stada === "skilad") return;
  if (!lokid) {
    rod.stada = "oklarad";
    rod.samthykkt_at = null;
    return;
  }
  const naest = naestaStada(rod.stada, breytt);
  if (naest !== "samthykkt") rod.samthykkt_at = null;
  rod.stada = naest;
}

export async function keyraSync(deps: SyncDeps): Promise<{ uppfaert: number; villur: string[] }> {
  const [stillingar, reglur, tilStadar] = await Promise.all([deps.lesaStillingar(), deps.lesaReglur(), deps.lesaSkil()]);
  const villur: string[] = [];
  const lykill = (r: { tegund: string; timabil_fra: string; timabil_til: string }) => `${r.tegund}|${r.timabil_fra}|${r.timabil_til}`;
  const eldri = new Map(tilStadar.map((r) => [lykill(r), r]));

  const rodir = skilFramundan(deps.idag, stillingar, reglur, MANUDIR_FRAM).map((d) => {
    const e = eldri.get(lykill(d));
    return e ? { ...structuredClone(e), eindagi: d.eindagi } : nyRod(d);
  });

  // Vsk: ein sókn í Payday fyrir öll tímabil. Ef hún bregst standa fyrri tölur óhreyfðar.
  const vskRodir = rodir.filter((r) => r.tegund === "vsk");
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
    const fyrri = [...rodir, ...tilStadar]
      .filter((x) => x.tegund === r.tegund && x.timabil_til < r.timabil_fra && Object.keys(x.tolur).length > 0)
      .sort((a, b) => b.timabil_til.localeCompare(a.timabil_til))[0];
    return fyrri ? fyrri.tolur : null;
  };

  for (const r of rodir) {
    const lokid = r.timabil_til < deps.idag;

    if (r.tegund === "vsk") {
      if (faerslur === null) {
        r.sync_villa = vskVilla;
        continue;
      }
      const f = innanTimabils(faerslur, r.timabil_fra, r.timabil_til);
      const tolur = { ...vskTolur(f) };
      const threp = finnaReglu(reglur, "vsk_threp", r.timabil_til);
      setjaTolur(r, tolur, finnaFravik(tolur, fyrraTimabil(r), f, r.samthykktar_tolur, threp), lokid);
      r.sync_villa = null;
    } else if (r.tegund === "laun") {
      const lr = {
        stadgreidsla: finnaReglu(reglur, "stadgreidsla", r.timabil_til),
        tryggingagjald: finnaReglu(reglur, "tryggingagjald", r.timabil_til),
        lifeyrir: finnaReglu(reglur, "lifeyrir", r.timabil_til),
      };
      if (stillingar.manadarlaun === null || !lr.stadgreidsla || !lr.tryggingagjald || !lr.lifeyrir) {
        const lysing = stillingar.manadarlaun === null
          ? "Mánaðarlaun vantar í stillingar, svo ekki er hægt að reikna launaskil."
          : "Reglur um staðgreiðslu vantar fyrir þetta tímabil.";
        if (r.stada !== "skilad") {
          r.tolur = {};
          r.fravik = [{ kodi: "vantar_laun", lysing }];
          r.stada = "oklarad";
          r.samthykkt_at = null;
        }
      } else {
        const tolur = { ...launaTolur(stillingar.manadarlaun, lr) };
        setjaTolur(r, tolur, finnaFravik(tolur, null, [], r.samthykktar_tolur, null), lokid);
      }
      r.sync_villa = null;
    } else {
      // Árleg skil hafa engar tölur; þau verða tilbúin til samþykkis þegar árinu lýkur.
      if (r.stada === "oklarad" && lokid) r.stada = "tilbuid";
    }

    r.sidast_uppfaert = deps.nu;
  }

  await deps.vistaSkil(rodir);
  return { uppfaert: rodir.length, villur };
}
