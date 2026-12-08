import { Company } from "@/types";
import { Flokkur, SvarStada, SvifSvar, normName, verdFor } from "@/data/svifFyrirtaekiSvor";

/**
 * Svörin við foreldrabæklingnum („afsláttarbók fyrir verðandi foreldra“), póstar sendir 2.–3. des. 2026.
 * Um 1.000 fyrirtæki fengu póst og 70 svöruðu. Síðan „Svif foreldrar“ (/svif-foreldrar) sýnir þessi svör
 * eins og „Flokkar og verð“ á /svif-listi: flokkana, hverjir sækja um hvern, hvað þeir sögðu og verðið.
 *
 * Flokkarnir eru þeir sömu og í foreldraplássunum (`companies` með lead_source = "foreldrabok"),
 * t.d. „G7-09 · Barnatannlæknar“ í geiranum „G7 · Heilsa barna“. Verð og stöður koma úr
 * svifFyrirtaekiSvor.ts (VERD, tierFor, verdFor) svo bæklingarnir tveir verðleggi eins.
 *
 * Svörin eru vistuð í `companies` með lead_source = "foreldrabok_svar" (ein röð á fyrirtæki) þegar
 * þú flytur þau inn eða merkir eitthvað á síðunni; þar geymast „Merkja hringt“, glósur og símtöl.
 */

export const FORELDRA_SVAR_SOURCE = "foreldrabok_svar";
/** Stage á röðunum. „svif“ heldur þeim utan við aðalsöluferlið; fetchCompanies sleppir þeim líka. */
export const FORELDRA_SVAR_STAGE = "svif";

export interface ForeldriSvar extends SvifSvar {
  /** Gmail-þráðurinn sem svarið kom í. */
  thread: string;
}

/** Geirarnir í foreldrabæklingnum, í röð. Heitin eru eins og `industry` í gagnagrunninum. */
export const FORELDRA_GEIRA_ROD = [
  "G1 · Meðganga og fæðing",
  "G2 · Brjóstagjöf, pelagjöf og matur",
  "G3 · Vagnar, bílstólar og barnabúnaður",
  "G4 · Svefn og barnaherbergi",
  "G5 · Föt, skór og íslensk barnahönnun",
  "G6 · Bleyjur, böð og húðumhirða",
  "G7 · Heilsa barna",
  "G8 · Heilsa og vellíðan foreldra",
  "G10 · Heimilið og heimilistæki",
  "G11 · Fjármál og tryggingar",
  "G14 · Dagvistun og umönnun",
  "G15 · Leikur, þroski og afþreying",
  "G17 · Myndir, minningar og gjafir",
  "G18 · Skírn og veislur",
  "G19 · Matur og tímasparnaður",
];

/** Heiti flokkanna sem birtast, eins og `category` í gagnagrunninum án númersins. */
const HEITI: Record<string, string> = {
  "G1-01": "Meðgöngufatnaður",
  "G1-04": "Meðgöngujóga og meðgönguleikfimi",
  "G1-05": "Fæðingarfræðsla og undirbúningsnámskeið",
  "G1-06": "Einkareknar ljósmæður og heimafæðingar",
  "G1-07": "Doula og fæðingarstuðningur",
  "G1-08": "Sónar og fósturgreining á einkastofum",
  "G1-09": "Heimaþjónusta eftir fæðingu",
  "G1-N1": "Meðgönguvítamín og bætiefni",
  "G2-01": "Brjóstagjafaráðgjöf",
  "G2-02": "Brjóstapumpur til sölu",
  "G2-06": "Ungbarnablöndur og þurrmjólk",
  "G2-07": "Pelar, túttur og sótthreinsun",
  "G2-08": "Snuð, bitleikföng og tanntökuvörur",
  "G2-09": "Barnamatur í krukkum og pokum",
  "G2-12": "Matarstólar og barnastólar",
  "G2-14": "Snarl og millimál fyrir smábörn",
  "G2-16": "D-vítamín, lýsi og bætiefni fyrir börn",
  "G3-01": "Barnavagnar",
  "G3-03": "Tvíburavagnar og systkinakerrur",
  "G3-04": "Hlaupakerrur og útivistarkerrur",
  "G3-06": "Barnabílstólar fyrir ungbörn",
  "G3-09": "Burðarpokar og burðarsjöl",
  "G3-12": "Notaðar barnavörur og barnamarkaðir",
  "G3-14": "Barnavöruverslanir",
  "G4-01": "Svefnráðgjöf fyrir ungbörn og smábörn",
  "G4-02": "Barnarúm, vöggur og ferðarúm",
  "G4-03": "Barnadýnur, sængur og rúmföt",
  "G4-04": "Svefnpokar og reifar",
  "G4-06": "Myrkvunargardínur og rúllugardínur",
  "G4-07": "Barnaherbergishúsgögn",
  "G4-08": "Veggskraut og barnaherbergisskreytingar",
  "G5-01": "Nýburaföt og heimferðarsett",
  "G5-03": "Lífræn bómull og umhverfisvæn barnaföt",
  "G6-01": "Bleyjur",
  "G6-02": "Taubleyjur og umhverfisvænar bleyjur",
  "G6-04": "Blautþurrkur og skiptivörur",
  "G6-05": "Barnahúðvörur og krem",
  "G6-06": "Náttúrulegar íslenskar húð- og snyrtivörur fyrir börn",
  "G6-08": "Mild þvottaefni og svansmerktar hreinlætisvörur",
  "G6-09": "Koppar og klósettþjálfun",
  "G7-01": "Barnalæknar á einkastofum",
  "G7-02": "Læknavakt og kvöld- og helgarþjónusta",
  "G7-05": "Apótek og netapótek",
  "G7-09": "Barnatannlæknar",
  "G7-12": "Talmeinafræðingar og málþroski",
  "G7-13": "Iðjuþjálfun og sjúkraþjálfun barna",
  "G7-14": "Barnasálfræðingar og atferlisráðgjöf",
  "G7-15": "Kírópraktorar, osteópatar og höfuðbeinameðferð fyrir ungbörn",
  "G7-17": "Skyndihjálp og slysavarnir barna",
  "G8-01": "Grindarbotnsþjálfun og endurhæfing eftir fæðingu",
  "G8-03": "Mömmuleikfimi og líkamsrækt með barn",
  "G8-06": "Sálfræðiþjónusta fyrir foreldra",
  "G8-08": "Uppeldisráðgjöf og foreldranámskeið",
  "G8-10": "Nudd, heilsulindir og dekur",
  "G8-12": "Snyrtistofur og húðvörur fyrir mömmur",
  "G10-05": "Heimilisþrif og ræstingaþjónusta",
  "G10-07": "Heimilishjálp fyrir foreldra",
  "G10-08": "Garðleikföng, trampólín og útileiksvæði",
  "G11-04": "Barnasparnaður og barnareikningar",
  "G14-01": "Dagforeldrar",
  "G14-04": "Barnapíur og kvöldpössun",
  "G14-05": "Au pair og barnfóstrur",
  "G15-01": "Ungbarnasund",
  "G15-02": "Ungbarnanudd og ungbarnajóga",
  "G15-04": "Krílaleikfimi og hreyfinámskeið",
  "G15-07": "Leikgrindur, leikmottur og þroskamottur",
  "G15-08": "Þroskaleikföng og leikföng",
  "G15-09": "Leikfangaverslanir",
  "G15-11": "Spil, púsl og fræðsluleikir",
  "G17-01": "Nýburamyndatökur",
  "G17-02": "Meðgöngu- og bumbumyndatökur",
  "G17-03": "Fjölskyldumyndatökur",
  "G17-06": "Handaför, fótspor og minjagripir",
  "G17-08": "Persónulegar gjafir og nafnaskilti",
  "G17-09": "Minningabækur og barnadagbækur",
  "G17-10": "Fæðingarkort og tilkynningar",
  "G17-11": "Gjafakörfur og gjafapakkar fyrir nýbura",
  "G18-01": "Skírnarkjólar og hátíðarföt barna",
  "G18-02": "Skírnargjafir",
  "G18-05": "Kökur og bakarí",
  "G18-08": "Blöðrur, partývörur og skreytingar",
  "G19-05": "Matvöruverslanir",
};

