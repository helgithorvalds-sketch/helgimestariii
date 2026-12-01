import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Fasi, Timar } from "../api";
import { FASAR, fasabil, kr, naest, nidurtalning } from "../format";

export const cls = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

// Klukka þjónsins: niðurtalningin fylgir henni, ekki klukku tækisins.
let skekkja = 0;
export function stillaKlukku(iso: string) {
  skekkja = new Date(iso).getTime() - Date.now();
}

export function useNu(ms = 1000): number {
  const [nu, setNu] = useState(() => Date.now() + skekkja);
  useEffect(() => {
    const t = setInterval(() => setNu(Date.now() + skekkja), ms);
    return () => clearInterval(t);
  }, [ms]);
  return nu;
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <b>
        SV<i>I</i>F
      </b>
      <span>Foreldrabók, uppboð</span>
    </span>
  );
}

/** Verð sem rúllar þegar það breytist. `null` þýðir að verðið er falið. */
export function Price({ value, xl }: { value: number | null; xl?: boolean }) {
  if (value === null) {
    return (
      <span className={cls("price", xl && "xl")}>
        <span className="redact" role="img" aria-label="Verð falið" />
      </span>
    );
  }
  return (
    <span className={cls("price", xl && "xl")}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          className="price-roll num"
          initial={{ y: "80%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-80%", opacity: 0 }}
          transition={{ duration: 0.34, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {kr(value)}
        </motion.span>
      </AnimatePresence>
      <small>kr.</small>
    </span>
  );
}

function Digits({ s }: { s: string }) {
  return (
    <>
      {s.split("").map((c, i) => (
        <i key={i}>{c}</i>
      ))}
    </>
  );
}

export function Countdown({ fasi, timar, onZero }: { fasi: Fasi; timar: Timar; onZero?: () => void }) {
  const nu = useNu();
  const n = naest(fasi, timar);
  const c = n ? nidurtalning(n.til, nu) : null;
  const buid = c?.buid ?? false;

  useEffect(() => {
    if (buid) onZero?.();
    // onZero er viljandi ekki í listanum: það á bara að kalla þegar talningin klárast.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buid]);

  if (!n || !c) {
    return (
      <div className="count">
        <div className="count-label">Uppboði er lokið</div>
      </div>
    );
  }
  return (
    <div className="count" role="timer">
      <div className="count-label">{n.texti}</div>
      <div className="count-digits num">
        {c.d > 0 && (
          <>
            <Digits s={String(c.d)} />
            <span className="unit">{c.d === 1 ? "dag" : "daga"}</span>
          </>
        )}
        <Digits s={c.h} />
        <i className="sep">:</i>
        <Digits s={c.m} />
        <i className="sep">:</i>
        <Digits s={c.s} />
      </div>
    </div>
  );
}

export function PhaseBar({ fasi, timar, onZero }: { fasi: Fasi; timar: Timar; onZero?: () => void }) {
  const idx = FASAR.findIndex((f) => f.fasi === fasi);
  return (
    <div className="phasebar">
      <div className="wrap phasebar-in">
        <ol className="phases">
          {FASAR.map((f, i) => (
            <li
              key={f.fasi}
              className={fasi === "buid" || i < idx ? "done" : i === idx ? "now" : undefined}
              aria-current={i === idx ? "step" : undefined}
            >
              <b>{f.nafn}</b>
              <span>{fasabil(f.fasi, timar)}</span>
            </li>
          ))}
        </ol>
        <Countdown fasi={fasi} timar={timar} onZero={onZero} />
      </div>
    </div>
  );
}

export interface Sida {
  id: number;
  /** 0 = laus, 1 = áhugi, 2 = boð komið */
  s: number;
  titill: string;
  mine?: boolean;
  out?: boolean;
}

/** Bókin, síðu fyrir síðu. Hver flokkur er ein síða. */
export function Flatplan({ sidur, hero, onPick }: { sidur: Sida[]; hero?: boolean; onPick?: (id: number) => void }) {
  return (
    <div className={cls("flat", hero && "big")}>
      {sidur.map((p, i) => {
        const props = {
          className: cls("pg", p.mine && "mine", p.out && "out"),
          "data-s": p.s,
          style: { "--i": i } as React.CSSProperties,
          title: p.titill,
        };
        return onPick ? (
          <button key={p.id} type="button" {...props} aria-label={p.titill} onClick={() => onPick(p.id)}>
            {p.id}
          </button>
        ) : (
          <span key={p.id} {...props} aria-hidden="true" />
        );
      })}
    </div>
  );
}

export function Legend({ medMinum }: { medMinum?: boolean }) {
  return (
    <div className="legend">
      <span>
        <i /> Enginn áhugi enn
      </span>
      <span>
        <i className="s1" /> Áhugi skráður
      </span>
      <span>
        <i className="s2" /> Boð komið
      </span>
      {medMinum && (
        <span>
          <i className="mine" /> Flokkarnir ykkar
        </span>
      )}
    </div>
  );
}

export function Toast({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="toast"
      role="status"
      initial={{ opacity: 0, y: -14, x: "-50%" }}
      animate={{ opacity: 1, y: 0, x: "-50%" }}
      exit={{ opacity: 0, y: -14, x: "-50%" }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}

// Nafn, sími og netfang tengiliðs koma úr .env (VITE_SAMBAND), ekki úr kóðanum, því repóið er opið.
const SAMBAND = (import.meta.env.VITE_SAMBAND as string | undefined) ?? "";

export function Foot() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>SVIF Foreldrabók. Uppboð á einkarétti í flokkum bókarinnar.</div>
        {SAMBAND && <div>{SAMBAND}</div>}
      </div>
    </footer>
  );
}
