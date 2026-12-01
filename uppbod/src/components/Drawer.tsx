import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { api, type Flokkur, type Stada } from "../api";
import { ahugatexti, dagsetning, dagsetningLong, kr, timastimpill } from "../format";
import { Price } from "./bits";

interface Props {
  f: Flokkur;
  stada: Stada;
  lykill: string;
  onStada: (s: Stada) => void;
  onClose: () => void;
  onBod: (texti: string) => void;
}

const SIMI = typeof window !== "undefined" && window.matchMedia("(max-width: 620px)").matches;

/** Einn flokkur: staða, síðan í bókinni, boð og boðsaga. */
export function Drawer({ f, stada, lykill, onStada, onClose, onBod }: Props) {
  const loka = useRef<HTMLButtonElement>(null);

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

  const ma_bjoda = f.fasi === "opid" || f.fasi === "lokad" || f.fasi === "lokasprettur";
  const synilegt = f.fasi === "opid" || f.fasi === "lokasprettur" || f.fasi === "buid";
  const verd = f.fasi === "forskodun" || f.fasi === "lokad" ? null : (f.haesta ?? f.byrjunarverd);
  const verdheiti =
    f.fasi === "forskodun" || f.fasi === "lokad"
      ? "Verð falið"
      : f.haesta !== null
        ? f.fasi === "buid"
          ? "Lokaverð einkaréttar"
          : "Hæsta boð í einkaréttinn"
        : "Byrjunarverð einkaréttar";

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
            Flokkur {f.id} af {stada.flokkar.length}, {f.hluti}
          </span>
          <button ref={loka} className="x" onClick={onClose} aria-label="Loka">
            ✕
          </button>
        </div>

        <div className="drawer-body">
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
                  {dagsetning(
                    f.fasi === "forskodun" ? stada.timar.verd_birtast : f.fasi === "lokad" ? stada.timar.verd_aftur : f.lokar,
                  )}
                </dd>
              </div>
            </dl>

            <figure className="page" aria-label="Síðan í bókinni" style={{ marginBlock: 12 }}>
              <i className="crop tl" />
              <i className="crop tr" />
              <i className="crop bl" />
              <i className="crop br" />
              <span>{f.nafn}</span>
              <b>{stada.fyrirtaeki.nafn}</b>
              <i className="bar" />
              <i className="bar" />
              <i className="bar short" />
              <span className="coupon">Afsláttur fyrir foreldra</span>
            </figure>
          </div>

          {synilegt && f.stada === "leidir" && (
            <p className="notice good">
              {f.fasi === "buid"
                ? `${stada.fyrirtaeki.nafn} fékk flokkinn með ${kr(f.mitt ?? 0)} kr. boði. Við höfum samband.`
                : `Þið eigið hæsta boðið, ${kr(f.mitt ?? 0)} kr. Þið fáið póst ef einhver býður hærra.`}
            </p>
          )}
          {synilegt && f.stada === "undir" && (
            <p className="notice err">
              {f.fasi === "buid" ? "Annað fyrirtæki fékk flokkinn. " : "Annað fyrirtæki hefur boðið hærra. "}
              Ykkar boð var <span className="struck num">{kr(f.mitt ?? 0)} kr.</span>
              {f.haesta !== null && ` Hæsta boð er ${kr(f.haesta)} kr.`}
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
              Verð og boð opna {dagsetningLong(stada.timar.verd_birtast)}. Þangað til getið þið skráð áhuga og fylgst með
              hve mörg fyrirtæki vilja flokkinn.
            </p>
          )}

          {ma_bjoda && f.lagmark !== null && (
            <Bjoda key={f.id} f={f} stada={stada} lykill={lykill} onStada={onStada} onBod={onBod} />
          )}

          {f.fasi !== "buid" && f.mitt === null && <Ahugi f={f} lykill={lykill} onStada={onStada} />}

          {f.fasi !== "forskodun" && (
            <div>
              <h3 className="subtitle">Boðsaga</h3>
              {f.saga.length === 0 ? (
                <p className="muted small" style={{ marginTop: 8 }}>
                  {f.fasi === "lokad"
                    ? "Þið hafið ekki boðið í þennan flokk. Boð annarra sjást ekki í lokuðum fasa."
                    : "Ekkert boð er komið. Fyrsta boðið má vera byrjunarverðið."}
                </p>
              ) : (
                <ol className="history">
                  {f.saga.map((b, i) => (
                    <li key={i} className={b.eg ? "me" : undefined}>
                      <span>{b.eg ? "Þið" : `Bjóðandi ${b.bjodandi}`}</span>
                      <time dateTime={b.timi}>{timastimpill(b.timi)}</time>
                      <span className="num">{kr(b.upphaed)} kr.</span>
                    </li>
                  ))}
                </ol>
              )}
              {synilegt && f.saga.length > 0 && (
                <p className="muted small" style={{ marginTop: 10 }}>
                  Aðrir bjóðendur eru nafnlausir. Þeir sjá ykkur líka bara sem númer.
                </p>
              )}
            </div>
          )}
        </div>
      </motion.aside>
    </>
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

function Bjoda({ f, stada, lykill, onStada, onBod }: Omit<Props, "onClose">) {
  const lagmark = f.lagmark ?? 0;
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
  const samtals = stada.sidu_verd + upphaed;

  async function bjoda() {
    setSendi(true);
    setVilla("");
    try {
      const s = await api.bjoda(lykill, f.id, upphaed);
      onStada(s);
      setStadfesti(false);
      setHaekkad(false);
      onBod(`Boð móttekið: ${kr(upphaed)} kr. í ${f.nafn}`);
    } catch (e) {
      setVilla((e as Error).message);
      setStadfesti(false);
    }
    setSendi(false);
  }

  return (
    <div className="bidbox">
      <div className="field">
        <label htmlFor="bod-upphaed">
          {f.mitt !== null ? "Hækka boðið í einkaréttinn" : "Ykkar boð í einkaréttinn"}
        </label>
        <div className="amount">
          <input
            id="bod-upphaed"
            inputMode="numeric"
            autoComplete="off"
            className="num"
            value={kr(upphaed)}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/\D/g, "").slice(0, 8));
              setUpphaed(n);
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
              : f.fasi === "lokad"
                ? `Lægsta boð er ${kr(lagmark)} kr. Aðrir sjá ekki upphæðina.`
                : `Lægsta boð núna er ${kr(lagmark)} kr.`}
      </p>

      <div className="sum num">
        <div>
          <span>Síðan í bókinni</span>
          <span>{kr(stada.sidu_verd)} kr.</span>
        </div>
        <div>
          <span>Einkaréttur í flokknum</span>
          <span>{kr(upphaed)} kr.</span>
        </div>
        <div>
          <span>Samtals ef þið fáið flokkinn</span>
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
            Boðið er bindandi. Ef {stada.fyrirtaeki.nafn} á hæsta boðið þegar flokknum lokar greiðið þið {kr(samtals)} kr.
            fyrir síðuna og einkaréttinn.
          </p>
          <div className="actions">
            <button className="btn" onClick={bjoda} disabled={sendi}>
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
