import { useState } from "react";
import type { Fasi } from "../api";
import { demo } from "../demo";

const DEMOFASAR: [Fasi, string][] = [
  ["forskodun", "Forskoðun"],
  ["opid", "Opið"],
  ["lokad", "Lokað"],
  ["lokasprettur", "Lokasprettur"],
  ["buid", "Lokið"],
];

/** Bara í sýnishorninu: skipta um fasa og láta keppinaut bjóða, til að sjá allar stöður. */
export default function DemoBar({ inni, setInni }: { inni: boolean; setInni: (v: boolean) => void }) {
  const [fasi, setFasi] = useState<Fasi>(demo.fasi());
  const endurhlada = () => window.dispatchEvent(new Event("uppbod:endurhlada"));
  return (
    <div className="demobar" role="group" aria-label="Sýnishorn">
      <b>Sýnishorn</b>
      <button aria-pressed={!inni} onClick={() => setInni(false)}>
        Forsíða
      </button>
      <button aria-pressed={inni} onClick={() => setInni(true)}>
        Fyrirtæki
      </button>
      {DEMOFASAR.map(([f, t]) => (
        <button
          key={f}
          aria-pressed={fasi === f}
          onClick={() => {
            demo.setFasi(f);
            setFasi(f);
            endurhlada();
          }}
        >
          {t}
        </button>
      ))}
      <button
        onClick={() => {
          demo.keppinautur();
          endurhlada();
        }}
      >
        Keppinautur býður í flokk
      </button>
      <button
        onClick={() => {
          demo.keppinauturKafli();
          endurhlada();
        }}
      >
        Keppinautur tekur kafla
      </button>
    </div>
  );
}