/** „G7-09“ → „G7-09 · Barnatannlæknar“, eins og `category` í gagnagrunninum. */
export const flokkLabel = (id: string) => `${id} · ${HEITI[id] ?? id}`;
/** „G7-09“ → „G7 · Heilsa barna“. */
export const geiriOf = (id: string) => {
  const g = id.split("-")[0] + " ·";
  return FORELDRA_GEIRA_ROD.find((x) => x.startsWith(g)) ?? "Annað";
};
/** „G7-09 · Barnatannlæknar“ → „G7-09“. */
export const flokkId = (label?: string) => (label || "").split(" · ")[0].trim();

/**
 * Flokkur á kortinu. `lysing` er tóm hér; síðan sýnir vandamál foreldra úr svifForeldrarFlokkar.ts.
 * `tomur: true` = enginn hefur svarað enn, en flokkurinn er í sama geira og passar vel; hægt að selja hann.
 */
function f(id: string, extra: Partial<Flokkur> = {}): Flokkur {
  return { geiri: geiriOf(id), undirgeiri: flokkLabel(id), lysing: "", ...extra };
}

/**
 * Allir flokkar með svari (hvaða stöðu sem er) og tómir flokkar í sömu geirum sem eiga vel við,
 * svo sjáist hvað vantar. Hinir 150 flokkarnir eru í „Öll pláss“ neðst á síðunni.
 */
export const FORELDRA_FLOKKAR: Flokkur[] = [
  // G1 Meðganga og fæðing
  f("G1-01"),
  f("G1-04"),
  f("G1-05", { note: "Móðurafl (fæðingarundirbúningur og doula) sækir um. Fæðingarheimilið og Björkin sögðu nei." }),
  f("G1-06"),
  f("G1-07", { note: "Móðurafl býður doulustuðning; gæti tekið þetta pláss í stað G1-05." }),
  f("G1-08"),
  f("G1-09"),
  f("G1-N1", { note: "Hentar apótekunum (Lyfjaval, Reykjanesapótek, Garðs Apótek) ef þau vilja annað pláss en G7-05." }),
  // G2 Brjóstagjöf, pelagjöf og matur
  f("G2-01", { note: "Von í brjósti (Hulda Lína) var jákvæð 7.12. Lucina sagði nei (í námi)." }),
  f("G2-02"),
  f("G2-06", { note: "Icepharma sagði nei en má heyra í þeim síðar (Ósar)." }),
  f("G2-07"),
  f("G2-08"),
  f("G2-09", { note: "Nathan (Ella's Kitchen) bíður; Lindsay sagði nei." }),
  f("G2-12"),
  f("G2-16"),
  // G3 Vagnar, bílstólar og barnabúnaður
  f("G3-01"),
  f("G3-03"),
  f("G3-04"),
  f("G3-06"),
  f("G3-09"),
  f("G3-12"),
  f("G3-14", { skipting: "Bíum Bíum: föt, ungbarnavörur og BeSafe. Húsgagnaheimilið sækir um barnaherbergishúsgögn (G4-07) og er líka með systkina- og hlaupakerrur." }),
  // G4 Svefn og barnaherbergi
  f("G4-01", { skipting: "Sofa Borða Elska: svefnnámskeið á netinu (4 mán.–2 ára). Mín líðan sækir um sálfræðiþjónustu (G8-06) en býður líka svefnráðgjöf 0–7 ára." }),
  f("G4-02"),
  f("G4-03"),
  f("G4-04"),
  f("G4-06"),
  f("G4-07"),
  f("G4-08", { note: "By Beta S selur nafnaveggspjöld en vill frekar auglýsa kökutoppa (G18-08)." }),
  // G5 Föt
  f("G5-01", { note: "Vöggugjafir selja nýburaföt; geta færst hingað ef G17-11 fyllist." }),
  // G6 Bleyjur, böð og húðumhirða
  f("G6-01", { note: "Nathan er umboðsaðili Libero; Lyfjaval selur líka bleyjur." }),
  f("G6-02"),
  f("G6-04"),
  f("G6-05"),
  f("G6-06", { skipting: "Hraundís: Esjar barnaolía (ilmolía fyrir óróleg börn). Villimey: jurtasmyrsl við bleyjubruna, má færa í G6-05 Barnahúðvörur og krem. Salma: baðolía og skiptivörur, má færa í G6-04 Blautþurrkur og skiptivörur." }),
  f("G6-08"),
  f("G6-09"),
  // G7 Heilsa barna
  f("G7-01"),
  f("G7-02"),
  f("G7-05", { skipting: "Skipta eftir svæðum: Reykjanesapótek á Suðurnesjum, Lyfjaval (lágverð og bílaapótek í Hæðasmára, líka Selfoss) og Garðs Apótek (Sogavegi, heimsending; hluti af Apótekaranum). Eða færa eitt í G1-N1 Meðgönguvítamín." }),
  f("G7-09", { skipting: "Mest þrjár stofur: Tannprýði og Brosið sögðu já og ganga fyrir. Af hinum þremur er Turninn (Smáratorgi) og Clinica (Bæjarlind) báðar í Kópavogi eins og Brosið, en Tanntorg er á Garðatorgi. Barnatannlækningar eru greiddar af SÍ (komugjald 3.500 kr./ár), svo tilboðið er kynning, ekki afsláttur." }),
  f("G7-12"),
  f("G7-13"),
  f("G7-14"),
  f("G7-15"),
  f("G7-17"),
  // G8 Heilsa og vellíðan foreldra
  f("G8-01"),
  f("G8-03"),
  f("G8-06"),
  f("G8-08"),
  f("G8-10"),
  // G10 Heimilið
  f("G10-05"),
  f("G10-07"),
  // G11 Fjármál og tryggingar
  f("G11-04"),
  // G14 Dagvistun og umönnun
  f("G14-01"),
  f("G14-04"),
  f("G14-05"),
  // G15 Leikur, þroski og afþreying
  f("G15-01", { skipting: "Skipta eftir svæðum: Ungbarnasund Erlu í Hafnarfirði (Suðurbæjarlaug) og Þjálfun í vatni í Reykjanesbæ (Akurskóli). Ungbarnasund Bjargar og Sundskóli Marínar sögðu nei." }),
  f("G15-02"),
  f("G15-04"),
  f("G15-07"),
  f("G15-08", { skipting: "Barnaskrín: þroskaleikföng í áskrift, kemur heim á tveggja mánaða fresti. Hjal: vefverslun fyrir börn og mæður, naghringir og ungbarnaleikföng (gæti líka verið G2-08 Snuð og bitleikföng)." }),
  f("G15-09", { skipting: "Krumma: verslun með kubba, púsl og útileikföng. Hulan.is: vefverslun með viðarleikföng og Jellycat, vill skoða eftir áramót." }),
  // G17 Myndir, minningar og gjafir
  f("G17-01", { skipting: "Rakel Ósk: nýburamyndir heima. Harpa Hrund (Mosfellsbæ): færa í G17-02 Meðgöngu- og bumbumyndatökur, býður líka mánaðarmyndir á fyrsta ári. Barna & fjölskylduljósmyndir (Kópavogi): færa í G17-03 Fjölskyldumyndatökur. Þá er hver einn í flokki." }),
  f("G17-02"),
  f("G17-03"),
  f("G17-06"),
  f("G17-09"),
  f("G17-10"),
  f("G17-11", { skipting: "Björk Store: sængurgjafasett. Vöggugjafir: gjafir og nýburaföt, má færa í G5-01 Nýburaföt. Barnaskrín býður leikfangaáskrift sem gjöf en sækir um G15-08." }),
  // G18 Skírn og veislur
  f("G18-01"),
  f("G18-02"),
  f("G18-05"),
  f("G18-08", { note: "By Beta S vill auglýsa kökutoppa fyrir nafna- og skírnarveislur, án einkaréttar." }),
  // G19 Matur og tímasparnaður
  f("G19-05"),
];

