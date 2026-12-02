import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { api, type Bod, type Flokkur, type Kafli, type Stada } from "../api";
import { ahugatexti, dagsetning, dagsetningLong, kr, timastimpill } from "../format";
import { Price } from "./bits";

/** Það sem er opið í skúffunni: einn flokkur eða heill kafli. */
export type Opinn = { tegund: "flokkur"; id: number } | { tegund: "kafli"; rod: number };

interface Props {
  opinn: Opinn;
  stada: Stada;
  lykill: string;
  onStada: (s: Stada) => void;
  onOpna: (o: Opinn) => void;
  onClose: () => void;
  onBod: (texti: string) => void;
}

const SIMI = typeof window !== "undefined" && window.matchMedia("(max-width: 620px)").matches;

export function Drawer({ opinn, stada, lykill, onStada, onOpna, onClose, onBod }: Props) {
  const loka = useRef<HTMLButtonElement>(null);
  const flokkur = opinn.tegund === "flokkur" ? stada.flokkar.find((f) => f.id === opinn.id) : undefined;
  const kafli = stada.kaflar.find((k) => k.rod === (opinn.tegund === "kafli" ? opinn.rod : flokkur?.kafli));

  useEffect(() => {
    const fyrri = document.activeElement as HTMLElement | null;
    loka.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = overflow;
      fyrri?.focus?.();
    };
  }, [onClose]);

  if (!kafli) return null;
  const sameiginlegt = { stada, lykill, onStada, onOpna, onBod };

  return (
    <>
      <motion.div
        className="scrim"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-nafn"
        initial={SIMI ? { y: "100%" } : { x: "100%" }}
        animate={SIMI ? { y: 0 } : { x: 0 }}
        exit={SIMI ? { y: "100%" } : { x: "100%" }}
        transition={{ duration: 0.34, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div className="drawer-head">
          <span>
            {flokkur
              ? `Flokkur ${flokkur.id} af ${stada.flokkar.length}, ${flokkur.hluti}`
              : `Kafli ${kafli.rod} af ${stada.kaflar.filter((k) => k.heild).length}, ${kafli.fjoldi} flokkar`}
          </span>
          <button ref={loka} className="x" onClick={onClose} aria-label="Loka">
            ✕
          </button>
        </div>
        <div className="drawer-body" key={flokkur ? `f${flokkur.id}` : `k${kafli.rod}`}>
          {flokkur ? <FlokkurBody f={flokkur} k={kafli} {...sameiginlegt} /> : <KafliBody k={kafli} {...sameiginlegt} />}
        </div>
      </motion.aside>
    </>
  );
}

type BodyProps = Omit<Props, "opinn" | "onClose">;

// ───────────────────────── Einn flokkur ─────────────────────────

function FlokkurBody({ f, k, stada, lykill, onStada, onOpna, onBod }: BodyProps & { f: Flokkur; k: Kafli }) {
  const ma_bjoda = f.fasi === "opid" || f.fasi === "lokad" || f.fasi === "lokasprettur";
  const synilegt = f.fasi === "opid" || f.fasi === "lokasprettur" || f.fasi === "buid";
  const falid = f.fasi === "forskodun" || f.fasi === "lokad";
  const verd = falid ? null : (f.haesta ?? f.byrjunarverd);
  const verdheiti = falid
    ? "Verð falið"
    : f.haesta !== null
      ? f.fasi === "buid"
        ? "Lokaverð einkaréttar"
        : "Hæsta boð í einkaréttinn"
      : "Byrjunarverð einkaréttar";
  const annarAKafla = f.kafli_heldur === true && k.stada !== "leidir";
  const nafn = stada.fyrirtaeki.nafn;

  return (
    <>
      <div className="stack">
        <h2 className="title" id="drawer-nafn">
          {f.nafn}
        </h2>
        <p className="muted">{f.lysing}</p>
      </div>

      <div className="facts">
        <dl className="fact-list">
          <div className="fact">
            <dt>{verdheiti}</dt>
            <dd>
              <Price value={verd} xl />
            </dd>
          </div>
          <div className="fact">
            <dt>Áhugi</dt>
            <dd>{ahugatexti(f.ahugasamir, f.ahugi)}</dd>
          </div>
          <div className="fact">
            <dt>{f.fasi === "forskodun" ? "Verð birtast" : f.fasi === "lokad" ? "Verð birtast aftur" : f.fasi === "buid" ? "Lauk" : "Lokar"}</dt>
            <dd>
              {dagsetning(f.fasi === "forskodun" ? stada.timar.verd_birtast : f.fasi === "lokad" ? stada.timar.verd_aftur : f.lokar)}
            </dd>
          </div>
        </dl>

        <figure className="page" aria-label="Síðan í bókinni">
          <i className="crop tl" />
          <i className="crop tr" />
          <i className="crop bl" />
          <i className="crop br" />
          <span>{f.nafn}</span>
          <b>{nafn}</b>
          <i className="bar" />
          <i className="bar" />
          <i className="bar short" />
          <span className="coupon">Afsláttur fyrir foreldra</span>
        </figure>
      </div>

      {/* Kaflaboð breytir stöðunni í öllum flokkum kaflans. */}
      {synilegt && k.stada === "leidir" && (
        <p className="notice good">
          {f.fasi === "buid" ? `${nafn} fékk allan kaflann ${k.nafn}. ` : `Þið eigið boð í allan kaflann ${k.nafn}, ${kr(k.mitt ?? 0)} kr. `}
          Það nær yfir þennan flokk.
        </p>
      )}
      {synilegt && annarAKafla && (
        <div className="notice err stack" style={{ gap: 10 }}>
          <p>
            {f.fasi === "buid" ? "Annað fyrirtæki fékk allan kaflann " : "Annað fyrirtæki á boð í allan kaflann "}
            {k.nafn}: {kr(k.haesta ?? 0)} kr.
            {f.fasi !== "buid" &&
              ` Flokkaboð gilda aðeins ef samanlögð boð í flokka kaflans fara yfir þá upphæð. Þau eru nú ${kr(k.flokkabod ?? 0)} kr.`}
          </p>
          {f.fasi !== "buid" && (
            <div>
              <button className="btn quiet sm" onClick={() => onOpna({ tegund: "kafli", rod: k.rod })}>
                Bjóða í allan kaflann
              </button>
            </div>
          )}
        </div>
      )}
      {synilegt && !f.kafli_heldur && f.stada === "leidir" && (
        <p className="notice good">
          {f.fasi === "buid"
            ? `${nafn} fékk flokkinn með ${kr(f.mitt ?? 0)} kr. boði. Við höfum samband.`
            : `Þið eigið hæsta boðið, ${kr(f.mitt ?? 0)} kr. Þið fáið póst ef einhver býður hærra.`}
        </p>
      )}
      {synilegt && f.stada === "undir" && f.astaeda === "bod" && (
        <p className="notice err">
          {f.fasi === "buid" ? "Annað fyrirtæki fékk flokkinn. " : "Annað fyrirtæki hefur boðið hærra. "}
          Ykkar boð var <span className="struck num">{kr(f.mitt ?? 0)} kr.</span>
          {f.haesta !== null && ` Hæsta boð er ${kr(f.haesta)} kr., ${kr(f.haesta - (f.mitt ?? 0))} kr. hærra.`}
        </p>
      )}
      {f.fasi === "lokad" && (
        <p className="notice">
          {f.mitt !== null ? `Ykkar boð er ${kr(f.mitt)} kr. ` : ""}
          Verðin eru falin til {dagsetningLong(stada.timar.verd_aftur)}. Þið getið boðið eða hækkað núna, en enginn sér
          upphæðirnar fyrr en þá.
        </p>
      )}
      {f.fasi === "forskodun" && (
        <p className="notice">
          Verð og boð opna {dagsetningLong(stada.timar.verd_birtast)}. Þangað til getið þið skráð áhuga og fylgst með hve
          mörg fyrirtæki vilja flokkinn.
        </p>
      )}

      {ma_bjoda && f.lagmark !== null && (
        <Bjoda
          merki={f.mitt !== null ? "Hækka boðið í einkaréttinn" : "Ykkar boð í einkaréttinn"}
          lagmark={f.lagmark}
          blint={f.fasi === "lokad"}
          sidur={1}
          einka="Einkaréttur í flokknum"
          fa="flokkinn"
          stada={stada}
          bjoda={async (n) => {
            onStada(await api.bjoda(lykill, f.id, n));
            onBod(`Boð móttekið: ${kr(n)} kr. í ${f.nafn}`);
          }}
        />
      )}

      {f.fasi !== "buid" && f.mitt === null && k.mitt === null && <Ahugi f={f} lykill={lykill} onStada={onStada} />}

      {ma_bjoda && k.heild && !annarAKafla && k.stada !== "leidir" && k.lagmark !== null && (
        <p className="small muted">
          Viljið þið vera eina fyrirtækið í öllum {k.fjoldi} flokkum kaflans {k.nafn}?{" "}
          <button className="linkbtn" onClick={() => onOpna({ tegund: "kafli", rod: k.rod })}>
            Skoða boð í allan kaflann
          </button>
        </p>
      )}

      {f.fasi !== "forskodun" && (
        <Saga
          saga={f.saga}
          tomt={
            f.fasi === "lokad"
              ? "Þið hafið ekki boðið í þennan flokk. Boð annarra sjást ekki í lokuðum fasa."
              : "Ekkert boð er komið. Fyrsta boðið má vera byrjunarverðið."
          }
          synilegt={synilegt}
        />
      )}
    </>
  );
}

// ───────────────────────── Heill kafli ─────────────────────────

function KafliBody({ k, stada, lykill, onStada, onOpna, onBod }: BodyProps & { k: Kafli }) {
  const ma_bjoda = k.fasi === "opid" || k.fasi === "lokad" || k.fasi === "lokasprettur";
  const synilegt = k.fasi === "opid" || k.fasi === "lokasprettur" || k.fasi === "buid";
  const falid = k.fasi === "forskodun" || k.fasi === "lokad";
  const flokkar = stada.flokkar.filter((f) => f.kafli === k.rod);
  const verd = falid ? null : k.heldur ? k.haesta : k.kaflaverd;
  const verdheiti = falid ? "Verð falið" : k.heldur ? (k.fasi === "buid" ? "Lokaverð kaflans" : "Hæsta boð í allan kaflann") : "Allur kaflinn kostar núna";

  return (
    <>
      <div className="stack">
        <h2 className="title" id="drawer-nafn">
          {k.nafn}
        </h2>
        <p className="muted">
          Allur kaflinn: ein síða í bókinni og einkaréttur í öllum {k.fjoldi} flokkum hans. Ekkert annað fyrirtæki kemst
          að í kaflanum.
        </p>
      </div>

      <dl className="fact-list">
        <div className="fact">
          <dt>{verdheiti}</dt>
          <dd>
            <Price value={verd} xl />
          </dd>
        </div>
        {synilegt && (
          <div className="fact">
            <dt>Samanlögð hæstu boð í flokkana</dt>
            <dd className="num">{kr(k.flokkabod ?? 0)} kr.</dd>
          </div>
        )}
        <div className="fact">
          <dt>{k.fasi === "forskodun" ? "Verð birtast" : k.fasi === "lokad" ? "Verð birtast aftur" : k.fasi === "buid" ? "Lauk" : "Lokar"}</dt>
          <dd>{dagsetning(k.fasi === "forskodun" ? stada.timar.verd_birtast : k.fasi === "lokad" ? stada.timar.verd_aftur : k.lokar)}</dd>
        </div>
      </dl>

      {synilegt && k.stada === "leidir" && (
        <p className="notice good">
          {k.fasi === "buid"
            ? `${stada.fyrirtaeki.nafn} fékk allan kaflann með ${kr(k.mitt ?? 0)} kr. boði. Við höfum samband.`
            : `Þið eigið kaflann með ${kr(k.mitt ?? 0)} kr. boði. Þið fáið póst ef einhver býður hærra eða ef flokkaboðin fara samanlagt yfir boðið ykkar.`}
        </p>
      )}
      {synilegt && k.stada === "undir" && (
        <p className="notice err">
          {k.heldur
            ? `Annað fyrirtæki bauð hærra í kaflann. Hæsta boð er ${kr(k.haesta ?? 0)} kr., ${kr((k.haesta ?? 0) - (k.mitt ?? 0))} kr. hærra en ykkar. `
            : `Flokkaboðin fóru samanlagt í ${kr(k.flokkabod ?? 0)} kr. og kaflaboðið ykkar stendur ekki lengur. `}
          Ykkar boð var <span className="struck num">{kr(k.mitt ?? 0)} kr.</span>
        </p>
      )}
      {synilegt && k.heldur && k.stada === null && (
        <p className="notice">
          Annað fyrirtæki á boð í allan kaflann. Á meðan það stendur gilda boð í einstaka flokka hans ekki.
        </p>
      )}
      {k.fasi === "lokad" && (
        <p className="notice">
          {k.mitt !== null ? `Ykkar kaflaboð er ${kr(k.mitt)} kr. ` : ""}
          Verðin eru falin til {dagsetningLong(stada.timar.verd_aftur)}. Þið getið boðið í kaflann núna, en enginn sér
          upphæðina fyrr en þá.
        </p>
      )}
      {k.fasi === "forskodun" && (
        <p className="notice">Verð og boð opna {dagsetningLong(stada.timar.verd_birtast)}.</p>
      )}

      {ma_bjoda && k.lagmark !== null && (
        <Bjoda
          merki={k.mitt !== null ? "Hækka boðið í allan kaflann" : "Ykkar boð í allan kaflann"}
          lagmark={k.lagmark}
          blint={k.fasi === "lokad"}
          sidur={1}
          einka="Einkaréttur í öllum kaflanum"
          fa="kaflann"
          stada={stada}
          bjoda={async (n) => {
            onStada(await api.bjodaKafla(lykill, k.rod, n));
            onBod(`Boð móttekið: ${kr(n)} kr. í allan kaflann ${k.nafn}`);
          }}
        />
      )}

      {k.fasi !== "forskodun" && k.fasi !== "buid" && (
        <p className="small muted">
          Kaflinn kostar aldrei minna en samanlögð hæstu boð í flokkana hans, svo hann hækkar þegar boðið er í þá.
          Kaflaboð stendur á meðan það er jafnt eða hærra en flokkaboðin samanlagt.
        </p>
      )}

      <div>
        <h3 className="subtitle">Flokkarnir í kaflanum</h3>
        <ul className="history">
          {flokkar.map((f) => (
            <li key={f.id}>
              <button className="linkbtn" style={{ textAlign: "left" }} onClick={() => onOpna({ tegund: "flokkur", id: f.id })}>
                {f.nafn}
              </button>
              <time>{falid ? "" : f.haesta !== null ? "hæsta boð" : "byrjunarverð"}</time>
              <span className="num">{falid ? <span className="redact" style={{ width: "4ch" }} /> : `${kr(f.haesta ?? f.byrjunarverd ?? 0)} kr.`}</span>
            </li>
          ))}
        </ul>
      </div>

      {k.fasi !== "forskodun" && (
        <Saga
          saga={k.saga}
          tomt={
            k.fasi === "lokad"
              ? "Þið hafið ekki boðið í kaflann. Boð annarra sjást ekki í lokuðum fasa."
              : "Enginn hefur boðið í allan kaflann."
          }
          synilegt={synilegt}
          heiti="Saga kaflaboða"
        />
      )}
    </>
  );
}

// ───────────────────────── Sameiginlegir hlutar ─────────────────────────

function Saga({ saga, tomt, synilegt, heiti = "Boðsaga" }: { saga: Bod[]; tomt: string; synilegt: boolean; heiti?: string }) {
  return (
    <div>
      <h3 className="subtitle">{heiti}</h3>
      {saga.length === 0 ? (
        <p className="muted small" style={{ marginTop: 8 }}>
          {tomt}
        </p>
      ) : (
        <ol className="history">
          {saga.map((b, i) => (
            <li key={i} className={b.eg ? "me" : undefined}>
              <span>{b.eg ? "Þið" : `Bjóðandi ${b.bjodandi}`}</span>
              <time dateTime={b.timi}>{timastimpill(b.timi)}</time>
              <span className="num">{kr(b.upphaed)} kr.</span>
            </li>
          ))}
        </ol>
      )}
      {synilegt && saga.length > 0 && (
        <p className="muted small" style={{ marginTop: 10 }}>
          Aðrir bjóðendur eru nafnlausir. Þeir sjá ykkur líka bara sem númer.
        </p>
      )}
    </div>
  );
}

function Ahugi({ f, lykill, onStada }: { f: Flokkur; lykill: string; onStada: (s: Stada) => void }) {
  const [sendi, setSendi] = useState(false);
  const [villa, setVilla] = useState("");

  async function skipta() {
    setSendi(true);
    setVilla("");
    try {
      onStada(await api.ahugi(lykill, f.id, !f.ahugi));
    } catch (e) {
      setVilla((e as Error).message);
    }
    setSendi(false);
  }

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="actions">
        <button className={f.ahugi ? "btn quiet sm" : "btn quiet"} onClick={skipta} disabled={sendi}>
          {f.ahugi ? "Afskrá áhuga á flokknum" : "Skrá áhuga án þess að bjóða"}
        </button>
      </div>
      {!f.ahugi && (
        <p className="muted small">Þið bætist við fjölda áhugasamra. Nafnið ykkar sést ekki öðrum fyrirtækjum.</p>
      )}
      {villa && <p className="notice err">{villa}</p>}
    </div>
  );
}

