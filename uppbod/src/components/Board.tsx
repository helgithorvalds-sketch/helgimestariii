import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { Flokkur, Stada } from "../api";
import { ahugatexti, dagsetningLong, kr } from "../format";
import { Flatplan, Foot, Legend, PhaseBar, Price, Toast, Wordmark, cls, type Sida } from "./bits";
import { Drawer } from "./Drawer";

interface Props {
  stada: Stada;
  lykill: string;
  onStada: (s: Stada) => void;
  onUt: () => void;
  onEndurhlada: () => void;
  tilkynning: string | null;
  setTilkynning: (t: string | null) => void;
}

const einfalda = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ð/g, "d")
    .replace(/þ/g, "th")
    .replace(/æ/g, "ae");

/** Uppboðið sjálft: flokkarnir þínir efst, svo öll bókin. */
export function Board({ stada, lykill, onStada, onUt, onEndurhlada, tilkynning, setTilkynning }: Props) {
  const [opinn, setOpinn] = useState<number | null>(null);
  const [leit, setLeit] = useState("");

  const minir = stada.flokkar.filter((f) => f.ahugi);
  const valinn = opinn === null ? null : (stada.flokkar.find((f) => f.id === opinn) ?? null);

  const sidur: Sida[] = stada.flokkar.map((f) => ({
    id: f.id,
    s: f.haesta !== null ? 2 : f.ahugasamir > 0 ? 1 : 0,
    titill: `${f.id}. ${f.nafn}`,
    mine: f.ahugi,
    out: f.stada === "undir",
  }));

  const kaflar = useMemo(() => {
    const q = einfalda(leit.trim());
    const ut: { hluti: string; flokkar: Flokkur[] }[] = [];
    for (const f of stada.flokkar) {
      if (q && !einfalda(`${f.nafn} ${f.lysing} ${f.hluti}`).includes(q)) continue;
      const k = ut[ut.length - 1];
      if (k && k.hluti === f.hluti) k.flokkar.push(f);
      else ut.push({ hluti: f.hluti, flokkar: [f] });
    }
    return ut;
  }, [stada.flokkar, leit]);

  let radnr = 0;

  return (
    <>
      <header className="mast">
        <div className="wrap mast-in">
          <Wordmark />
          <div className="mast-who">
            <strong>{stada.fyrirtaeki.nafn}</strong>
            <button className="linkbtn small" onClick={onUt}>
              Skrá út
            </button>
          </div>
        </div>
      </header>
      <PhaseBar fasi={stada.fasi} timar={stada.timar} onZero={onEndurhlada} />

      <main>
        <section className="wrap section">
          <div className="section-head">
            <div className="stack" style={{ gap: 8 }}>
              <h1 className="title">Flokkarnir ykkar</h1>
              <p className="muted">{inngangstexti(stada)}</p>
            </div>
          </div>

          {minir.length === 0 ? (
            <div className="sheet panel">
              <p>
                Þið hafið ekki skráð áhuga á neinum flokki. Veljið flokk úr bókinni hér að neðan til að skrá áhuga eða
                bjóða.
              </p>
            </div>
          ) : (
            <ul className="rows sheet">
              {minir.map((f, i) => (
                <li key={f.id}>
                  <Row f={f} i={i} big onOpen={() => setOpinn(f.id)} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="wrap section">
          <div className="section-head">
            <div className="stack" style={{ gap: 8 }}>
              <h2 className="title">Öll bókin</h2>
              <p className="muted">
                {stada.flokkar.length} flokkar, ein síða hver. Smellið á síðu eða línu til að skoða flokkinn.
              </p>
            </div>
            <div className="field search">
              <label htmlFor="leit">Leita að flokki</label>
              <input
                id="leit"
                className="input"
                type="search"
                placeholder="t.d. bílstólar"
                value={leit}
                onChange={(e) => setLeit(e.target.value)}
              />
            </div>
          </div>

          <div className="sheet panel" style={{ marginBottom: 28 }}>
            <Flatplan sidur={sidur} onPick={setOpinn} />
            <Legend medMinum />
          </div>

          {kaflar.length === 0 ? (
            <p className="muted">Enginn flokkur passar við „{leit}“.</p>
          ) : (
            <ul className="rows sheet">
              {kaflar.map((k) => (
                <li key={k.hluti} style={{ listStyle: "none" }}>
                  <div className="chapter">{k.hluti}</div>
                  <ul className="rows">
                    {k.flokkar.map((f) => (
                      <li key={f.id}>
                        <Row f={f} i={Math.min(radnr++, 30)} onOpen={() => setOpinn(f.id)} />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Foot />

      <AnimatePresence>
        {valinn && (
          <Drawer
            key="skuffa"
            f={valinn}
            stada={stada}
            lykill={lykill}
            onStada={onStada}
            onClose={() => setOpinn(null)}
            onBod={setTilkynning}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{tilkynning && <Toast key={tilkynning}>{tilkynning}</Toast>}</AnimatePresence>
    </>
  );
}

function inngangstexti(s: Stada): string {
  switch (s.fasi) {
    case "forskodun":
      return `Verðin birtast ${dagsetningLong(s.timar.verd_birtast)}. Þangað til sjáið þið hve mörg fyrirtæki hafa áhuga á hverjum flokki.`;
    case "opid":
      return `Síðan í bókinni kostar ${kr(s.sidu_verd)} kr. Einkarétturinn í flokknum fer til þess sem á hæsta boðið þegar uppboði lýkur.`;
    case "lokad":
      return `Verðin eru falin til ${dagsetningLong(s.timar.verd_aftur)}. Þið getið boðið eða hækkað, en enginn sér upphæðirnar fyrr en þá.`;
    case "lokasprettur":
      return `Verðin eru komin aftur. Uppboði lýkur ${dagsetningLong(s.timar.lokar)}.`;
    default:
      return "Uppboði er lokið. Við höfum samband við þau fyrirtæki sem fengu flokk.";
  }
}

function Row({ f, i, big, onOpen }: { f: Flokkur; i: number; big?: boolean; onOpen: () => void }) {
  const falid = f.fasi === "forskodun" || f.fasi === "lokad";
  const verd = falid ? null : (f.haesta ?? f.byrjunarverd);
  const verdheiti = falid
    ? "Verð falið"
    : f.haesta !== null
      ? f.fasi === "buid"
        ? "Lokaverð"
        : "Hæsta boð"
      : "Byrjunarverð";

  let hnappur = "Skoða";
  if (f.fasi === "opid" || f.fasi === "lokasprettur") hnappur = f.stada === "undir" ? "Hækka boð" : f.stada === "leidir" ? "Skoða" : "Bjóða";
  if (f.fasi === "lokad") hnappur = f.mitt !== null ? "Hækka boð" : "Bjóða blint";

  return (
    <button type="button" className={cls("row", big && "big")} onClick={onOpen} style={{ "--i": i } as React.CSSProperties}>
      <span className="row-nr num">{f.id}</span>
      <span className="row-line">
        <span className="row-name">{f.nafn}</span>
        <span className="dots" aria-hidden="true" />
      </span>
      <span className="row-price">
        <Price value={verd} />
      </span>
      <span className="row-meta">
        <span>{ahugatexti(f.ahugasamir, f.ahugi)}</span>
        {f.stada === "leidir" && <span className="chip lead">{f.fasi === "buid" ? "Þið fenguð flokkinn" : "Þið leiðið"}</span>}
        {f.stada === "undir" && (
          <>
            <span className="chip out">{f.fasi === "buid" ? "Annar fékk flokkinn" : "Yfirboðið"}</span>
            <span className="struck num">{kr(f.mitt ?? 0)} kr.</span>
          </>
        )}
        {f.fasi === "lokad" && f.mitt !== null && <span className="chip">Ykkar boð {kr(f.mitt)} kr.</span>}
        {!big && f.passar && !f.ahugi && <span className="chip fit">Passar ykkur</span>}
        {!big && f.ahugi && f.mitt === null && <span className="chip">Áhugi skráður</span>}
      </span>
      <span className="row-pricelabel">{verdheiti}</span>
      {big && (
        <span className="row-cta">
          <span className={cls("btn sm", hnappur === "Skoða" && "quiet")}>{hnappur}</span>
        </span>
      )}
    </button>
  );
}