const s = (
  id: string,
  rest: Omit<ForeldriSvar, "geiri" | "undirgeiri" | "source" | "einnig"> & { einnig?: string[] }
): ForeldriSvar => ({
  ...rest,
  source: "tölvupóstur",
  geiri: geiriOf(id),
  undirgeiri: flokkLabel(id),
  einnig: rest.einnig?.map(flokkLabel),
});

/** Svörin 70, nýjustu og áhugasömustu fyrst innan hvers flokks á síðunni. */
export const FORELDRA_SVOR: ForeldriSvar[] = [
  // Já
  s("G7-09", { name: "Tannprýði", web: "tannprydi.is", person: "Anna Þórdís Rafnsdóttir", title: "framkvæmdastjóri", phone: "626 1778", alt: { name: "Skiptiborð", phone: "555 7575" }, email: "anna@tannprydi.is", status: "ja", date: "3.12.2026", thread: "1a2384288a440680", quote: "Áhugasöm um að skoða þetta. Spyr um útgáfutíma, dreifingu, persónuvernd og aðrar tannlæknastofur.", thjonusta: "Tannlæknastofa með barnatannlækningar" }),
  s("G7-09", { name: "Brosið tannlæknastofa", aliases: ["Brosið"], web: "brosid.is", person: "Agnes Kristjánsdóttir", title: "framkvæmdastjóri", phone: "698 9386", alt: { name: "Stofan, Hlíðasmára 19", phone: "566 6406" }, email: "agnes@brosid.is", status: "ja", date: "3.12.2026", thread: "1a2372f68f305047", quote: "Vill heyra meira, stuttur símafundur eða Zoom (Agnes framkvæmdastjóri).", thjonusta: "Tannlæknastofa í Hlíðasmára, Kópavogi, með sérstakri barnasíðu" }),
  s("G15-08", { name: "Barnaskrín", web: "barnaskrin.is", person: "Bryndís", phoneNote: "ekkert númer fannst, bara netfang", email: "barnaskrin@barnaskrin.is", status: "ja", date: "6.12.2026", thread: "1a23c3424b4c42af", quote: "Hljómar allt mjög spennandi. Spyr um verðbil.", thjonusta: "Þroskaleikföng í áskrift eftir aldri barnsins (0–18 mán.), heim á tveggja mánaða fresti", einnig: ["G17-11"] }),
  s("G7-15", { name: "Líf Kírópraktík", web: "lifkiro.is", person: "Vignir Þór Bollason", title: "kírópraktor", phone: "578 7744", email: "vignir@lifkiro.is", status: "ja", date: "4.12.2026", thread: "1a23733c6cc30fb9", quote: "Hljómar vel. Til í að skoða þetta betur. Heyrumst!", thjonusta: "Kírópraktorstofa í Kópavogi og á Selfossi, mild meðferð fyrir óvær ungbörn" }),
  s("G14-05", { name: "Nínukot", web: "ninukot.is", person: "Kristrún Sveinsdóttir", phone: "561 2700", email: "kristrun@ninukot.is", status: "ja", date: "4.12.2026", thread: "1a2372f74f9fe07c", quote: "Vissulega áhugavert verkefni. Fann ekki verðskrá, vill vita meira.", thjonusta: "Au pair-miðlun fyrir íslenskar fjölskyldur" }),
  s("G17-11", { name: "Björk Store", web: "bjorkstore.is", person: "Fríða B.", phoneNote: "ekkert númer fannst, bara netfang", email: "bjorkstore@simnet.is", status: "ja", date: "4.12.2026", thread: "1a2372e77692f18d", quote: "Vill skoða þetta, spyr hvort verðskrá sé aðgengileg.", thjonusta: "Vefverslun með barnavörur og sængurgjafasett" }),
  s("G6-06", { name: "Hraundís", web: "hraundis.is", person: "Hraundís Guðmundsdóttir", title: "eigandi", phone: "864 1381", email: "hraundis@hraundis.is", status: "ja", date: "4.12.2026", thread: "1a2372a232cf58cd", quote: "Já ég er til í að vera með. Vill kynna barnaolíuna Esjar.", thjonusta: "Íslenskar ilmkjarnaolíur; Esjar barnaolía úr lífrænum efnum" }),
  s("G15-09", { name: "Krumma", web: "krumma.is", person: "", phone: "587 8700", phoneNote: "aðalnúmer", email: "krumma@krumma.is", status: "ja", date: "4.12.2026", thread: "1a2373046ea6150d", quote: "Spyr um verð og hvaðan upplýsingar um verðandi foreldra og heimilisföng koma.", thjonusta: "Leikfangaverslun: kubbar, púsl, spil og útileikföng", einnig: ["G15-08", "G15-11", "G10-08"] }),
  s("G18-08", { name: "By Beta S", aliases: ["By Beta S (bybs.is)"], web: "bybs.is", person: "Beta", phoneNote: "ekkert númer fannst, bara netfang", email: "info@bybs.is", status: "ja", date: "3.12.2026", thread: "1a238403646fc55f", quote: "Hljómar mjög spennandi. Vill auglýsa kökutoppa, spyr um kostnað án einkaréttar.", thjonusta: "Sérmerktir kökutoppar, nafnaveggspjöld og gjafir, íslensk hönnun", einnig: ["G4-08", "G17-08"] }),
  s("G8-06", { name: "Mín líðan", web: "minlidan.is", person: "Sveinn Óskar Hafliðason", title: "sölu- og markaðsmál (skv. vef)", phone: "419 5600", phoneNote: "aðalnúmer", email: "minlidan@minlidan.is", status: "ja", date: "3.12.2026", thread: "1a2372d62f8df3ae", quote: "Líst vel á þetta. Spyr um verð, fyrri bækling, gögn, upplag og tíðni.", thjonusta: "Sálfræðiþjónusta á netinu; líka svefnráðgjöf fyrir börn 0–7 ára", einnig: ["G4-01"] }),
  s("G3-12", { name: "Barnaloppan", web: "barnaloppan.is", person: "Andri", phone: "528 2080", email: "info@barnaloppan.is", status: "ja", date: "3.12.2026", thread: "1a2372be6a1e76f3", quote: "Hef áhuga að skoða þetta já (Andri).", thjonusta: "Markaður með notaðar barnavörur í leigðum básum" }),
  s("G6-06", { name: "Villimey", web: "villimey.is", person: "Aðalbjörg", phone: "892 8273", email: "villimey@villimey.is", status: "ja", date: "3.12.2026", thread: "1a237308820846b3", quote: "Biður um verðskrá.", thjonusta: "Lífrænar jurtahúðvörur úr Vestfjarðajurtum, m.a. Bossa Galdur við bleyjubruna", einnig: ["G6-05", "G8-12"] }),
  s("G17-09", { name: "Fyrsta árið", web: "fyrstaarid.is", person: "Guðrún", phoneNote: "ekkert númer fannst, bara netfang", email: "contact@fyrstaarid.com", status: "ja", date: "3.12.2026", thread: "1a237335671f9d29", quote: "Hljómar áhugavert. Spyr hvaða önnur fyrirtæki verða með og hvort bókin fari til allra.", thjonusta: "Minningabókin „Fyrsta árið“ á íslensku (14.990 kr.)", einnig: ["G17-06"] }),
  s("G6-02", { name: "Cocobutts", web: "cocobutts.is", person: "Elín Kristjánsdóttir", title: "eigandi (skv. vef)", phoneNote: "ekkert númer fannst, bara netfang", email: "cocobutts21@gmail.com", status: "ja", date: "3.12.2026", thread: "1a23840a60f38c73", quote: "Mjög spennandi, alveg til í að skoða. Spyr um kostnað.", thjonusta: "Taubleyjur (leiga og fræðsla) og netnámskeið í koppaþjálfun", einnig: ["G6-09"] }),
  s("G6-06", { name: "Salma", aliases: ["Salma (GK Dætur ehf.)"], web: "salma.is", person: "Svala og Svanhvít", title: "eigendur", phoneNote: "ekkert númer fannst, bara netfang", email: "salma@salma.is", status: "ja", date: "3.12.2026", thread: "1a237321793d184b", quote: "Við erum til í að heyra meira!", thjonusta: "Fjölskyldurekin vefverslun: barnaolía, skiptivörur og barnaherbergisvörur", einnig: ["G6-04"] }),
  s("G17-11", { name: "Vöggugjafir", web: "voggugjafir.is", person: "Indíana Unnarsdóttir", title: "framkvæmdastjóri", phone: "695 7752", phoneNote: "af vefnum", email: "voggugjafir@voggugjafir.is", status: "ja", date: "3.12.2026", thread: "1a237310ff1c9dc8", quote: "Spyr hver kostnaðurinn er (Indíana framkvæmdastjóri).", thjonusta: "Vefverslun á Akranesi með gjafir og nýburaföt (lífræn bómull)", einnig: ["G5-01", "G5-03"] }),
  s("G7-05", { name: "Reykjanesapótek", web: "reykjanesapotek.is", person: "Björn Traustason", phone: "421 3393", phoneNote: "apótekið", email: "bjorn@reykjanesapotek.is", status: "ja", date: "3.12.2026", thread: "1a23733ea3fcbb79", quote: "Áhugasöm um að heyra um málið (Björn). Bendir á Bæjarapótek.", thjonusta: "Sjálfstætt lágverðsapótek með tvö útibú í Reykjanesbæ og vefverslun" }),
  s("G3-14", { name: "Bíum Bíum", aliases: ["Bíumbíum", "BíumBíum"], web: "biumbium.is", person: "Sandra", phone: "571 3566", email: "bium@biumbium.is", status: "ja", date: "3.12.2026", thread: "1a2373031f783a41", quote: "Hljómar mjög spennandi, vill frekari upplýsingar (Sandra).", thjonusta: "Barnavöruverslun í Reykjavík: föt, ungbarnavörur, BeSafe bílstólar og leikföng", einnig: ["G2-02", "G5-01", "G15-07"] }),
  s("G15-08", { name: "Hjal verslun", aliases: ["Hjal"], web: "hjal.is", person: "Hrafnhildur H. Karlsdóttir", phone: "869 4525", email: "hjal@hjal.is", status: "ja", date: "3.12.2026", thread: "1a238415a9186951", quote: "Alveg til í að vera með. Sendi líka umsókn gegnum vefinn (Hrafnhildur).", thjonusta: "Vefverslun fyrir börn og mæður: naghringir og ungbarnaleikföng", einnig: ["G2-08"] }),
  s("G17-01", { name: "Rakel Ósk ljósmyndari", aliases: ["Rakel Ósk Sigurðardóttir ljósmyndari"], web: "rakelosk.com", person: "Rakel Ósk Sigurðardóttir", title: "ljósmyndari", phoneNote: "ekkert númer fannst, bara netfang", email: "rakel@rakelosk.com", status: "ja", date: "3.12.2026", thread: "1a238419f7271e35", quote: "Vill ekki afslætti en er opin. Spyr um kostnað, bindingu, dreifingu og aðra ljósmyndara.", thjonusta: "Ljósmyndari: afslappaðar nýburamyndatökur heima og meðgöngumyndir", einnig: ["G17-02"] }),
  s("G4-01", { name: "Sofa Borða Elska", web: "sofabordaelska.is", person: "Hafdís", phoneNote: "ekkert númer fannst, bara netfang", email: "sofabordaelska@sofabordaelska.is", status: "ja", date: "2.12.2026", thread: "1a237336789c22cc", quote: "Þetta er áhugavert, til í að skoða þetta nánar (Hafdís).", thjonusta: "Svefnráðgjöf og netnámskeið fyrir börn 4 mánaða til 2 ára" }),
  s("G17-01", { name: "Harpa Hrund ljósmyndari", aliases: ["Harpa Hrund Ljósmyndari"], web: "harpahrund.is", person: "Harpa Hrund Bjarnadóttir", title: "ljósmyndari", phone: "517 5550", email: "harpa@harpahrund.is", status: "ja", date: "2.12.2026", thread: "1a23728e6df9939b", quote: "Hljómar spennandi, vill sjá verðskrána.", thjonusta: "Ljósmyndastofa í Mosfellsbæ: bumbu-, nýbura- og mánaðarmyndir fyrsta árið", einnig: ["G17-02", "G17-03"] }),
  s("G1-05", { name: "Móðurafl", web: "modurafl.is", person: "Dagný Erla Vilbergsdóttir", title: "stofnandi", phone: "698 2977", email: "dagnyerla@modurafl.is", status: "ja", date: "2.12.2026", thread: "1a2372da3e9a30e3", quote: "Spyr hvernig þetta gangi fyrir sig og hver kostnaðurinn sé (Dagný Erla).", thjonusta: "Fæðingarundirbúningur, doulustuðningur og markþjálfun eftir fæðingu", einnig: ["G1-07", "G8-08"] }),
  s("G7-12", { name: "Trappa", web: "trappa.is", person: "Tinna Sigurðardóttir", phone: "555 6363", alt: { name: "Halldís Ólafsdóttir (í cc, halldis@trappa.is)", phone: "555 6363" }, email: "tinna@trappa.is", status: "ja", date: "2.12.2026", thread: "1a2372e096b3b63a", quote: "Mjög áhugavert, við höfum áhuga, spyr um kostnað (Tinna, Halldís í cc).", thjonusta: "Talþjálfun, iðjuþjálfun og atferlisráðgjöf fyrir börn, á staðnum og á netinu", einnig: ["G7-13", "G7-14"] }),

  // Spyr
  s("G4-07", { name: "Húsgagnaheimilið", web: "husgogn.is", person: "Ólafur H. Hákonarson", title: "markaðsráðgjafi (Black Flamingo)", phone: "699 5900", alt: { name: "Magnús Magnússon, verslunin", phone: "586 1000" }, email: "olafur@blackflamingo.is", status: "spurning", date: "6.12.2026", thread: "1a2372db2532619e", quote: "Magnús hafnaði 3.12 („hentar ekki að þessu sinni“), en markaðsráðgjafi þeirra Ólafur (Black Flamingo) spurði 6.12 um dreifingu og verð auglýsinga.", thjonusta: "Fjölskyldurekin barnavöruverslun: barnaherbergishúsgögn, barnarúm, systkina- og hlaupakerrur", einnig: ["G3-14", "G3-03", "G3-04"], warn: "Eigandinn sagði nei en markaðsráðgjafinn spyr. Tala við Ólaf." }),
  s("G2-01", { name: "Von í brjósti", aliases: ["Von brjósti"], web: "vonibrjosti.is", person: "Hulda Sigurlína (Lína) Þórðardóttir", title: "brjóstagjafaráðgjafi", phoneNote: "ekkert númer fannst, bara netfang", email: "linathordar@gmail.com", status: "ja", date: "7.12.2026", thread: "1a23730cff35fa75", quote: "Var jákvæð í samtali 7.12. Helgi heyrir í henni í lok næstu viku (um 18.12). Spurði fyrst 4.12 hvað þetta kostaði.", thjonusta: "Brjóstagjafaráðgjöf í Reykjavík og Hveragerði og í myndsímtali" }),
  s("G15-01", { name: "Þjálfun í vatni", web: "thjalfunivatni.is", person: "Jóhanna", phone: "693 2288", email: "thjalfunivatni@gmail.com", status: "spurning", date: "3.12.2026", thread: "1a237329c1f048d1", quote: "Spyr hvort bæklingurinn fari til foreldra í Reykjanesbæ.", thjonusta: "Ungbarnasund og meðgöngusund í Akurskóla, Reykjanesbæ" }),

  // Bíður
  s("G17-01", { name: "Barna & fjölskylduljósmyndir", aliases: ["Barna & fjölskylduljósmyndir ehf."], web: "ljosmyndir.net", person: "Gunnar Leifur Jónasson", title: "ljósmyndari", phone: "564 6440", email: "ljosmyndir@ljosmyndir.net", status: "bidur", date: "3.12.2026", thread: "1a2372a11fa5e3af", quote: "Efins um afslætti, auglýsir aldrei. Eftir svar Helga: „getum skoðað þetta í næstu viku“.", thjonusta: "Barna- og fjölskylduljósmyndastofa í Núpalind, Kópavogi", einnig: ["G17-03"] }),
  s("G6-01", { name: "Nathan", aliases: ["Nathan hf."], web: "nathan.is", person: "Sandra Vilborg Jónsdóttir", title: "barnavörur", phoneNote: "ekkert númer fannst, bara netföng", alt: { name: "Hildur Soffía Vignisdóttir, markaðsstjóri (hildur.vignisdottir@nathan.is)", phone: "" }, email: "sandra.jonsdottir@nathan.is", status: "bidur", date: "3.12.2026", thread: "1a23c033a3667b31", quote: "Markaðsstjóri setti Söndru (barnavörur) í cc: „skoðum og látum vita ef tækifæri“.", thjonusta: "Heildsala með umboð fyrir Libero bleyjur og Ella's Kitchen barnamat", einnig: ["G2-09"] }),
  s("G15-01", { name: "Ungbarnasund Erlu", web: "ungbarnasunderlu.is", person: "Erla", title: "eigandi", phone: "615 2121", email: "erla@ungbarnasunderlu.is", status: "bidur", date: "3.12.2026", thread: "1a2372fc417ed529", quote: "Ætlar að skoða þetta og svara betur síðar.", thjonusta: "Ungbarnasund 3 mán.–2,5 ára í Suðurbæjarlaug, Hafnarfirði" }),
  s("G7-05", { name: "Lyfjaval", web: "lyfjaval.is", person: "Ásgeir", title: "framkvæmdastjóri", phone: "517 5500", phoneNote: "aðalnúmer", alt: { name: "Árni Þ. Kristjánsson, lyfsöluleyfishafi á Selfossi (svaraði)", phone: "" }, email: "asgeir@lyfjaval.is", status: "bidur", date: "3.12.2026", thread: "1a23733488b28315", quote: "Vísar á Ásgeir framkvæmdastjóra (asgeir@lyfjaval.is).", thjonusta: "Lágverðsapótekakeðja með bílaapótek í Hæðasmára og heimsendingu", einnig: ["G6-01", "G1-N1"] }),
  s("G7-05", { name: "Garðs Apótek", web: "gardsapotek.is", person: "Bogga Eggertsdóttir", title: "skrifstofa Apótekarans", phone: "568 0990", phoneNote: "Garðs Apótek; Jóhanna svaraði", email: "Bogga.Eggertsdottir@apotekarinn.is", status: "bidur", date: "3.12.2026", thread: "1a237336bb28c292", quote: "Hluti af Apótekaranum, vísar á skrifstofu þar (Bogga Eggertsdóttir).", thjonusta: "Lágverðsapótek á Sogavegi með heimsendingu (Apótekarinn)", einnig: ["G1-N1"] }),
  s("G7-09", { name: "Tannlæknastofan Turninn", web: "tannlaeknastofan.is", person: "", title: "Smáratorgi", phone: "512 4810", phoneNote: "stofan", email: "info@tannlaeknastofan.is", status: "bidur", date: "3.12.2026", thread: "1a23729d6a1005cb", quote: "Efast um afsláttarbók því barnatannlækningar kosta 3.500 kr./ár alls staðar. Helgi svaraði með hugmyndum.", thjonusta: "Tannlæknastofa á Smáratorgi, Kópavogi, með barnasíðu" }),
  s("G7-09", { name: "Clinica tannlæknastofa", web: "clinica.is", person: "Alda", title: "móttaka, Bæjarlind 6", phone: "554 2122", email: "mottaka@clinica.is", status: "bidur", date: "3.12.2026", thread: "1a23730ad6fb57b5", quote: "Móttakan sendi á eiganda sem verður í sambandi.", thjonusta: "Tannlæknastofa í Bæjarlind, Kópavogi, fyrir alla aldurshópa" }),
  s("G7-09", { name: "Tanntorg", web: "tanntorg.is", person: "", title: "Garðatorgi", phone: "588 8191", phoneNote: "stofan", email: "tanntorg@tanntorg.is", status: "bidur", date: "3.12.2026", thread: "1a2372a14313f136", quote: "Sent á rétta aðila sem eiga eftir að skoða málið.", thjonusta: "Tannlæknastofa á Garðatorgi, Garðabæ" }),
  s("G15-09", { name: "Hulan.is", web: "hulan.is", person: "Elva", title: "Skjaldbaka heildverslun", phoneNote: "ekkert númer fannst, bara netfang", email: "skjaldbaka@skjaldbaka.is", status: "bidur", date: "3.12.2026", thread: "1a23841a0260a31a", quote: "Til í að skoða þetta eftir áramót, biður Helga að heyra í sér þá (Elva).", thjonusta: "Vefverslun með viðarleikföng, þroskakassa og Jellycat", einnig: ["G15-07", "G15-08"] }),
  s("G11-04", { name: "Arion banki", aliases: ["Arion banki hf."], web: "arionbanki.is", person: "Örvar Freyr", title: "þjónustuver", phone: "444 7000", phoneNote: "aðalnúmer", email: "arionbanki@arionbanki.is", status: "bidur", date: "3.12.2026", thread: "1a237295e9c52925", quote: "Pósturinn móttekinn og sendur á aðra deild innan bankans sem fer yfir hann.", thjonusta: "Banki: barnasparnaður, tryggingar og fjármálaráðgjöf fyrir fjölskyldur" }),

  // Nei
  s("G19-05", { name: "Nettó", aliases: ["Nettó (Samkaup)"], web: "netto.is", person: "Katrín Aagestad Gunnarsdóttir", title: "markaðsstjóri Nettó og Kjörbúða", phone: "421 5400", email: "katrin@netto.is", status: "nei", date: "8.12.2026", thread: "1a25494077ae4460", quote: "Áhugaverð hugmynd, en taka ekki þátt að svo stöddu.", thjonusta: "Matvöruverslanakeðja (Samkaup)" }),
  s("G7-05", { name: "Lyfja", web: "lyfja.is", person: "Sigríður Antonsdóttir", title: "markaðsmál", phoneNote: "ekkert beint númer", email: "markadsmal@lyfja.is", status: "nei", date: "7.12.2026", thread: "1a2373304b915505", quote: "Sjá sér ekki fært að taka þátt að þessu sinni.", thjonusta: "Apótekakeðja" }),
  s("G7-05", { name: "Akureyrarapótek", web: "akap.is", person: "Gauti Einarsson", phoneNote: "ekkert númer fannst", email: "gauti@akap.is", status: "nei", date: "3.12.2026", thread: "1a23728a3d85a271", quote: "Nei takk.", thjonusta: "Apótek á Akureyri" }),
  s("G4-03", { name: "Lín Design", web: "lindesign.is", person: "Ágústa Gísladóttir", phone: "533 2220", email: "agusta@lindesign.is", status: "nei", date: "3.12.2026", thread: "1a237282652735ca", quote: "Nei, hentar ekki að þessu sinni.", thjonusta: "Rúmföt, sængur og barnavörur úr lífrænni bómull" }),
  s("G5-03", { name: "Hans og Gréta", aliases: ["Hans og Grétu"], web: "hansoggreta.is", person: "Hrefna Björnsdóttir", phoneNote: "ekkert númer fannst", email: "hansoggreta@hansoggreta.is", status: "nei", date: "3.12.2026", thread: "1a23728e3d72173f", quote: "Nei takk.", thjonusta: "Barnafataverslun" }),
  s("G17-01", { name: "Rutenberg ljósmyndastofa", web: "rutenberg.is", person: "Gabriel Rutenberg", title: "ljósmyndari", phoneNote: "ekkert númer fannst", email: "gabrielrutenberg@gmail.com", status: "nei", date: "3.12.2026", thread: "1a237315031e36b7", quote: "Hef ekki áhuga.", thjonusta: "Ljósmyndastofa" }),
  s("G15-02", { name: "Dharma Heilsa", web: "dharmaheilsa.is", person: "Gunna Húnfjörð", phone: "852 7733", email: "gunna@dharmaheilsa.is", status: "nei", date: "3.12.2026", thread: "1a23731aaed0020b", quote: "Nei takk.", thjonusta: "Heilsa og ungbarnanudd" }),
  s("G7-13", { name: "Lífsbrunnur", aliases: ["Lífsbrunnur ehf."], web: "lifsbrunnur.is", person: "Guðrún Jóhanna Benediktsdóttir", title: "iðjuþjálfi", phone: "822 0910", email: "gudrun@lifsbrunnur.is", status: "nei", date: "3.12.2026", thread: "1a237340524de225", quote: "Ekki núna takk.", thjonusta: "Iðjuþjálfun, félagsfærni og lesblinduráðgjöf" }),
  s("G2-09", { name: "Lindsay", web: "lindsay.is", person: "Alda Björk Larsen", title: "markaðsmál", phone: "533 2600", phoneNote: "aðalnúmer", email: "marketing@lindsay.is", status: "nei", date: "4.12.2026", thread: "1a23732841f5e71f", quote: "Sjáum ekki að þetta henti okkur að svo stöddu.", thjonusta: "Heildsala: barnamatur og Huggies bleyjur" }),
  s("G8-01", { name: "Efling sjúkraþjálfun", web: "eflingehf.is", person: "Ásta Þorsteinsdóttir", title: "framkvæmdastjóri", phone: "461 2223", email: "asta@eflingehf.is", status: "nei", date: "4.12.2026", thread: "1a237329eedb8476", quote: "Geta ekki veitt afslátt af vinnu sjálfstæðra sjúkraþjálfara sem SÍ niðurgreiðir.", thjonusta: "Sjúkraþjálfun á Akureyri" }),
  s("G7-05", { name: "Bæjarapótek", web: "baejarapotek.is", person: "Þórður Hermannsson", title: "lyfsali", phone: "561 5561", email: "apotek@baejarapotek.is", status: "nei", date: "3.12.2026", thread: "1a23bc066f81fb8f", quote: "Flott framtak, gætu haft áhuga í framtíðinni en ekki núna.", thjonusta: "Apótek á Seltjarnarnesi" }),
  s("G7-09", { name: "Hlýja tannlæknastofa", aliases: ["Hlýja Tannlæknastofa"], web: "hlyja.is", person: "Sigríður Árnadóttir", phone: "561 3130", email: "sigridur@hlyja.is", status: "nei", date: "3.12.2026", thread: "1a2372a20e2ec59a", quote: "Ekki fyrirhugað að taka þátt eins og staðan er.", thjonusta: "Tannlæknastofa" }),
  s("G8-06", { name: "Sálfræðingarnir", web: "salfraedingarnir.is", person: "Sigríður Björk Þormar", title: "sálfræðingur", phone: "511 0700", email: "sirry@salfraedingarnir.is", status: "nei", date: "3.12.2026", thread: "1a23728620beca48", quote: "Þetta er ekki okkar skjólstæðingahópur.", thjonusta: "Sálfræðistofa" }),
  s("G17-01", { name: "Basia G", aliases: ["Basia G – Photography Studio"], web: "basiag.com", person: "Barbara Gancarek-Śliwińska", title: "ljósmyndari", phoneNote: "ekkert númer fannst", email: "basia@basiag.com", status: "nei", date: "3.12.2026", thread: "1a2383fc1078cab7", quote: "Nei :)", thjonusta: "Nýbura- og fjölskylduljósmyndari" }),
  s("G8-06", { name: "Hlöðuloftið", aliases: ["Hlöðuloftið - sálfræðistofa"], web: "hloduloftid.com", person: "Þorkatla Sigurðardóttir", phoneNote: "ekkert númer fannst", email: "thorkatla@hloduloftid.is", status: "nei", date: "6.12.2026", thread: "1a23729b6018eafc", quote: "Biður um að vera tekin af listanum, á ekki við.", thjonusta: "Sálfræðistofa", warn: "Bað um að vera tekin af listanum. Ekki hafa samband aftur." }),
  s("G2-06", { name: "Icepharma", web: "icepharma.is", person: "Hrefna Rós Hlynsdóttir", title: "Ósar", phone: "540 8000", phoneNote: "aðalnúmer", email: "hrefna.ros@osar.is", status: "nei", date: "4.12.2026", thread: "1a2372e2fa71136a", quote: "Hentar ekki að þessu sinni, má heyra í þeim aftur síðar (Ósar).", thjonusta: "Heildsala: ungbarnablöndur, barnamatur og Natracare" }),
  s("G15-01", { name: "Ungbarnasund Bjargar", web: "instagram.com/ungbarnasundbjargar", person: "Björg Ósk Bjarnadóttir", phoneNote: "ekkert númer fannst", email: "bjorgbja@gmail.com", status: "nei", date: "3.12.2026", thread: "1a23c42bfbadf1f0", quote: "Lítill einyrki, getur ekki greitt fyrir markaðsþjónustu.", thjonusta: "Ungbarnasund, einyrki" }),
  s("G15-01", { name: "Sundskóli Marínar", web: "facebook.com/sundskolimarinar", person: "Marín Laufey Davíðsdóttir", phoneNote: "ekkert númer fannst", email: "sundskolimarinar@gmail.com", status: "nei", date: "3.12.2026", thread: "1a23c428b91a8d83", quote: "Takk, en hef því miður ekki áhuga.", thjonusta: "Ungbarnasund og sundskóli" }),
  s("G7-09", { name: "Með bros á vör", web: "medbrosavor.is", person: "Móttaka", phone: "562 2464", email: "mottaka@soltun26.is", status: "nei", date: "3.12.2026", thread: "1a2383f976161d5f", quote: "Tannlækningar barna gjaldfrjálsar, geta ekki veitt afslátt.", thjonusta: "Tannlæknastofa í Sóltúni" }),
  s("G17-01", { name: "Stúdíó Stund", web: "studiostund.com", person: "Laufey Ósk Magnúsdóttir", title: "ljósmyndari", phone: "482 2044", email: "studiostund@studiostund.is", status: "nei", date: "3.12.2026", thread: "1a237342e405b031", quote: "Á ekki við. Myndi skoða bók fyrir foreldra fermingarbarna.", thjonusta: "Ljósmyndastofa á Selfossi" }),
  s("G17-01", { name: "KB.Wiencke Photography", web: "kbwiencke.com", person: "Karen Björk", title: "ljósmyndari", phone: "693 5933", email: "karenbjork23@gmail.com", status: "nei", date: "3.12.2026", thread: "1a23bc416460a433", quote: "Hef ekki áhuga eins og er.", thjonusta: "Bumbu-, nýbura- og fjölskylduljósmyndari" }),
  s("G2-01", { name: "Lucina", web: "lucina.is", person: "Júlíana Magnúsdóttir", phoneNote: "ekkert númer fannst", email: "julianamagg@gmail.com", status: "nei", date: "3.12.2026", thread: "1a23843ba9addd36", quote: "Í fríi vegna framhaldsnáms, nei eins og er.", thjonusta: "Brjóstagjafaráðgjöf í Hafnarfirði" }),
  s("G10-05", { name: "Heimilisþrif", web: "heimilisthrif.is", person: "Hera", phone: "557 8882", email: "heimilisthrif@heimilisthrif.is", status: "nei", date: "3.12.2026", thread: "1a23729501478584", quote: "Hafa ekki tök á að vera með að þessu sinni.", thjonusta: "Heimilisþrif" }),
  s("G4-01", { name: "Svefnráðgjöf.is", web: "svefnradgjof.is", person: "Kristín Flygenring", title: "sérfræðingur í barnahjúkrun", phone: "695 0100", email: "kristin@svefnradgjof.is", status: "nei", date: "3.12.2026", thread: "1a2372821b6bc697", quote: "Er aldrei með afslætti, sér ekki að þetta henti. Helgi svaraði með öðrum tilboðshugmyndum.", thjonusta: "Svefnráðgjöf fyrir ungbörn" }),
  s("G1-01", { name: "Curvy & Stout", aliases: ["Curvy (Curvy & Stout)"], web: "curvy.is", person: "Vilborg", phone: "581 1552", email: "pantanir@curvy.is", status: "nei", date: "3.12.2026", thread: "1a23730eba5ee87d", quote: "Meðgöngulínan mögulega að hætta, hentar ekki eins og er.", thjonusta: "Fataverslun í stórum stærðum með meðgöngulínu" }),
  s("G18-01", { name: "Textíl", aliases: ["Textíll ehf."], web: "textil.is", person: "Hrönn Vilhelmsdóttir", phone: "822 3584", email: "hronn61@gmail.com", status: "nei", date: "3.12.2026", thread: "1a2372d73b1e5352", quote: "Nei takk, lítið fyrirtæki.", thjonusta: "Skírnarkjólar og textílvörur" }),
  s("G7-09", { name: "Tannir tannlæknastofa", web: "tannir.is", person: "Kristín", phone: "564 5466", email: "tannir@tannir.is", status: "nei", date: "3.12.2026", thread: "1a2372922b1af521", quote: "Nei takk.", thjonusta: "Tannlæknastofa" }),
  s("G8-03", { name: "UltraForm", web: "ultraform.is", person: "", phone: "662 1352", email: "ultraform@ultraform.is", status: "nei", date: "3.12.2026", thread: "1a238433659765c5", quote: "Vinna ekki með afslætti, nánast fullt og biðlisti í mömmutíma.", thjonusta: "Líkamsrækt með mömmutímum" }),
  s("G1-04", { name: "Faðmur", web: "fadmur.is", person: "Jenný Maggý Rúriksdóttir", phone: "697 3991", email: "jenny@fadmur.is", status: "nei", date: "2.12.2026", thread: "1a23732db7d57466", quote: "Í pásu með tíma fyrir verðandi foreldra, afþakkar í bili.", thjonusta: "Meðgöngujóga og mömmujóga í Hafnarfirði" }),
  s("G1-05", { name: "Fæðingarheimilið", aliases: ["Fæðingarheimilið (Fæðingarheimili Reykjavíkur)"], web: "faedingarheimilid.is", person: "Embla Ýr Guðmundsdóttir", title: "framkvæmdastjóri", phone: "537 0660", email: "embla@faedingarheimilid.is", status: "nei", date: "2.12.2026", thread: "1a237339629f4403", quote: "Við afþökkum eins og er.", thjonusta: "Fæðingarheimili: fæðingar, námskeið, jóga og brjóstagjafaráðgjöf" }),
  s("G3-14", { name: "Petit", web: "petit.is", person: "Linnea Ahle", phone: "779 5513", email: "petit@petit.is", status: "nei", date: "2.12.2026", thread: "1a23730383652b25", quote: "Ekki áhuga á að taka þátt að svo stöddu.", thjonusta: "Barnavöruverslun: Bugaboo, Ergobaby, Sebra og föt" }),
  s("G1-06", { name: "Björkin", web: "bjorkin.is", person: "Arney", phone: "567 9080", email: "bjorkin@bjorkin.is", status: "nei", date: "2.12.2026", thread: "1a237344732b27df", quote: "Þjónustan greidd af Sjúkratryggingum, hentar ekki.", thjonusta: "Ljósmæðrastofa: heimafæðingar, heimaþjónusta og brjóstagjafaráðgjöf" }),
  s("G17-01", { name: "AKS ljósmyndun", web: "aksljosmyndun.com", person: "Anna Kristín Scheving", title: "ljósmyndari", phone: "772 9200", email: "annakscheving@gmail.com", status: "nei", date: "2.12.2026", thread: "1a23728658e90804", quote: "Nei takk eins og staðan er í dag.", thjonusta: "Ljósmyndari: bumbu-, nýbura- og fjölskyldumyndir" }),
];