interface BjodaProps {
  merki: string;
  lagmark: number;
  blint: boolean;
  /** Fjöldi síðna sem fylgja: 1 fyrir flokk, allir flokkar kaflans fyrir kaflaboð. */
  sidur: number;
  einka: string;
  /** „flokkinn“ eða „kaflann“, í setningum eins og „ef þið fáið flokkinn“. */
  fa: string;
  stada: Stada;
  bjoda: (upphaed: number) => Promise<void>;
}

/** Boðsreiturinn. Sami fyrir flokk og kafla: upphæð, samtala og staðfesting á bindandi boði. */
function Bjoda({ merki, lagmark, blint, sidur, einka, fa, stada, bjoda }: BjodaProps) {
  const [upphaed, setUpphaed] = useState(lagmark);
  const [stadfesti, setStadfesti] = useState(false);
  const [sendi, setSendi] = useState(false);
  const [villa, setVilla] = useState("");
  const [haekkad, setHaekkad] = useState(false);

  // Ef einhver býður á meðan skúffan er opin hækkar lágmarkið: reiturinn fylgir með.
  useEffect(() => {
    setUpphaed((u) => {
      if (u < lagmark) {
        setHaekkad(true);
        setStadfesti(false);
        return lagmark;
      }
      return u;
    });
  }, [lagmark]);

  const of_lagt = upphaed < lagmark;
  const ekki_500 = upphaed % 500 !== 0;
  const sidukostnadur = sidur * stada.sidu_verd;
  const samtals = sidukostnadur + upphaed;

  async function senda() {
    setSendi(true);
    setVilla("");
    try {
      await bjoda(upphaed);
      setHaekkad(false);
    } catch (e) {
      setVilla((e as Error).message);
    }
    setStadfesti(false);
    setSendi(false);
  }

  return (
    <div className="bidbox">
      <div className="field">
        <label htmlFor="bod-upphaed">{merki}</label>
        <div className="amount">
          <input
            id="bod-upphaed"
            inputMode="numeric"
            autoComplete="off"
            className="num"
            value={kr(upphaed)}
            onChange={(e) => {
              setUpphaed(Number(e.target.value.replace(/\D/g, "").slice(0, 8)));
              setStadfesti(false);
              setHaekkad(false);
            }}
            aria-describedby="bod-hjalp"
          />
          <span>kr.</span>
        </div>
      </div>

      <div className="steps">
        {[2500, 5000, 10000].map((n) => (
          <button
            key={n}
            type="button"
            className="btn quiet sm"
            onClick={() => {
              setUpphaed((u) => Math.max(u, lagmark) + n);
              setStadfesti(false);
            }}
          >
            +{kr(n)}
          </button>
        ))}
      </div>

      <p id="bod-hjalp" className={of_lagt || ekki_500 ? "notice err" : "muted small"}>
        {ekki_500
          ? "Boð þarf að vera í heilum 500 krónum."
          : of_lagt
            ? `Lægsta boð núna er ${kr(lagmark)} kr.`
            : haekkad
              ? `Nýtt boð barst rétt í þessu. Lægsta boð er nú ${kr(lagmark)} kr.`
              : blint
                ? `Lægsta boð er ${kr(lagmark)} kr. Aðrir sjá ekki upphæðina.`
                : `Lægsta boð núna er ${kr(lagmark)} kr.`}
      </p>

      <div className="sum num">
        <div>
          <span>{sidur === 1 ? "Síðan í bókinni" : `${sidur} síður í bókinni`}</span>
          <span>{kr(sidukostnadur)} kr.</span>
        </div>
        <div>
          <span>{einka}</span>
          <span>{kr(upphaed)} kr.</span>
        </div>
        <div>
          <span>Samtals ef þið fáið {fa}</span>
          <span>{kr(samtals)} kr.</span>
        </div>
      </div>

      {villa && <p className="notice err">{villa}</p>}

      {!stadfesti ? (
        <button className="btn wide" disabled={of_lagt || ekki_500} onClick={() => setStadfesti(true)}>
          Bjóða {kr(upphaed)} kr.
        </button>
      ) : (
        <div className="confirm">
          <p className="notice">
            Boðið er bindandi. Ef {stada.fyrirtaeki.nafn} á hæsta boðið þegar uppboði lýkur greiðið þið {kr(samtals)} kr.
            fyrir {sidur === 1 ? "síðuna" : `${sidur} síður`} og einkaréttinn.
          </p>
          <div className="actions">
            <button className="btn" onClick={senda} disabled={sendi}>
              {sendi ? "Skrái boð…" : `Staðfesta ${kr(upphaed)} kr. boð`}
            </button>
            <button className="btn quiet" onClick={() => setStadfesti(false)} disabled={sendi}>
              Hætta við
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
