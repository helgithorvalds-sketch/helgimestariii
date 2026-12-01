import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, type Inngangur } from "../api";
import { FASAR, dagsetningLong, fasabil } from "../format";
import { Countdown, Flatplan, Foot, Legend, Wordmark, stillaKlukku } from "./bits";

/** Forsíðan fyrir þá sem eru ekki með hlekk: hvað þetta er, hvenær, og hvernig maður kemst inn. */
export function Gate({ skilabod }: { skilabod?: string | null }) {
  const [inn, setInn] = useState<Inngangur | null>(null);

  const saekja = useCallback(() => {
    api
      .inngangur()
      .then((d) => {
        stillaKlukku(d.nu);
        setInn(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    saekja();
    window.addEventListener("uppbod:endurhlada", saekja);
    return () => window.removeEventListener("uppbod:endurhlada", saekja);
  }, [saekja]);

  return (
    <>
      <header className="mast">
        <div className="wrap mast-in">
          <Wordmark />
          <div className="mast-who">
            <a className="linkbtn" href="#inn">
              Komast inn
            </a>
          </div>
        </div>
      </header>

      <main>
        <div className="wrap hero">
          <div className="hero-copy">
            <h1 className="display">Eitt fyrirtæki á hverri síðu</h1>
            <p className="lead">
              SVIF gefur út bók fyrir nýbakaða foreldra. Í henni {inn ? `eru ${inn.fjoldi_flokka} flokkar` : "eru flokkar"}
              , frá barnavögnum til trygginga, og aðeins eitt fyrirtæki kemst að í hverjum. Einkarétturinn fer á uppboð.
            </p>
            {skilabod && <p className="notice err">{skilabod}</p>}
            <a className="btn" href="#inn">
              Komast inn
            </a>
          </div>

          <div className="sheet hero-book">
            {inn ? (
              <>
                <Flatplan hero sidur={inn.sidur.map((s, i) => ({ id: i + 1, s, titill: "" }))} />
                <Legend />
                <div className="hero-count">
                  <Countdown fasi={inn.fasi} timar={inn.timar} onZero={saekja} />
                  {inn.fjoldi_ahugasamra > 0 && (
                    <p className="small muted">
                      {inn.fjoldi_ahugasamra} fyrirtæki hafa þegar skráð áhuga.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="muted">Sæki stöðu uppboðsins…</p>
            )}
          </div>
        </div>

        <section className="wrap section">
          <div className="section-head">
            <h2 className="title">Svona gengur uppboðið</h2>
          </div>
          <ol className="steplist sheet">
            {FASAR.map((f) => (
              <li key={f.fasi}>
                <b>{f.nafn}</b>
                <span>{inn ? fasabil(f.fasi, inn.timar) : ""}</span>
                <span>{SKYRING[f.fasi]}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap section" id="inn">
          <div className="section-head">
            <div className="stack" style={{ gap: 8 }}>
              <h2 className="title">Komast inn</h2>
              <p className="muted">
                Hvert fyrirtæki er með sinn eigin hlekk. Enginn annar sér boðin ykkar og þið sjáið ekki hverjir hinir eru.
              </p>
            </div>
          </div>
          <div className="cols">
            <TyndurHlekkur />
            <Umsokn />
          </div>
        </section>

        <section className="wrap section">
          <div className="section-head">
            <h2 className="title">Reglurnar</h2>
          </div>
          <ul className="rules">
            <li>Síðan í bókinni kostar 48.000 kr. Boðið er í einkaréttinn ofan á það.</li>
            <li>Boð eru bindandi. Sá sem á hæsta boðið þegar flokknum lokar fær einkaréttinn.</li>
            <li>Hvert boð þarf að vera að minnsta kosti 2.500 kr. hærra en það síðasta.</li>
            <li>Berist boð á síðustu 10 mínútunum lengist flokkurinn um 10 mínútur.</li>
            <li>Önnur fyrirtæki sjá hve mörg hafa áhuga og upphæðir boða, aldrei nöfn.</li>
            <li>Ekkert kort þarf. Reikningur er sendur þegar uppboði lýkur.</li>
            {inn && <li>Uppboði lýkur {dagsetningLong(inn.timar.lokar)}.</li>}
          </ul>
        </section>
      </main>
      <Foot />
    </>
  );
}

const SKYRING: Record<string, string> = {
  forskodun: "Þið sjáið flokkana og hve mörg fyrirtæki hafa áhuga á hverjum. Verðin eru falin.",
  opid: "Byrjunarverð og hæsta boð sjást. Þið fáið póst ef einhver býður hærra en þið.",
  lokad: "Verðin hverfa. Þið getið boðið eða hækkað, en enginn sér upphæðirnar.",
  lokasprettur: "Verðin birtast aftur og þið sjáið hvort þið leiðið. Síðasta tækifæri til að hækka.",
};

function TyndurHlekkur() {
  const [netfang, setNetfang] = useState("");
  const [stada, setStada] = useState<"" | "sendi" | "sent" | "villa">("");

  async function senda(e: FormEvent) {
    e.preventDefault();
    setStada("sendi");
    try {
      await api.tyndurHlekkur(netfang);
      setStada("sent");
    } catch {
      setStada("villa");
    }
  }

  return (
    <div className="sheet panel">
      <h3 className="subtitle">Við fengum póst frá SVIF</h3>
      <p className="muted">
        Hlekkurinn í póstinum er aðgangurinn ykkar. Ef hann finnst ekki sendum við hann aftur á netfang fyrirtækisins.
      </p>
      {stada === "sent" ? (
        <p className="notice good">
          Ef netfangið er á skrá hjá okkur er hlekkurinn á leiðinni. Það getur tekið allt að klukkustund.
        </p>
      ) : (
        <form className="form" onSubmit={senda}>
          <div className="field">
            <label htmlFor="tyndur-netfang">Netfang fyrirtækisins</label>
            <input
              id="tyndur-netfang"
              className="input"
              type="email"
              required
              autoComplete="email"
              value={netfang}
              onChange={(e) => setNetfang(e.target.value)}
            />
          </div>
          {stada === "villa" && <p className="notice err">Náði ekki sambandi. Reyndu aftur.</p>}
          <div>
            <button className="btn" type="submit" disabled={stada === "sendi"}>
              {stada === "sendi" ? "Sendi…" : "Senda hlekkinn aftur"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function Umsokn() {
  const [f, setF] = useState({ nafn: "", netfang: "", simi: "", skilabod: "" });
  const [stada, setStada] = useState<"" | "sendi" | "sent">("");
  const [villa, setVilla] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  async function senda(e: FormEvent) {
    e.preventDefault();
    setStada("sendi");
    setVilla("");
    try {
      await api.umsokn(f.nafn, f.netfang, f.simi, f.skilabod);
      setStada("sent");
    } catch (err) {
      setVilla((err as Error).message);
      setStada("");
    }
  }

  return (
    <div className="sheet panel">
      <h3 className="subtitle">Við fengum ekki póst</h3>
      <p className="muted">Sæktu um aðgang. Við förum yfir umsóknina og sendum hlekk ef fyrirtækið á heima í bókinni.</p>
      {stada === "sent" ? (
        <p className="notice good">Umsóknin er komin. Við svörum innan sólarhrings.</p>
      ) : (
        <form className="form" onSubmit={senda}>
          <div className="field">
            <label htmlFor="um-nafn">Nafn fyrirtækis</label>
            <input id="um-nafn" className="input" required minLength={2} value={f.nafn} onChange={set("nafn")} />
          </div>
          <div className="field">
            <label htmlFor="um-netfang">Netfang</label>
            <input id="um-netfang" className="input" type="email" required autoComplete="email" value={f.netfang} onChange={set("netfang")} />
          </div>
          <div className="field">
            <label htmlFor="um-simi">Sími (valfrjálst)</label>
            <input id="um-simi" className="input" type="tel" autoComplete="tel" value={f.simi} onChange={set("simi")} />
          </div>
          <div className="field">
            <label htmlFor="um-skilabod">Hvað seljið þið nýbökuðum foreldrum? (valfrjálst)</label>
            <textarea id="um-skilabod" className="input" maxLength={1000} value={f.skilabod} onChange={set("skilabod")} />
          </div>
          {villa && <p className="notice err">{villa}</p>}
          <div>
            <button className="btn" type="submit" disabled={stada === "sendi"}>
              {stada === "sendi" ? "Sendi…" : "Sækja um aðgang"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
