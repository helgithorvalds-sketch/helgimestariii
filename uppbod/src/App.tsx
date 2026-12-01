import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { DEMO, Villa, api, type Stada } from "./api";
import { Admin } from "./components/Admin";
import { Board } from "./components/Board";
import { Gate } from "./components/Gate";
import { Onboard } from "./components/Onboard";
import { stillaKlukku } from "./components/bits";

// Sýnishornsstikan er bara sótt í "demo" ham. Skilyrðið er skrifað út svo hún detti alveg úr raunútgáfunni.
const DemoBar = import.meta.env.MODE === "demo" ? lazy(() => import("./components/DemoBar")) : null;

const LS = "svif.uppbod.lykill";

/** Lykillinn kemur úr hlekknum (#k=…). Hann er geymdur í vafranum og tekinn úr slóðinni strax. */
function lesaLykil(): string | null {
  const m = /[#&]k=([A-Za-z0-9_-]{40,})/.exec(location.hash);
  if (m) {
    try {
      localStorage.setItem(LS, m[1]);
    } catch {
      /* ekki hægt að geyma: lykillinn gildir þá bara þessa heimsókn */
    }
    history.replaceState(null, "", location.pathname + location.search);
    return m[1];
  }
  try {
    return localStorage.getItem(LS);
  } catch {
    return null;
  }
}

export default function App() {
  const [stjorn] = useState(() => !DEMO && location.hash.startsWith("#stjorn"));
  const [lykill, setLykill] = useState<string | null>(() => (DEMO || stjorn ? null : lesaLykil()));
  const [skilabod, setSkilabod] = useState<string | null>(null);

  const ut = useCallback((bod?: string) => {
    try {
      localStorage.removeItem(LS);
    } catch {
      /* ekkert geymt */
    }
    setLykill(null);
    setSkilabod(bod ?? null);
    window.scrollTo(0, 0);
  }, []);

  if (stjorn) return <Admin />;
  return (
    <>
      {lykill ? <Seta lykill={lykill} onUt={ut} /> : <Gate skilabod={skilabod} />}
      {DemoBar && (
        <Suspense fallback={null}>
          <DemoBar inni={!!lykill} setInni={(v) => (v ? setLykill("synishorn") : ut())} />
        </Suspense>
      )}
    </>
  );
}

/** Innskráð fyrirtæki: sækir stöðuna, uppfærir hana reglulega og lætur vita ef boð er yfirboðið. */
function Seta({ lykill, onUt }: { lykill: string; onUt: (bod?: string) => void }) {
  const [stada, setStadaRaw] = useState<Stada | null>(null);
  const [villa, setVilla] = useState("");
  const [tilkynning, setTilkynningRaw] = useState<string | null>(null);
  const fyrri = useRef<Stada | null>(null);
  const timi = useRef<ReturnType<typeof setTimeout>>();

  const setTilkynning = useCallback((t: string | null) => {
    setTilkynningRaw(t);
    clearTimeout(timi.current);
    if (t) timi.current = setTimeout(() => setTilkynningRaw(null), 4200);
  }, []);

  const setStada = useCallback(
    (s: Stada) => {
      stillaKlukku(s.nu);
      const f = fyrri.current;
      if (f) {
        const misst = s.flokkar.find((n) => n.stada === "undir" && f.flokkar.find((o) => o.id === n.id)?.stada === "leidir");
        if (misst) setTilkynning(`Annað fyrirtæki bauð hærra í ${misst.nafn}`);
      }
      fyrri.current = s;
      setStadaRaw(s);
    },
    [setTilkynning],
  );

  const saekja = useCallback(async () => {
    try {
      setStada(await api.stada(lykill));
      setVilla("");
    } catch (e) {
      if (e instanceof Villa && e.kodi === "olykill") onUt(e.message);
      else setVilla((e as Error).message);
    }
  }, [lykill, onUt, setStada]);

  useEffect(() => {
    saekja();
    const t = setInterval(() => !document.hidden && saekja(), 15_000);
    const synilegt = () => !document.hidden && saekja();
    document.addEventListener("visibilitychange", synilegt);
    window.addEventListener("uppbod:endurhlada", saekja);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", synilegt);
      window.removeEventListener("uppbod:endurhlada", saekja);
    };
  }, [saekja]);

  if (!stada) {
    return (
      <main className="wrap narrow section">
        <p className={villa ? "notice err" : "muted"}>{villa || "Sæki uppboðið…"}</p>
      </main>
    );
  }
  if (!stada.fyrirtaeki.stadfest) return <Onboard stada={stada} lykill={lykill} onStada={setStada} />;
  return (
    <Board
      stada={stada}
      lykill={lykill}
      onStada={setStada}
      onUt={() => onUt()}
      onEndurhlada={saekja}
      tilkynning={tilkynning}
      setTilkynning={setTilkynning}
    />
  );
}
