import { useState } from "react";
import { api, type Stada } from "../api";
import { Foot, Wordmark } from "./bits";

/** Fyrsta heimsókn: fyrirtækið fer yfir flokkana sem við teljum að það passi í og staðfestir. */
export function Onboard({ stada, lykill, onStada }: { stada: Stada; lykill: string; onStada: (s: Stada) => void }) {
  const tillogur = stada.flokkar.filter((f) => f.passar || f.ahugi);
  const [valdir, setValdir] = useState<Set<number>>(() => new Set(tillogur.map((f) => f.id)));
  const [sendi, setSendi] = useState(false);
  const [villa, setVilla] = useState("");
  const nafn = stada.fyrirtaeki.nafn;

  function skipta(id: number) {
    const n = new Set(valdir);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setValdir(n);
  }

  async function stadfesta() {
    setSendi(true);
    setVilla("");
    try {
      const s = await api.stadfesta(lykill, [...valdir]);
      window.scrollTo(0, 0);
      onStada(s);
    } catch (e) {
      setVilla((e as Error).message);
      setSendi(false);
    }
  }

  return (
    <>
      <header className="mast">
        <div className="wrap mast-in">
          <Wordmark />
          <div className="mast-who">
            <strong>{nafn}</strong>
          </div>
        </div>
      </header>

      <main className="wrap narrow section">
        <div className="stack">
          <h1 className="title">Velkomin, {nafn}</h1>
          <p className="lead">
            {tillogur.length > 0
              ? "Við teljum að þið eigið heima í þessum flokkum bókarinnar. Takið hakið af þeim sem eiga ekki við."
              : "Við höfum ekki raðað ykkur í flokk enn. Þið veljið flokka úr allri bókinni í næsta skrefi."}
          </p>

          {tillogur.length > 0 && (
            <ul className="checks sheet">
              {tillogur.map((f) => (
                <li key={f.id}>
                  <label className="check">
                    <input type="checkbox" checked={valdir.has(f.id)} onChange={() => skipta(f.id)} />
                    <span>
                      <b>{f.nafn}</b>
                      <span>
                        {f.hluti}. {f.lysing}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          <p className="notice">
            Þegar þið staðfestið skráist {nafn} með áhuga á {valdir.size === 1 ? "þessum flokki" : `þessum ${valdir.size} flokkum`}.
            Önnur fyrirtæki sjá hve mörg hafa áhuga á hverjum flokki, en aldrei hver þau eru. Þið getið bætt við flokkum
            eða afskráð áhuga hvenær sem er.
          </p>

          {villa && <p className="notice err">{villa}</p>}
          <div>
            <button className="btn" onClick={stadfesta} disabled={sendi}>
              {sendi ? "Skrái…" : "Staðfesta og opna uppboðið"}
            </button>
          </div>
        </div>
      </main>
      <Foot />
    </>
  );
}
