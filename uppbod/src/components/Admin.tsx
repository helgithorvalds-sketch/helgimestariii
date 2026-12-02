import { useCallback, useEffect, useState } from "react";
import { api, type Stjorn } from "../api";
import { FASAR, dagsetning, kr, timastimpill } from "../format";
import { Wordmark } from "./bits";

const SS = "svif.uppbod.stjorn";
type Flipi = "kaflar" | "flokkar" | "fyrirtaeki" | "umsoknir";

/** Stjórnsíða SVIF: allt með nöfnum. Opnast á #stjorn með stjórnlyklinum. */
export function Admin() {
  const [lykill, setLykill] = useState(() => {
    try {
      return sessionStorage.getItem(SS) ?? "";
    } catch {
      return "";
    }
  });
  const [innslattur, setInnslattur] = useState("");
  const [d, setD] = useState<Stjorn | null>(null);
  const [villa, setVilla] = useState("");
  const [flipi, setFlipi] = useState<Flipi>("kaflar");
  const [leit, setLeit] = useState("");
  const [afritad, setAfritad] = useState("");

  const saekja = useCallback(async () => {
    if (!lykill) return;
    try {
      setD(await api.stjorn(lykill));
      setVilla("");
      try {
        sessionStorage.setItem(SS, lykill);
      } catch {
        /* einkagluggi: lykillinn lifir bara meðan síðan er opin */
      }
    } catch (e) {
      setVilla((e as Error).message);
      setD(null);
      setLykill("");
    }
  }, [lykill]);

  useEffect(() => {
    saekja();
    const t = setInterval(saekja, 30_000);
    return () => clearInterval(t);
  }, [saekja]);

  if (!d) {
    return (
      <main className="wrap narrow section">
        <div className="stack">
          <Wordmark />
          <h1 className="title">Stjórnsíða</h1>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              setLykill(innslattur.trim());
            }}
          >
            <div className="field">
              <label htmlFor="stjorn-lykill">Stjórnlykill</label>
              <input
                id="stjorn-lykill"
                className="input"
                type="password"
                autoComplete="off"
                value={innslattur}
                onChange={(e) => setInnslattur(e.target.value)}
              />
            </div>
            {villa && <p className="notice err">Lykillinn er ekki réttur.</p>}
            <div>
              <button className="btn" type="submit">
                Opna
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  const s = d.samtals;
  const fasaheiti = FASAR.find((f) => f.fasi === d.fasi)?.nafn ?? "Lokið";
  const q = leit.trim().toLowerCase();
  const fyrirtaeki = d.fyrirtaeki.filter((f) => !q || `${f.nafn} ${f.netfang ?? ""}`.toLowerCase().includes(q));
  const oafgreiddar = d.umsoknir.filter((u) => !u.afgreitt).length;

  async function afrita(id: string, hlekkur: string) {
    try {
      await navigator.clipboard.writeText(hlekkur);
      setAfritad(id);
      setTimeout(() => setAfritad(""), 1600);
    } catch {
      window.prompt("Afritaðu kóðann:", hlekkur);
    }
  }

  return (
    <>
      <header className="mast">
        <div className="wrap mast-in">
          <Wordmark />
          <div className="mast-who">
            <strong>Stjórnsíða, {fasaheiti.toLowerCase()}</strong>
          </div>
        </div>
      </header>

      <main className="wrap section">
        <div className="stack" style={{ gap: 28 }}>
          <div className="stats">
            <Stat n={s.fyrirtaeki} t="fyrirtæki á lista" />
            <Stat n={s.inni} t="hafa opnað hlekkinn" />
            <Stat n={s.med_ahuga} t="með áhuga" />
            <Stat n={s.bjodendur} t="hafa boðið" />
            <Stat n={s.bod} t="flokkaboð" />
            <Stat n={s.kaflabod} t="kaflaboð" />
            <Stat n={`${kr(s.einkarettur)} kr.`} t="einkaréttur sem stendur" />
            <Stat n={`${kr(s.einkarettur + s.sidur * d.sidu_verd)} kr.`} t={`með ${s.sidur} síðum`} />
            <Stat n={s.postur_bidur} t="póstar bíða sendingar" />
          </div>

          <div className="tabs" role="tablist">
            {(
              [
                ["kaflar", "Kaflar"],
                ["flokkar", "Flokkar"],
                ["fyrirtaeki", "Fyrirtæki"],
                ["umsoknir", `Umsóknir${oafgreiddar ? ` (${oafgreiddar})` : ""}`],
              ] as [Flipi, string][]
            ).map(([k, t]) => (
              <button key={k} role="tab" aria-selected={flipi === k} onClick={() => setFlipi(k)}>
                {t}
              </button>
            ))}
          </div>

          {flipi === "kaflar" && (
            <div className="sheet tscroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th>Kafli</th>
                    <th className="r">Álag</th>
                    <th className="r">Byrjunarverð</th>
                    <th className="r">Kostar núna</th>
                    <th className="r">Flokkaboð samtals</th>
                    <th>Kaflaboð, hæsta efst</th>
                  </tr>
                </thead>
                <tbody>
                  {d.kaflar.map((k) => (
                    <tr key={k.rod}>
                      <td className="num">{k.rod}</td>
                      <td>
                        <b>{k.nafn}</b>
                        <div className="small muted">{k.fjoldi} flokkar</div>
                      </td>
                      <td className="r num">{Math.round(k.alag * 100)}%</td>
                      <td className="r num">{kr(k.byrjunarverd)} kr.</td>
                      <td className="r num">{kr(k.kaflaverd)} kr.</td>
                      <td className="r num">{kr(k.flokkabod)} kr.</td>
                      <td>
                        {k.bod.length === 0 ? (
                          <span className="muted">Ekkert kaflaboð</span>
                        ) : (
                          k.bod.slice(0, 6).map((b, i) => (
                            <div key={i} style={{ fontWeight: i === 0 ? 700 : 400 }}>
                              <span className="num">{kr(b.upphaed)} kr.</span> {b.nafn}
                              <span className="small muted">
                                {" "}
                                {timastimpill(b.timi)}
                                {i === 0 ? (k.heldur ? ", stendur" : ", fallið fyrir flokkaboðum") : ""}
                              </span>
                            </div>
                          ))
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {flipi === "flokkar" && (
            <div className="sheet tscroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nr.</th>
                    <th>Flokkur</th>
                    <th className="r">Byrjunarverð</th>
                    <th>Áhugi</th>
                    <th>Boð, hæsta efst</th>
                  </tr>
                </thead>
                <tbody>
                  {d.flokkar.map((f) => (
                    <tr key={f.id}>
                      <td className="num">{f.id}</td>
                      <td>
                        <b>{f.nafn}</b>
                        <div className="small muted">{f.hluti}</div>
                      </td>
                      <td className="r num">{kr(f.byrjunarverd)} kr.</td>
                      <td>
                        {f.ahugasamir.length === 0 ? (
                          <span className="muted">Enginn</span>
                        ) : (
                          f.ahugasamir.map((a, i) => (
                            <div key={i}>
                              {a.nafn}
                              <span className="small muted"> {a.heimild === "postur" ? "úr pósti" : a.heimild === "stjorn" ? "skráð af SVIF" : "skráði sjálft"}</span>
                            </div>
                          ))
                        )}
                      </td>
                      <td>
                        {f.bod.length === 0 ? (
                          <span className="muted">Ekkert boð</span>
                        ) : (
                          f.bod.slice(0, 6).map((b, i) => (
                            <div key={i} style={{ fontWeight: i === 0 ? 700 : 400 }}>
                              <span className="num">{kr(b.upphaed)} kr.</span> {b.nafn}
                              <span className="small muted"> {timastimpill(b.timi)}{b.fasi === "lokad" ? ", lokað boð" : ""}</span>
                            </div>
                          ))
                        )}
                        {f.bod.length > 6 && <div className="small muted">og {f.bod.length - 6} eldri boð</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {flipi === "fyrirtaeki" && (
            <>
              <div className="field search">
                <label htmlFor="stjorn-leit">Leita að fyrirtæki</label>
                <input id="stjorn-leit" className="input" type="search" value={leit} onChange={(e) => setLeit(e.target.value)} />
              </div>
              <div className="sheet tscroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Fyrirtæki</th>
                      <th>Netfang</th>
                      <th>Sími</th>
                      <th>Síðast inni</th>
                      <th className="r">Passar</th>
                      <th className="r">Áhugi</th>
                      <th className="r">Boð</th>
                      <th>Kóði</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fyrirtaeki.map((f) => (
                      <tr key={f.id}>
                        <td>
                          <b>{f.nafn}</b>
                          {f.tengilidur && <div className="small muted">{f.tengilidur}</div>}
                        </td>
                        <td>{f.netfang ?? <span className="muted">Vantar</span>}</td>
                        <td className="num">{f.simi}</td>
                        <td>{f.sidast_inni ? dagsetning(f.sidast_inni) : <span className="muted">Aldrei</span>}</td>
                        <td className="r num">{f.passar}</td>
                        <td className="r num">{f.ahugi}</td>
                        <td className="r num">{f.bod}</td>
                        <td>
                          <span className="num" style={{ userSelect: "all", fontWeight: 650 }}>
                            {f.kodi.slice(0, 4)}-{f.kodi.slice(4)}
                          </span>{" "}
                          <button className="linkbtn small" onClick={() => afrita(f.id, `${f.kodi.slice(0, 4)}-${f.kodi.slice(4)}`)}>
                            {afritad === f.id ? "Afritað" : "Afrita"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {flipi === "umsoknir" &&
            (d.umsoknir.length === 0 ? (
              <p className="muted">Engin umsókn hefur borist.</p>
            ) : (
              <div className="sheet tscroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Fyrirtæki</th>
                      <th>Netfang</th>
                      <th>Sími</th>
                      <th>Skilaboð</th>
                      <th>Barst</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {d.umsoknir.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <b>{u.nafn}</b>
                        </td>
                        <td>{u.netfang}</td>
                        <td className="num">{u.simi}</td>
                        <td>{u.skilabod}</td>
                        <td>{dagsetning(u.timi)}</td>
                        <td>
                          {u.afgreitt ? (
                            <span className="muted">Afgreitt</span>
                          ) : (
                            <button className="linkbtn" onClick={() => api.umsoknAfgreidd(lykill, u.id).then(saekja)}>
                              Merkja afgreitt
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      </main>
    </>
  );
}

function Stat({ n, t }: { n: number | string; t: string }) {
  return (
    <div className="stat">
      <b className="num">{n}</b>
      <span>{t}</span>
    </div>
  );
}
