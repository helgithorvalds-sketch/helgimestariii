// Íslenskir textar fyrir skil. Notað bæði í tölvupósti og í viðmótinu.

const MANUDIR = ["janúar", "febrúar", "mars", "apríl", "maí", "júní", "júlí", "ágúst", "september", "október", "nóvember", "desember"];
const STUTT = ["jan", "feb", "mar", "apr", "maí", "jún", "júl", "ágú", "sep", "okt", "nóv", "des"];

type Timabil = { tegund: string; timabil_fra: string; timabil_til: string };

export function kronur(x: number): string {
  const heil = Math.round(x);
  return `${heil < 0 ? "-" : ""}${Math.abs(heil).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} kr.`;
}

export function dagsetning(d: string, medAri = false): string {
  const [ar, man, dag] = d.split("-").map(Number);
  return `${dag}. ${MANUDIR[man - 1]}${medAri ? ` ${ar}` : ""}`;
}

export function heitiSkila(s: Timabil): string {
  const ar = s.timabil_fra.slice(0, 4);
  const m1 = Number(s.timabil_fra.slice(5, 7)) - 1;
  const m2 = Number(s.timabil_til.slice(5, 7)) - 1;
  switch (s.tegund) {
    case "vsk":
      return m1 === 0 && m2 === 11 ? `Vsk ${ar} (ársskil)` : `Vsk ${STUTT[m1]}–${STUTT[m2]} ${ar}`;
    case "laun":
      return `Launaskil ${MANUDIR[m1]} ${ar}`;
    case "launamidar":
      return `Launamiðar ${ar}`;
    case "skattframtal":
      return `Skattframtal félags ${ar}`;
    case "arsreikningur":
      return `Ársreikningur ${ar}`;
    default:
      return `${s.tegund} ${ar}`;
  }
}

/** Aðalupphæð skila: það sem fer til Skattsins. null ef skilin hafa engar tölur. */
export function adalUpphaed(s: { tolur: Record<string, number> }): number | null {
  if ("til_greidslu" in s.tolur) return s.tolur.til_greidslu;
  if ("samtals_til_skattsins" in s.tolur) return s.tolur.samtals_til_skattsins;
  return null;
}

export function upphaedTexti(upphaed: number): string {
  return upphaed < 0 ? `${kronur(-upphaed)} endurgreiðsla` : kronur(upphaed);
}

export const HEITI_TALNA: Record<string, string> = {
  velta_24: "Velta í 24% þrepi",
  velta_11: "Velta í 11% þrepi",
  velta_0: "Undanþegin velta",
  utskattur: "Útskattur",
  innskattur: "Innskattur",
  til_greidslu: "Til greiðslu",
  brutto: "Brúttólaun",
  lifeyrir_launthega: "Lífeyrissjóður launþega",
  stadgreidsla: "Staðgreiðsla",
  utborgad: "Útborguð laun",
  tryggingagjald: "Tryggingagjald",
  lifeyrir_launagreidanda: "Mótframlag í lífeyrissjóð",
  samtals_til_skattsins: "Samtals til Skattsins",
};

export const HEITI_STODU: Record<string, string> = {
  oklarad: "Óklárað",
  tilbuid: "Tilbúið til samþykkis",
  samthykkt: "Samþykkt, á eftir að skila",
  skilad: "Skilað",
};
