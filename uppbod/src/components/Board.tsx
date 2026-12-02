import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { Flokkur, Kafli, Stada } from "../api";
import { ahugatexti, dagsetningLong, kr } from "../format";
import { Flatplan, Foot, Legend, PhaseBar, Price, Toast, Wordmark, cls, type Sida } from "./bits";
import { Drawer, type Opinn } from "./Drawer";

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

/** Uppboðið sjálft: öll bókin, kafla fyrir kafla, með flokkum fyrirtækisins merktum. */
export function Board({ stada, lykill, onStada, onUt, onEndurhlada, tilkynning, setTilkynning }: Props) {
  const [opinn, setOpinn] = useState<Opinn | null>(null);
  const [syn, setSyn] = useState<"oll" | "okkar">("oll");
  const [leit, setLeit] = useState("");

  const minirFjoldi = stada.flokkar.filter((f) => f.ahugi).length;

  const sidur: Sida[] = stada.flokkar.map((f) => ({
    id: f.id,
    s: f.haesta !== null || f.kafli_heldur ? 2 : f.ahugasamir > 0 ? 1 : 0,
    titill: `${f.id}. ${f.nafn}`,
    mine: f.ahugi,
    out: f.stada === "undir",
  }));

  const kaflar = useMemo(() => {
    const q = einfalda(leit.trim());
    return stada.kaflar
      .map((k) => ({
        k,
        flokkar: stada.flokkar.filter(
          (f) =>
            f.kafli === k.rod &&
            (syn === "oll" || f.ahugi) &&
            (!q || einfalda(`${f.nafn} ${f.lysing} ${f.hluti}`).includes(q)),
        ),
      }))
      .filter((x) => x.flokkar.length > 0);
  }, [stada, syn, leit]);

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
              <h1 className="title">Öll bókin</h1>
              <p className="muted">{inngangstexti(stada)}</p>
            </div>
          </div>

          <div className="sheet panel" style={{ marginBottom: 28 }}>
            <Flatplan sidur={sidur} onPick={(id) => setOpinn({ tegund: "flokkur", id })} />
            <Legend medMinum />
          </div>

          <div className="toolbar">
            <div className="tabs" role="tablist" aria-label="Hvaða flokkar sjást">
              <button role="tab" aria-selected={syn === "oll"} onClick={() => setSyn("oll")}>
                Allir flokkar ({stada.flokkar.length})
              </button>
              <button role="tab" aria-selected={syn === "okkar"} onClick={() => setSyn("okkar")}>
                Okkar flokkar ({minirFjoldi})
              </button>
            </div>
            <div className="field search">
              <label htmlFor="leit" className="sr">
                Leita að flokki
              </label>
              <input
                id="leit"
                className="input"
                type="search"
                placeholder="Leita að flokki, t.d. bílstólar"
                value={leit}
                onChange={(e) => setLeit(e.target.value)}
              />
            </div>
          </div>

          {kaflar.length === 0 ? (
            <div className="sheet panel">
              <p>
                {leit
                  ? `Enginn flokkur passar við „${leit}“.`
                  : "Þið hafið ekki skráð áhuga á neinum flokki. Veljið „Allir flokkar“ og smellið á flokk til að skrá áhuga eða bjóða."}
              </p>
            </div>
          ) : (
            <div className="chapters">
              {kaflar.map(({ k, flokkar }) => (
                <section key={k.rod} className="sheet chapterblock" aria-label={k.nafn}>
                  <ChapterHead k={k} onOpen={() => setOpinn({ tegund: "kafli", rod: k.rod })} />
                  <ul className="rows">
                    {flokkar.map((f) => (
                      <li key={f.id}>
                        <Row f={f} i={Math.min(radnr++, 26)} big={f.ahugi} onOpen={() => setOpinn({ tegund: "flokkur", id: f.id })} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </section>
      </main>
      <Foot />

      <AnimatePresence>
        {opinn && (
          <Drawer
            key="skuffa"
            opinn={opinn}
            stada={stada}
            lykill={lykill}
            onStada={onStada}
            onOpna={setOpinn}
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
  const grunnur = `${s.flokkar.length} flokkar í ${s.kaflar.filter((k) => k.heild).length} köflum. Hver kafli er það sem ein tegund fyrirtækis selur. Hægt er að bjóða í allan kaflann eða stakan flokk.`;
  switch (s.fasi) {
    case "forskodun":
      return `${grunnur} Verðin birtast ${dagsetningLong(s.timar.verd_birtast)}.`;
    case "opid":
      return `${grunnur} Síðan kostar ${kr(s.sidu_verd)} kr. og einkarétturinn fer til þess sem á hæsta boðið.`;
    case "lokad":
      return `Verðin eru falin til ${dagsetningLong(s.timar.verd_aftur)}. Þið getið boðið eða hækkað, en enginn sér upphæðirnar fyrr en þá.`;
    case "lokasprettur":
      return `Verðin eru komin aftur. Uppboði lýkur ${dagsetningLong(s.timar.lokar)}.`;
    default:
      return "Uppboði er lokið. Við höfum samband við þau fyrirtæki sem fengu flokk eða kafla.";
  }
}

/** Haus kaflans: nafn, hvað kostar að taka hann allan, og staða kaflaboða. */
function ChapterHead({ k, onOpen }: { k: Kafli; onOpen: () => void }) {
  if (!k.heild) {
    return (
      <header className="chapterhead">
        <div className="chapterhead-name">
          <h2 className="subtitle">{k.nafn}</h2>
          <div className="row-meta" style={{ marginTop: 4 }}>
            <span>{k.fjoldi} flokkar sem standa hver fyrir sig. Ekki er boðið í þá í heild.</span>
          </div>
        </div>
      </header>
    );
  }
  const falid = k.fasi === "forskodun" || k.fasi === "lokad";
  const verd = falid ? null : k.heldur ? k.haesta : k.kaflaverd;
  const heiti = falid ? "Allur kaflinn, verð falið" : k.heldur ? (k.fasi === "buid" ? "Kaflinn fór í heild á" : "Boðið í allan kaflann") : "Allur kaflinn frá";

  let hnappur = "Bjóða í kaflann";
  if (k.fasi === "forskodun" || k.fasi === "buid" || k.stada === "leidir") hnappur = "Skoða kaflann";
  else if (k.stada === "undir") hnappur = "Hækka kaflaboð";

  return (
    <header className="chapterhead">
      <div className="chapterhead-name">
        <h2 className="subtitle">{k.nafn}</h2>
        <div className="row-meta" style={{ marginTop: 4 }}>
          <span>{k.fjoldi} flokkar</span>
          {k.stada === "leidir" && <span className="chip lead">{k.fasi === "buid" ? "Þið fenguð kaflann" : "Þið eigið kaflann"}</span>}
          {k.stada === "undir" && (
            <>
              <span className="chip out">{k.heldur ? "Kaflaboð yfirboðið" : "Kaflaboð fallið"}</span>
              <span className="struck num">{kr(k.mitt ?? 0)} kr.</span>
            </>
          )}
          {k.heldur && k.stada === null && <span className="chip taken">Boðinn í heild</span>}
          {k.fasi === "lokad" && k.mitt !== null && <span className="chip">Ykkar kaflaboð {kr(k.mitt)} kr.</span>}
        </div>
      </div>
      <div className="chapterhead-offer">
        <span className="small muted">{heiti}</span>
        <Price value={verd} />
      </div>
      <button type="button" className={cls("btn sm", k.stada !== "undir" && "quiet")} onClick={onOpen}>
        {hnappur}
      </button>
    </header>
  );
}

function Row({ f, i, big, onOpen }: { f: Flokkur; i: number; big?: boolean; onOpen: () => void }) {
  const falid = f.fasi === "forskodun" || f.fasi === "lokad";
  const verd = falid ? null : (f.haesta ?? f.byrjunarverd);
  const verdheiti = falid ? "Verð falið" : f.haesta !== null ? (f.fasi === "buid" ? "Lokaverð" : "Hæsta boð") : "Byrjunarverð";

  let hnappur = "Skoða";
  if (f.fasi === "opid" || f.fasi === "lokasprettur") {
    hnappur = f.stada === "leidir" ? "Skoða" : f.astaeda === "kafli" ? "Skoða" : f.stada === "undir" ? "Hækka boð" : "Bjóða";
  }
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
        {f.stada === "undir" && f.astaeda === "kafli" && <span className="chip out">Kaflinn tekinn í heild</span>}
        {f.stada === "undir" && f.astaeda === "bod" && (
          <>
            <span className="chip out">{f.fasi === "buid" ? "Annar fékk flokkinn" : "Yfirboðið"}</span>
            <span className="struck num">{kr(f.mitt ?? 0)} kr.</span>
          </>
        )}
        {f.fasi === "lokad" && f.mitt !== null && <span className="chip">Ykkar boð {kr(f.mitt)} kr.</span>}
        {f.passar && !f.ahugi && <span className="chip fit">Passar ykkur</span>}
        {f.ahugi && f.stada === null && f.mitt === null && <span className="chip fit">Ykkar flokkur</span>}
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
