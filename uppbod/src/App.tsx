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

/** Lykillinn fæst í skiptum fyrir kóða fyrirtækisins og er geymdur í vafranum á milli heimsókna. */
function lesaLykil(): string | null {
  try {
    return localStorage.getItem(LS);
  } catch {
    return null;
  }
}

/** Kóði í slóðinni (#kodi=XXXXXXXX) skráir beint inn. Hann er tekinn úr slóðinni strax. */
function kodiUrSlod(): string | null {
  const m = /[#&]kodi=([A-Za-z0-9-]{8,9})/.exec(location.hash);
  if (!m) return null;
  history.replaceState(null, "", location.pathname + location.search);
  return m[1];
}

export default function App() {
  const [stjorn] = useState(() => !DEMO && location.hash.startsWith("#stjorn"));
  const [lykill, setLykill] = useState<string | null>(() => (DEMO || stjorn ? null : lesaLykil()));
  const [skilabod, setSkilabod] = useState<string | null>(null);

  const inn = useCallback((l: string) => {
    try {
      localStorage.setItem(LS, l);
    } catch {
      /* ekki hægt að geyma: innskráningin gildir þá bara þessa heimsókn */
    }
    setSkilabod(null);
    setLykill(l);
    window.scrollTo(0, 0);
  }, []);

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

  useEffect(() => {
    if (stjorn) return;
    const kodi = kodiUrSlod();
    if (kodi) {
      api
        .innskra(kodi)
        .then((r) => inn(r.lykill))
        .catch((e: Error) => setSkilabod(e.message));
    }
  }, [stjorn, inn]);

  if (stjorn) return <Admin />;
  return (
    <>
      {lykill ? <Seta lykill={lykill} onUt={ut} /> : <Gate skilabod={skilabod} onInn={inn} />}
      {DemoBar && (
        <Suspense fallback={null}>
          <DemoBar inni={!!lykill} setInni={(v) => (v ? inn("synishorn") : ut())} />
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
        // Lætur vita um leið og staðan versnar: fyrst kaflinn, svo stakir flokkar.
        const kafli = s.kaflar.find((n) => n.stada === "undir" && f.kaflar.find((o) => o.rod === n.rod)?.stada === "leidir");
        const flokkur = s.flokkar.find((n) => n.stada === "undir" && f.flokkar.find((o) => o.id === n.id)?.stada === "leidir");
        if (kafli) {
          setTilkynning(
            kafli.heldur
              ? `Annað fyrirtæki bauð hærra í allan kaflann ${kafli.nafn}`
              : `Flokkaboð fóru samanlagt yfir kaflaboðið ykkar í ${kafli.nafn}`,
          );
        } else if (flokkur) {
          setTilkynning(
            flokkur.astaeda === "kafli"
              ? `Annað fyrirtæki bauð í allan kaflann ${flokkur.hluti}`
              : `Annað fyrirtæki bauð hærra í ${flokkur.nafn}`,
          );
        }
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