const OUTCOME_BY_STATUS: Record<SvarStada, Company["lastCallOutcome"]> = {
  ja: "interested",
  spurning: "call_again",
  bidur: undefined,
  nei: "rejected",
};

/** Er fyrirtækið í gagnagrunninum sama fyrirtæki og svarið? */
export function matchesForeldriSvar(c: Pick<Company, "name">, s: ForeldriSvar): boolean {
  const target = normName(c.name);
  return [s.name, ...(s.aliases || [])].some((n) => normName(n) === target);
}

export function foreldriSvarFor(c: Pick<Company, "name">): ForeldriSvar | undefined {
  return FORELDRA_SVOR.find((s) => matchesForeldriSvar(c, s));
}

export function foreldraFlokkurFor(category?: string): Flokkur | undefined {
  const id = flokkId(category);
  return id ? FORELDRA_FLOKKAR.find((f) => flokkId(f.undirgeiri) === id) : undefined;
}

/** Hve mörg svör (önnur en nei) sækja um flokkinn samkvæmt svaralistanum. */
function seedCountIn(undirgeiri: string): number {
  const id = flokkId(undirgeiri);
  return FORELDRA_SVOR.filter((s) => s.status !== "nei" && flokkId(s.undirgeiri) === id).length;
}

/** Breytir svari í fyrirtæki sem hægt er að vista í gagnagrunninn (lead_source = foreldrabok_svar). */
export function foreldriSvarToCompany(s: ForeldriSvar): Omit<Company, "id" | "createdAt"> {
  const contacts = [
    { id: crypto.randomUUID(), name: s.person || s.name, phone: s.phone || "", email: s.email },
    ...(s.alt ? [{ id: crypto.randomUUID(), name: s.alt.name, phone: s.alt.phone }] : []),
  ];
  const notesLines = [
    `Svar ${s.date} (${s.source}).`,
    s.phoneNote ? `Sími: ${s.phoneNote}.` : "",
    s.warn ? `Ath: ${s.warn}` : "",
  ].filter(Boolean);
  return {
    name: s.name,
    owner: [s.person, s.title].filter(Boolean).join(", "),
    companyId: "",
    websiteUrl: `https://${s.web}`,
    phone: s.phone || undefined,
    email: s.email,
    industry: s.geiri,
    category: s.undirgeiri,
    leadSource: FORELDRA_SVAR_SOURCE,
    stage: FORELDRA_SVAR_STAGE,
    pitch: s.quote,
    rejected: s.status === "nei",
    rejectedAt: s.status === "nei" ? new Date().toISOString() : undefined,
    lastCallOutcome: OUTCOME_BY_STATUS[s.status],
    registeredInSvif: false,
    estimatedPrice: verdFor(seedCountIn(s.undirgeiri)).ein,
    contacts,
    checklist: [],
    notes: notesLines.join("\n"),
    personalityDescription: "",
    previewSent: false,
    projectedEarnings: 0,
    monthlyPaymentActive: false,
  };
}
