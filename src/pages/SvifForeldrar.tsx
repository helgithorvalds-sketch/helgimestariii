import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowLeft, Search, Phone, ChevronDown, ChevronRight, StickyNote, Baby, Check, ExternalLink, User, MapPin, Gift, BadgeCheck, CircleDashed, Info,
  Mail, MessageSquareQuote, Send, Reply, BookOpen, X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { ForeldrarFlokkur } from "@/data/svifForeldrarFlokkar";
import type { ContactPerson } from "@/types";

/**
 * Svif foreldrar: fyrirtæki sem gætu keypt pláss í bæklingi fyrir nýbakaða foreldra.
 * Hver röð í `companies` (lead_source = "foreldrabok") er eitt fyrirtæki í einum flokki.
 * Sama fyrirtæki getur verið í mörgum flokkum; hringingar og glósur fylgja fyrirtækinu í alla flokka þess.
 * industry = „G7 · Heilsa barna“, category = „G7-09 · Barnatannlæknar“, address = svæði,
 * pitch = lýsing (lína 1) og svo línur eins og „Afsláttur: …“, „Athugasemd: …“, „Tegund: …“, „Staðfest: já“,
 * „Sími 2: …“, „Sími frá: …“, „Um númer: …“, „Eigandi frá: …“ og „Lykill: …“ (lykill fyrirtækisins, eins í öllum flokkum þess).
 * Upplýsingar um hvern flokk (vandamál foreldra, stig, markaðsyfirlit) eru í src/data/svifForeldrarFlokkar.ts.
 *
 * Póstherferðin (tools/foreldra-postur) skráir hvern sendan póst og hvert svar í `communications` með
 * „Bæklingurinn“ efst sýnir fyrirtækin sem eru hökuð í flokk (svif_valid), raðað eftir geira og flokki.
 * source_ref „foreldrar:1|2|3:…“ (sendur póstur), „foreldrar:svar:…“ (svar) eða „foreldrar:skil:…“ (skilaði sér ekki).
 * Sá sem svaraði fer í owner og contacts, og svarstaðan í last_call_outcome eins og á „Svif fyrirtæki“:
 * já = interested, spyr = call_again, nei = rejected. Kaflinn „Póstherferð“ efst á síðunni les þetta.
 */
const LEAD_SOURCE = "foreldrabok";

interface Row {
  id: string;
  name: string;
  owner: string;
  phone: string | null;
  website_url: string | null;
  ja_url: string | null;
  industry: string | null;
  category: string | null;
  address: string | null;
  pitch: string | null;
  notes: string;
  svif_valid: boolean;
  last_call_outcome: string | null;
  email: string | null;
  contacts: ContactPerson[] | null;
}

/** Ein færsla póstherferðarinnar í `communications`. */
interface Comm {
  id: string;
  company_id: string;
  subject: string | null;
  body: string;
  occurred_at: string;
  source_ref: string | null;
}

/** Staða eins fyrirtækis í póstherferðinni. */
interface Herferd {
  key: string;
  row: Row;
  /** Flokkar fyrirtækisins, án númers. */
  flokkar: string[];
  /** Hvenær póstur 1, 2 og 3 fóru út. */
  sent: Partial<Record<1 | 2 | 3, string>>;
  /** Svörin, elsta fyrst. */
  svor: Comm[];
  /** Pósturinn skilaði sér ekki. */
  skil: Comm | null;
}

type HerferdStada = "ja" | "spyr" | "nei" | "oflokkad" | "bidur" | "skil";
type HerferdSia = "svor" | "ja" | "spyr" | "nei" | "bidur" | "skil";

const STADA_PILL: Record<HerferdStada, { label: string; cls: string }> = {
  ja: { label: "Já", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300" },
  spyr: { label: "Spyr", cls: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300" },
  nei: { label: "Nei", cls: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300" },
  oflokkad: { label: "Svar, óflokkað", cls: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300" },
  bidur: { label: "Bíður svars", cls: "bg-muted text-muted-foreground" },
  skil: { label: "Skilaði sér ekki", cls: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300" },
};

/** Svarstaðan er geymd í símtalaútkomunni, eins og á „Svif fyrirtæki“. */
const SVAR_UTKOMUR: { value: string; label: string; cls: string }[] = [
  { value: "interested", label: "Já", cls: "border-emerald-400 text-emerald-700 dark:text-emerald-300" },
  { value: "call_again", label: "Spyr", cls: "border-amber-400 text-amber-700 dark:text-amber-300" },
  { value: "rejected", label: "Nei", cls: "border-red-400 text-red-700 dark:text-red-300" },
];

function herferdStada(h: Herferd): HerferdStada {
  const o = h.row.last_call_outcome;
  if (o === "rejected") return "nei";
  if (o === "interested") return "ja";
  if (o === "call_again") return "spyr";
  if (h.svor.length) return "oflokkad";
  if (h.skil) return "skil";
  return "bidur";
}

/** „3.12.“: skrifað í höndunum því ekki allir vafrar kunna íslenskt dagsetningarsnið. */
const dagur = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()}.${d.getMonth() + 1}.`;
};
const STADA_ROD: HerferdStada[] = ["ja", "spyr", "oflokkad", "nei", "bidur", "skil"];

interface Info {
  desc: string;
  offer: string;
  note: string;
  type: string;
  verified: boolean;
  phone2: string;
  phoneSrc: string;
  phoneNote: string;
  ownerSrc: string;
  key: string;
}

const OUTCOMES: { value: string; label: string; cls: string }[] = [
  { value: "answered", label: "Svaraði", cls: "border-blue-400 text-blue-700 dark:text-blue-300" },
  { value: "no_answer", label: "Svaraði ekki", cls: "border-amber-400 text-amber-700 dark:text-amber-300" },
  { value: "interested", label: "Áhugi", cls: "border-emerald-400 text-emerald-700 dark:text-emerald-300" },
  { value: "rejected", label: "Ekki áhugi", cls: "border-red-400 text-red-700 dark:text-red-300" },
  { value: "call_again", label: "Hringja aftur", cls: "border-purple-400 text-purple-700 dark:text-purple-300" },
];
const outcomeLabel = (v?: string | null) => OUTCOMES.find((o) => o.value === v)?.label || null;

const STIG_ROD = ["Meðganga", "0–3 mán", "3–12 mán", "1–3 ár", "Allt tímabilið", "Foreldrarnir"];
const THORF: Record<string, string> = { Allir: "allir foreldrar", Margir: "margir foreldrar", Sumir: "sumir foreldrar" };

const fold = (s: string) =>
  (s || "").toLowerCase().replace(/þ/g, "th").replace(/ð/g, "d").replace(/æ/g, "ae").replace(/ö/g, "o")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");

const NORTH = /akureyri|norðurland|nordurland|húsavík|husavik|siglufj|dalvík|dalvik|ólafsfj|olafsfj/i;

function parsePitch(p: string | null, fallbackKey: string): Info {
  const info: Info = { desc: "", offer: "", note: "", type: "", verified: false, phone2: "", phoneSrc: "", phoneNote: "", ownerSrc: "", key: fallbackKey };
  (p || "").split("\n").forEach((line, i) => {
    if (i === 0) { info.desc = line.trim(); return; }
    const m = line.match(/^(Afsláttur|Athugasemd|Tegund|Staðfest|Sími 2|Sími frá|Um númer|Eigandi frá|Lykill):\s*(.*)$/);
    if (!m) return;
    const v = m[2].trim();
    if (m[1] === "Afsláttur") info.offer = v;
    else if (m[1] === "Athugasemd") info.note = v;
    else if (m[1] === "Tegund") info.type = v;
    else if (m[1] === "Staðfest") info.verified = v.toLowerCase().startsWith("já");
    else if (m[1] === "Sími 2") info.phone2 = v;
    else if (m[1] === "Sími frá") info.phoneSrc = v;
    else if (m[1] === "Um númer") info.phoneNote = v;
    else if (m[1] === "Eigandi frá") info.ownerSrc = v;
    else if (m[1] === "Lykill" && v) info.key = v;
  });
  return info;
}

/** „G7-09 · Barnatannlæknar“ → { id: "G7-09", title: "Barnatannlæknar" } */
function splitLabel(s: string | null) {
  const m = (s || "").match(/^([A-Z0-9-]+)\s*·\s*(.*)$/);
  return m ? { id: m[1], title: m[2] } : { id: "", title: s || "Óflokkað" };
}

const telHref = (p: string) => `tel:+354${p.replace(/\D/g, "")}`;
const natural = (a: string, b: string) => a.localeCompare(b, "is", { numeric: true });

export default function SvifForeldrar() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [flokkar, setFlokkar] = useState<Record<string, ForeldrarFlokkur>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("");
  const [stig, setStig] = useState("");
  const [onlyPhone, setOnlyPhone] = useState(false);
  const [onlyNorth, setOnlyNorth] = useState(false);
  const [onlyOffer, setOnlyOffer] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyChosen, setOnlyChosen] = useState(false);
  const [openCats, setOpenCats] = useState<Set<string>>(new Set());
  const [closedSectors, setClosedSectors] = useState<Set<string>>(new Set());
  const [openNotes, setOpenNotes] = useState<Set<string>>(new Set());
  const [comms, setComms] = useState<Comm[]>([]);
  const [showHerferd, setShowHerferd] = useState(true);
  const [showBaeklingur, setShowBaeklingur] = useState(true);
  const [herferdSia, setHerferdSia] = useState<HerferdSia>("svor");
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const load = async () => {
    const all: Row[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase
        .from("companies")
        .select("id,name,owner,phone,website_url,ja_url,industry,category,address,pitch,notes,svif_valid,last_call_outcome,email,contacts")
        .eq("lead_source", LEAD_SOURCE)
        .order("category", { ascending: true })
        .order("name", { ascending: true })
        .range(from, from + 999);
      if (error) {
        console.error(error);
        toast.error("Villa við að hlaða listanum");
        break;
      }
      all.push(...((data || []) as unknown as Row[]));
      if (!data || data.length < 1000) break;
    }
    setRows(all);
    setLoading(false);

    // Póstherferðin: sendir póstar, svör og póstar sem skiluðu sér ekki.
    const sent: Comm[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase
        .from("communications")
        .select("id,company_id,subject,body,occurred_at,source_ref")
        .like("source_ref", "foreldrar:%")
        .order("occurred_at", { ascending: true })
        .range(from, from + 999);
      if (error) {
        console.error(error);
        break;
      }
      sent.push(...((data || []) as Comm[]));
      if (!data || data.length < 1000) break;
    }
    setComms(sent);
  };
  useEffect(() => { load(); }, []);

  // Flokkaupplýsingarnar eru stór textaskrá; þær hlaðast í sérstökum bút svo aðrar síður þyngist ekki.
  useEffect(() => {
    let alive = true;
    import("@/data/svifForeldrarFlokkar").then((m) => { if (alive) setFlokkar(m.FLOKKAR); });
    return () => { alive = false; };
  }, []);

  const infoById = useMemo(() => {
    const m = new Map<string, Info>();
    rows.forEach((r) => m.set(r.id, parsePitch(r.pitch, "n:" + fold(r.name))));
    return m;
  }, [rows]);
  const infoOf = (r: Row) => infoById.get(r.id) as Info;

  /** Allar raðir sama fyrirtækis (eitt pláss í hverjum flokki) eftir lyklinum. */
  const idsByKey = useMemo(() => {
    const m = new Map<string, string[]>();
    rows.forEach((r) => {
      const k = (infoById.get(r.id) as Info).key;
      const list = m.get(k);
      if (list) list.push(r.id); else m.set(k, [r.id]);
    });
    return m;
  }, [rows, infoById]);
  const rowById = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const siblingIds = (r: Row) => idsByKey.get(infoOf(r).key) || [r.id];
  const flokkurOf = (category: string | null) => flokkar[splitLabel(category).id] as ForeldrarFlokkur | undefined;

  const hasFilter = !!search.trim() || !!sector || !!stig || onlyPhone || onlyNorth || onlyOffer || onlyVerified || onlyChosen;

  const filtered = useMemo(() => {
    const q = fold(search).trim().split(/\s+/).filter(Boolean);
    return rows.filter((r) => {
      const i = infoById.get(r.id) as Info;
      const f = flokkar[splitLabel(r.category).id];
      if (sector && r.industry !== sector) return false;
      if (stig && f?.stig !== stig) return false;
      if (onlyPhone && !r.phone) return false;
      if (onlyNorth && !NORTH.test(r.address || "")) return false;
      if (onlyOffer && !i.offer) return false;
      if (onlyVerified && !i.verified) return false;
      if (onlyChosen && !r.svif_valid) return false;
      if (q.length) {
        const hay = fold([r.name, r.owner, r.phone, r.category, r.industry, f?.vandamal, i.desc, i.offer, i.note, r.address, r.notes].join(" "));
        return q.every((t) => hay.includes(t));
      }
      return true;
    });
  }, [rows, infoById, flokkar, search, sector, stig, onlyPhone, onlyNorth, onlyOffer, onlyVerified, onlyChosen]);

  const sectors = useMemo(
    () => [...new Set(rows.map((r) => r.industry || "Óflokkað"))].sort(natural),
    [rows]
  );

  const groups = useMemo(() => {
    const map = new Map<string, Map<string, Row[]>>();
    for (const r of filtered) {
      const s = r.industry || "Óflokkað";
      const c = r.category || "Óflokkað";
      if (!map.has(s)) map.set(s, new Map());
      const cm = map.get(s)!;
      if (!cm.has(c)) cm.set(c, []);
      cm.get(c)!.push(r);
    }
    return [...map.entries()]
      .sort((a, b) => natural(a[0], b[0]))
      .map(([s, cm]) => ({
        sector: s,
        cats: [...cm.entries()]
          .sort((a, b) => natural(a[0], b[0]))
          .map(([c, rs]) => ({
            category: c,
            rows: [...rs].sort((a, b) => Number(infoById.get(b.id)?.verified) - Number(infoById.get(a.id)?.verified) || a.name.localeCompare(b.name, "is")),
          })),
      }));
  }, [filtered, infoById]);

  const catCount = groups.reduce((n, g) => n + g.cats.length, 0);
  const autoOpen = hasFilter && catCount <= 40;

  const companies = idsByKey.size;
  const chosenCount = rows.filter((r) => r.svif_valid).length;
  const calledCount = useMemo(
    () => new Set(rows.filter((r) => r.last_call_outcome).map((r) => infoById.get(r.id)?.key)).size,
    [rows, infoById]
  );

  /** Póstherferðin eftir fyrirtæki: hvað fór út, hvað kom til baka. */
  /** Bæklingurinn: hökuð fyrirtæki eftir geira og flokki. Mest þrjú fyrirtæki komast að í hverjum flokki. */
  const baeklingur = useMemo(() => {
    const geirar = new Map<string, Map<string, Row[]>>();
    for (const r of rows) {
      if (!r.svif_valid) continue;
      const g = r.industry || "Annað";
      const k = r.category || "Óflokkað";
      if (!geirar.has(g)) geirar.set(g, new Map());
      const m = geirar.get(g) as Map<string, Row[]>;
      m.set(k, [...(m.get(k) || []), r]);
    }
    return [...geirar.entries()]
      .sort((a, b) => natural(a[0], b[0]))
      .map(([geiri, m]) => ({
        geiri,
        flokkar: [...m.entries()]
          .sort((a, b) => natural(a[0], b[0]))
          .map(([flokkur, radir]) => ({ flokkur, radir: radir.sort((a, b) => a.name.localeCompare(b.name, "is")) })),
      }));
  }, [rows]);
  const baeklingurTolur = useMemo(() => {
    const valin = rows.filter((r) => r.svif_valid);
    return {
      fyrirtaeki: new Set(valin.map((r) => (infoById.get(r.id) as Info).key)).size,
      flokkar: new Set(valin.map((r) => r.category)).size,
      ja: valin.filter((r) => r.last_call_outcome === "interested").length,
      spyr: valin.filter((r) => r.last_call_outcome === "call_again").length,
    };
  }, [rows, infoById]);

  const herferd = useMemo(() => {
    const m = new Map<string, Herferd>();
    for (const c of comms) {
      const row = rowById.get(c.company_id);
      const info = row && infoById.get(row.id);
      if (!row || !info) continue;
      let h = m.get(info.key);
      if (!h) {
        const ids = idsByKey.get(info.key) || [row.id];
        // Röðin með nafni þess sem svaraði, ef svarið var bara skráð á eina röð fyrirtækisins.
        const best = ids.map((id) => rowById.get(id)).find((r) => r && (r.contacts || []).length) || row;
        const flokkar = [...new Set(ids.map((id) => splitLabel(rowById.get(id)?.category || null).title))];
        h = { key: info.key, row: best as Row, flokkar, sent: {}, svor: [], skil: null };
        m.set(info.key, h);
      }
      const kind = (c.source_ref || "").split(":")[1];
      if (kind === "1" || kind === "2" || kind === "3") h.sent[Number(kind) as 1 | 2 | 3] = c.occurred_at;
      else if (kind === "svar") h.svor.push(c);
      else if (kind === "skil") h.skil = c;
    }
    // Staðan fylgir fyrirtækinu í öllum flokkum, líka þegar hún er sett annars staðar á síðunni.
    return [...m.values()].sort((a, b) => a.row.name.localeCompare(b.row.name, "is"));
  }, [comms, rowById, infoById, idsByKey]);

  const herferdTolur = useMemo(() => {
    const n = { p1: 0, p2: 0, p3: 0, svor: 0, ja: 0, spyr: 0, nei: 0, bidur: 0, skil: 0 };
    for (const h of herferd) {
      if (h.sent[1]) n.p1++;
      if (h.sent[2]) n.p2++;
      if (h.sent[3]) n.p3++;
      const s = herferdStada(h);
      if (h.svor.length) n.svor++;
      if (s === "ja") n.ja++;
      else if (s === "spyr") n.spyr++;
      else if (s === "nei") n.nei++;
      else if (s === "bidur") n.bidur++;
      else if (s === "skil") n.skil++;
    }
    return n;
  }, [herferd]);

  const herferdListi = useMemo(
    () =>
      herferd
        .filter((h) => {
          const s = herferdStada(h);
          if (herferdSia === "svor") return h.svor.length > 0 || s === "ja" || s === "spyr" || s === "nei";
          return s === herferdSia;
        })
        // já efst, svo spurningar og óflokkuð svör, nei neðst; nýjasta svarið fyrst innan hvers hóps
        .sort((a, b) => {
          const rod = STADA_ROD.indexOf(herferdStada(a)) - STADA_ROD.indexOf(herferdStada(b));
          if (rod) return rod;
          const sa = a.svor[a.svor.length - 1]?.occurred_at || "";
          const sb = b.svor[b.svor.length - 1]?.occurred_at || "";
          return sb.localeCompare(sa) || a.row.name.localeCompare(b.row.name, "is");
        }),
    [herferd, herferdSia]
  );

  const patchMany = (ids: string[], changes: Partial<Row>) => {
    const set = new Set(ids);
    setRows((prev) => prev.map((r) => (set.has(r.id) ? { ...r, ...changes } : r)));
  };

  const toggleValid = async (r: Row) => {
    const next = !r.svif_valid;
    patchMany([r.id], { svif_valid: next });
    const { error } = await supabase.from("companies").update({ svif_valid: next }).eq("id", r.id);
    if (error) {
      patchMany([r.id], { svif_valid: r.svif_valid });
      toast.error("Villa við vistun");
    }
  };

  const setOutcome = async (r: Row, outcome: string) => {
    const next = r.last_call_outcome === outcome ? null : outcome;
    const ids = siblingIds(r);
    patchMany(ids, { last_call_outcome: next });
    const { error } = await supabase.from("companies").update({ last_call_outcome: next }).in("id", ids);
    if (error) {
      patchMany(ids, { last_call_outcome: r.last_call_outcome });
      return toast.error("Villa við vistun");
    }
    if (next) {
      const { error: cErr } = await supabase.from("communications").insert({
        company_id: r.id,
        channel: "símtal",
        direction: "outbound",
        subject: `Símtal – ${outcomeLabel(next)}`,
        body: `Útkoma: ${outcomeLabel(next)}`,
      });
      if (cErr) console.error("communications insert", cErr);
      toast.success(`Skráð: ${outcomeLabel(next)}${ids.length > 1 ? ` (á öll ${ids.length} flokkapláss fyrirtækisins)` : ""}`);
    }
  };

  /** Svarstaða úr póstherferðinni (já, spyr, nei) á öll flokkapláss fyrirtækisins. Ekkert símtal er skráð. */
  const setSvarStada = async (r: Row, outcome: string) => {
    const next = r.last_call_outcome === outcome ? null : outcome;
    const ids = siblingIds(r);
    patchMany(ids, { last_call_outcome: next });
    const { error } = await supabase.from("companies").update({ last_call_outcome: next }).in("id", ids);
    if (error) {
      patchMany(ids, { last_call_outcome: r.last_call_outcome });
      toast.error("Villa við vistun");
    }
  };

  const saveNotes = (r: Row, value: string) => {
    const key = infoOf(r).key;
    const ids = siblingIds(r);
    patchMany(ids, { notes: value });
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(async () => {
      const { error } = await supabase.from("companies").update({ notes: value }).in("id", ids);
      if (error) toast.error("Villa við vistun glósu");
    }, 700);
  };

  const toggleIn = (set: Set<string>, id: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    next.has(id) ? next.delete(id) : next.add(id);
    setter(next);
  };

  const clearFilters = () => {
    setSearch(""); setSector(""); setStig(""); setOnlyPhone(false); setOnlyNorth(false); setOnlyOffer(false); setOnlyVerified(false); setOnlyChosen(false);
  };

  const toggles: { label: string; value: boolean; set: (v: boolean) => void }[] = [
    { label: "Með númeri", value: onlyPhone, set: setOnlyPhone },
    { label: "Akureyri / Norðurland", value: onlyNorth, set: setOnlyNorth },
    { label: "Með afslætti", value: onlyOffer, set: setOnlyOffer },
    { label: "Staðfest á vef", value: onlyVerified, set: setOnlyVerified },
    { label: "Valin", value: onlyChosen, set: setOnlyChosen },
  ];

  /** Svarkort: allt sem þarf til að fylgja svari eftir, eins og á „Svif fyrirtæki“. */
  const renderBaeklingsRod = (r: Row) => {
    const i = infoOf(r);
    const o = r.last_call_outcome;
    const pill = o === "interested" ? STADA_PILL.ja : o === "call_again" ? STADA_PILL.spyr : o === "rejected" ? STADA_PILL.nei : null;
    const folk = (r.contacts || []).filter((p) => p.name || p.email || p.phone);
    const notesOpen = openNotes.has("b:" + r.id);
    return (
      <li key={r.id} className="px-3 py-2 space-y-1">
        <div className="flex items-start gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 flex-1 pt-1">
            {r.website_url ? (
              <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="font-bold text-sm hover:underline inline-flex items-center gap-1">
                {r.name}
                <ExternalLink className="w-3 h-3 text-muted-foreground" />
              </a>
            ) : (
              <span className="font-bold text-sm">{r.name}</span>
            )}
            {pill && <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full", pill.cls)}>{pill.label}</span>}
            {r.owner && <span className="text-xs font-medium text-primary inline-flex items-center gap-1"><User className="w-3 h-3" />{r.owner}</span>}
          </div>
          <span className="inline-flex items-center shrink-0">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleIn(openNotes, "b:" + r.id, setOpenNotes)} aria-label="Glósa">
              <StickyNote className={cn("w-3.5 h-3.5", r.notes && "text-primary")} />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleValid(r)} aria-label="Taka úr bæklingnum" title="Taka úr bæklingnum">
              <X className="w-3.5 h-3.5" />
            </Button>
          </span>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {r.phone && <a href={telHref(r.phone)} className="inline-flex items-center gap-1 font-medium hover:underline"><Phone className="w-3 h-3 text-destructive" />{r.phone}</a>}
          {r.email && <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1 font-medium hover:underline min-w-0 truncate"><Mail className="w-3 h-3 text-primary" />{r.email}</a>}
          {folk.filter((p) => p.email !== r.email || p.phone).slice(0, 3).map((p) => (
            <span key={p.id} className="inline-flex items-center gap-1 text-muted-foreground">
              <User className="w-3 h-3" />{p.name || "Tengiliður"}
              {p.phone && <a href={telHref(p.phone)} className="hover:underline text-foreground">{p.phone}</a>}
              {p.email && p.email !== r.email && <a href={`mailto:${p.email}`} className="hover:underline text-primary">{p.email}</a>}
            </span>
          ))}
        </div>
        {i.offer && <p className="text-xs text-muted-foreground inline-flex items-center gap-1"><Gift className="w-3 h-3" />{i.offer}</p>}
        {notesOpen ? (
          <Textarea value={r.notes || ""} onChange={(e) => saveNotes(r, e.target.value)} rows={3} placeholder="Glósa…" className="text-sm" />
        ) : (
          r.notes && (
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs p-2 whitespace-pre-wrap">{r.notes}</div>
          )
        )}
      </li>
    );
  };

  const renderHerferdKort = (h0: Herferd) => {
    // rowById geymir nýjustu stöðu og glósu; h0.row er röðin eins og hún var þegar póstarnir voru lesnir
    const r = rowById.get(h0.row.id) || h0.row;
    const h = { ...h0, row: r };
    const i = infoOf(r);
    const stada = herferdStada(h);
    const folk = (r.contacts || []).filter((p) => p.name || p.email || p.phone);
    const svaraTil = folk.find((p) => p.email)?.email || r.email;
    const notesOpen = openNotes.has("h:" + h.key);
    const sent = ([1, 2, 3] as const).filter((n) => h.sent[n]);
    return (
      <div
        key={h.key}
        className={cn(
          "rounded-xl border-2 bg-card shadow-sm p-3 space-y-2",
          stada === "ja" ? "border-emerald-400 dark:border-emerald-700"
            : stada === "nei" ? "border-red-200 opacity-70 dark:border-red-900"
              : stada === "spyr" ? "border-amber-300 dark:border-amber-700"
                : "border-indigo-200 dark:border-indigo-900"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {r.website_url ? (
                <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="font-bold text-sm hover:underline inline-flex items-center gap-1">
                  {r.name}
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </a>
              ) : (
                <h3 className="font-bold text-sm">{r.name}</h3>
              )}
              <span className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full", STADA_PILL[stada].cls)}>{STADA_PILL[stada].label}</span>
            </div>
            {r.owner && (
              <p className="text-xs font-medium text-primary inline-flex items-center gap-1"><User className="w-3 h-3" />{r.owner}</p>
            )}
            {i.desc && <p className="text-xs text-muted-foreground">{i.desc}</p>}
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => toggleIn(openNotes, "h:" + h.key, setOpenNotes)} aria-label="Glósa">
            <StickyNote className={cn("w-3.5 h-3.5", r.notes && "text-primary")} />
          </Button>
        </div>

        <div className="flex flex-wrap gap-1 text-[11px]">
          {h.flokkar.slice(0, 4).map((f) => (
            <span key={f} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{f}</span>
          ))}
          {h.flokkar.length > 4 && (
            <span className="px-2 py-0.5 rounded-full bg-muted" title={h.flokkar.slice(4).join("\n")}>+{h.flokkar.length - 4} flokkar</span>
          )}
          {i.type && <span className="px-2 py-0.5 rounded-full bg-muted">{i.type}</span>}
          {r.address && <span className="px-2 py-0.5 rounded-full bg-muted inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{r.address}</span>}
        </div>

        {h.svor.map((s) => (
          <div key={s.id} className="border-l-2 border-indigo-400 pl-2 text-sm">
            <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 flex items-center gap-1 mb-0.5">
              <MessageSquareQuote className="w-3 h-3" />Svarið · {dagur(s.occurred_at)}
            </span>
            <p className="whitespace-pre-wrap">{s.body}</p>
          </div>
        ))}
        {h.skil && <p className="text-xs text-muted-foreground">Pósturinn skilaði sér ekki ({dagur(h.skil.occurred_at)}). Netfangið er líklega rangt.</p>}

        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {r.phone && <a href={telHref(r.phone)} className="inline-flex items-center gap-1 font-medium hover:underline"><Phone className="w-3 h-3 text-destructive" />{r.phone}</a>}
          {i.phone2 && <a href={telHref(i.phone2)} className="inline-flex items-center gap-1 hover:underline"><Phone className="w-3 h-3 text-destructive" />{i.phone2}</a>}
          {r.email && <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1 font-medium hover:underline min-w-0 truncate"><Mail className="w-3 h-3 text-primary" />{r.email}</a>}
        </div>
        {folk.length > 0 && (
          <ul className="text-xs space-y-0.5">
            {folk.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-2">
                <span className="inline-flex items-center gap-1 font-semibold"><User className="w-3 h-3" />{p.name || "Tengiliður"}</span>
                {p.phone && <a href={telHref(p.phone)} className="hover:underline">{p.phone}</a>}
                {p.email && <a href={`mailto:${p.email}`} className="hover:underline text-primary">{p.email}</a>}
              </li>
            ))}
          </ul>
        )}

        {sent.length > 0 && (
          <p className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
            <Send className="w-3 h-3" />
            {sent.map((n) => `Póstur ${n}: ${dagur(h.sent[n] as string)}`).join(" · ")}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1 pt-1">
          {SVAR_UTKOMUR.map((o) => (
            <button
              key={o.value}
              onClick={() => setSvarStada(r, o.value)}
              className={cn("text-[11px] font-bold px-2 py-0.5 rounded-full border-2", o.cls, r.last_call_outcome === o.value ? "bg-muted" : "bg-transparent")}
            >
              {o.label}
            </button>
          ))}
          {svaraTil && (
            <a href={`mailto:${svaraTil}`} className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full border-2 inline-flex items-center gap-1 hover:bg-muted">
              <Reply className="w-3 h-3" />Svara
            </a>
          )}
        </div>

        {notesOpen ? (
          <Textarea value={r.notes || ""} onChange={(e) => saveNotes(r, e.target.value)} rows={3} placeholder="Glósa…" className="text-sm" />
        ) : (
          r.notes && (
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs p-2 whitespace-pre-wrap">{r.notes}</div>
          )
        )}
      </div>
    );
  };

  const herferdSiur: { value: HerferdSia; label: string; n: number }[] = [
    { value: "svor", label: "Svör", n: herferd.filter((h) => h.svor.length > 0 || ["ja", "spyr", "nei"].includes(herferdStada(h))).length },
    { value: "ja", label: "Já", n: herferdTolur.ja },
    { value: "spyr", label: "Spyr", n: herferdTolur.spyr },
    { value: "nei", label: "Nei", n: herferdTolur.nei },
    { value: "bidur", label: "Bíða svars", n: herferdTolur.bidur },
    { value: "skil", label: "Skilaði sér ekki", n: herferdTolur.skil },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sm:sticky sm:top-0 z-20 border-b bg-card/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} aria-label="Til baka">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                <Baby className="w-6 h-6 text-primary" />
                SVIF FORELDRAR
              </h1>
              <p className="text-sm text-muted-foreground">Fyrirtæki fyrir nýbakaða foreldra, flokkuð eftir vandamáli foreldra</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary">{chosenCount} valin af {rows.length} plássum</span>
            <span className="px-3 py-1 rounded-full bg-muted">{companies} fyrirtæki</span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">{calledCount} hringd</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Leita eftir fyrirtæki, eiganda, númeri, flokki, vandamáli, lýsingu…"
                className="pl-9"
              />
            </div>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="h-10 rounded-md border bg-background px-3 text-sm sm:max-w-xs"
              aria-label="Geiri"
            >
              <option value="">Allir geirar</option>
              {sectors.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={stig}
              onChange={(e) => setStig(e.target.value)}
              className="h-10 rounded-md border bg-background px-3 text-sm sm:max-w-[11rem]"
              aria-label="Stig"
            >
              <option value="">Öll stig</option>
              {STIG_ROD.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            {toggles.map((t) => (
              <label key={t.label} className="inline-flex items-center gap-2 cursor-pointer select-none">
                <Checkbox checked={t.value} onCheckedChange={(v) => t.set(v === true)} />
                {t.label}
              </label>
            ))}
            {hasFilter && (
              <button onClick={clearFilters} className="text-primary font-semibold hover:underline">Hreinsa síur</button>
            )}
            <span className="ml-auto text-muted-foreground">{filtered.length} pláss · {catCount} flokkar</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {!loading && rows.length > 0 && (
          <section className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-900 bg-card shadow-sm overflow-hidden">
            <button
              onClick={() => setShowBaeklingur(!showBaeklingur)}
              className="w-full flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 bg-emerald-50/60 dark:bg-emerald-950/20 text-left"
            >
              {showBaeklingur ? <ChevronDown className="w-5 h-5 shrink-0" /> : <ChevronRight className="w-5 h-5 shrink-0" />}
              <h2 className="text-xl font-extrabold flex items-center gap-2 flex-1 min-w-0"><BookOpen className="w-5 h-5 text-emerald-600" />Bæklingurinn</h2>
              <span className="text-sm text-muted-foreground">
                {baeklingurTolur.fyrirtaeki === 0
                  ? "Ekkert fyrirtæki skráð enn"
                  : `${baeklingurTolur.fyrirtaeki} fyrirtæki í ${baeklingurTolur.flokkar} flokkum · ${baeklingurTolur.ja} já · ${baeklingurTolur.spyr} spyrja`}
              </span>
            </button>
            {showBaeklingur && (
              <div className="p-4 space-y-4">
                {baeklingur.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Hakaðu við fyrirtæki í flokki hér að neðan til að skrá það í bæklinginn. Mest þrjú fyrirtæki komast að í hverjum flokki.
                  </p>
                ) : (
                  baeklingur.map((g) => (
                    <div key={g.geiri} className="space-y-2">
                      <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">{g.geiri}</h3>
                      <div className="grid gap-3 md:grid-cols-2 items-start">
                        {g.flokkar.map((f) => (
                          <div key={f.flokkur} className="rounded-xl border bg-card overflow-hidden">
                            <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-muted/50">
                              <span className="text-sm font-bold min-w-0 truncate">{f.flokkur}</span>
                              <span
                                className={cn(
                                  "text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0",
                                  f.radir.length > 3 ? "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                                )}
                              >
                                {f.radir.length} af 3 plássum
                              </span>
                            </div>
                            <ul className="divide-y">{f.radir.map(renderBaeklingsRod)}</ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        )}
        {!loading && rows.length > 0 && (
          <section className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-900 bg-card shadow-sm overflow-hidden">
            <button
              onClick={() => setShowHerferd(!showHerferd)}
              className="w-full flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 bg-indigo-50/60 dark:bg-indigo-950/20 text-left"
            >
              {showHerferd ? <ChevronDown className="w-5 h-5 shrink-0" /> : <ChevronRight className="w-5 h-5 shrink-0" />}
              <h2 className="text-xl font-extrabold flex items-center gap-2 flex-1 min-w-0"><Mail className="w-5 h-5 text-indigo-600" />Póstherferð</h2>
              <span className="text-sm text-muted-foreground">
                {herferdTolur.p1 === 0
                  ? "Enginn póstur sendur enn"
                  : `Póstur 1: ${herferdTolur.p1} · Póstur 2: ${herferdTolur.p2} · Póstur 3: ${herferdTolur.p3} · ${herferdTolur.svor} svör`}
              </span>
            </button>
            {showHerferd && (
              <div className="p-4 space-y-3">
                {herferd.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Þegar fyrsti pósturinn fer út birtast fyrirtækin hér: hver svaraði, hvað var sagt, sími, netfang, tengiliðir og flokkar.
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {herferdSiur.map((f) => (
                        <button
                          key={f.value}
                          onClick={() => setHerferdSia(f.value)}
                          className={cn(
                            "text-xs font-bold px-3 py-1 rounded-full border-2 transition-colors",
                            herferdSia === f.value ? "bg-primary text-primary-foreground border-primary" : "bg-transparent hover:bg-muted"
                          )}
                        >
                          {f.label} {f.n}
                        </button>
                      ))}
                    </div>
                    {herferdListi.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{herferdSia === "svor" ? "Engin svör komin enn." : "Ekkert fyrirtæki í þessum hópi."}</p>
                    ) : herferdSia === "bidur" || herferdSia === "skil" ? (
                      <ul className="divide-y text-sm">
                        {herferdListi.map((h) => (
                          <li key={h.key} className="py-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                            <span className="font-semibold">{h.row.name}</span>
                            {h.row.email && <a href={`mailto:${h.row.email}`} className="text-xs text-primary hover:underline">{h.row.email}</a>}
                            {h.row.phone && <a href={telHref(h.row.phone)} className="text-xs hover:underline">{h.row.phone}</a>}
                            <span className="text-xs text-muted-foreground ml-auto">
                              {([1, 2, 3] as const).filter((n) => h.sent[n]).map((n) => `Póstur ${n}: ${dagur(h.sent[n] as string)}`).join(" · ")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="grid gap-3 md:grid-cols-2">{herferdListi.map(renderHerferdKort)}</div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        )}
        {loading ? (
          <p className="text-muted-foreground">Hleð…</p>
        ) : rows.length === 0 ? (
          <p className="text-muted-foreground">Engin fyrirtæki hafa verið flutt inn í Svif foreldra ennþá.</p>
        ) : groups.length === 0 ? (
          <p className="text-muted-foreground">Ekkert passar við leitina. Prófaðu færri orð eða hreinsaðu síurnar.</p>
        ) : (
          groups.map((g) => {
            const sectorClosed = closedSectors.has(g.sector) && !hasFilter;
            const sectorRows = g.cats.reduce((n, c) => n + c.rows.length, 0);
            return (
              <section key={g.sector} className="space-y-3">
                <button
                  onClick={() => toggleIn(closedSectors, g.sector, setClosedSectors)}
                  className="w-full flex items-center gap-2 text-left"
                >
                  {sectorClosed ? <ChevronRight className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  <h2 className="text-xl font-extrabold flex-1">{g.sector}</h2>
                  <span className="text-sm text-muted-foreground">{g.cats.length} flokkar · {sectorRows} pláss</span>
                </button>

                {!sectorClosed && g.cats.map((c) => {
                  const lab = splitLabel(c.category);
                  const f = flokkurOf(c.category);
                  const isOpen = openCats.has(c.category) !== autoOpen;
                  const chosen = c.rows.filter((r) => r.svif_valid).length;
                  return (
                    <div key={c.category} className="rounded-2xl border-2 bg-card shadow-sm overflow-hidden">
                      <button
                        onClick={() => toggleIn(openCats, c.category, setOpenCats)}
                        className="w-full flex items-center gap-2 px-4 py-3 bg-muted/40 hover:bg-muted/60 transition-colors text-left"
                      >
                        {isOpen ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                        {lab.id && <span className="text-xs font-mono text-muted-foreground shrink-0">{lab.id}</span>}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-base">{lab.title}</h3>
                          {f?.vandamal && <p className="text-xs text-muted-foreground">{f.vandamal}</p>}
                        </div>
                        {f && <span className="hidden sm:inline text-xs px-2 py-0.5 rounded-full bg-muted whitespace-nowrap">{f.stig}</span>}
                        <span className="text-sm font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                          {chosen}/{c.rows.length}
                        </span>
                      </button>

                      {isOpen && f && (
                        <div className="px-4 py-3 border-b bg-primary/5 space-y-2 text-sm">
                          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                            <span className="px-2 py-0.5 rounded-full bg-muted" title="Hvenær á barnsævinni flokkurinn skiptir mestu máli">Stig: {f.stig}</span>
                            <span className="px-2 py-0.5 rounded-full bg-muted" title="Sterk = er til vegna barna. Miðlungs = allir nota það en foreldrar þurfa meira eða annað. Veik = almennt heimilishald.">
                              Tengsl við barn: {f.tenging}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-muted" title="Hve stór hluti foreldra þarf þetta">Þörf: {THORF[f.eftirspurn] || f.eftirspurn}</span>
                            {f.fair && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300" title="Fá fyrirtæki fundust í leitinni; gott að kanna fleiri">
                                Fá fyrirtæki fundin
                              </span>
                            )}
                          </div>
                          {f.markadur && (
                            <p className="text-muted-foreground"><b className="text-foreground">Markaðurinn:</b> {f.markadur}</p>
                          )}
                        </div>
                      )}

                      {isOpen && (
                        <ul className="divide-y">
                          {c.rows.map((r) => {
                            const i = infoOf(r);
                            const siblingList = siblingIds(r).filter((id) => id !== r.id);
                            const siblings = siblingList.length;
                            const siblingTitle = siblingList.map((id) => rowById.get(id)?.category).filter(Boolean).join("\n");
                            const notesOpen = openNotes.has(r.id);
                            return (
                              <li key={r.id} className={cn("px-4 py-3 space-y-2 transition-colors", r.svif_valid && "bg-emerald-50/60 dark:bg-emerald-950/20")}>
                                <div className="flex items-start gap-3">
                                  <Checkbox checked={r.svif_valid} onCheckedChange={() => toggleValid(r)} className="mt-1" aria-label="Velja fyrirtæki í þennan flokk" />
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      {r.website_url ? (
                                        <a href={r.website_url} target="_blank" rel="noopener noreferrer" className="font-bold hover:underline inline-flex items-center gap-1">
                                          {r.name}
                                          <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                                        </a>
                                      ) : (
                                        <span className="font-bold">{r.name}</span>
                                      )}
                                      {i.verified ? (
                                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1" title="Staðfest á vef fyrirtækisins">
                                          <BadgeCheck className="w-3 h-3" /> Staðfest
                                        </span>
                                      ) : (
                                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 inline-flex items-center gap-1" title="Fannst annars staðar; kanna áður en hringt er">
                                          <CircleDashed className="w-3 h-3" /> Ókannað
                                        </span>
                                      )}
                                      {i.type && <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{i.type}</span>}
                                      {r.address && (
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted inline-flex items-center gap-1">
                                          <MapPin className="w-3 h-3" /> {r.address}
                                        </span>
                                      )}
                                      {r.last_call_outcome && (
                                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-muted inline-flex items-center gap-1">
                                          <Check className="w-3 h-3" /> {outcomeLabel(r.last_call_outcome)}
                                        </span>
                                      )}
                                      {siblings > 0 && (
                                        <span className="text-xs text-muted-foreground" title={siblingTitle}>
                                          Líka í {siblings} {siblings === 1 ? "öðrum flokki" : "öðrum flokkum"}
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                                      {r.owner ? (
                                        <span className="inline-flex items-center gap-1 text-muted-foreground" title={i.ownerSrc ? `Heimild: ${i.ownerSrc}` : undefined}>
                                          <User className="w-3.5 h-3.5" /> {r.owner}
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-muted-foreground/70 italic"><User className="w-3.5 h-3.5" /> eigandi ekki fundinn</span>
                                      )}
                                      {r.phone ? (
                                        <a href={telHref(r.phone)} className="inline-flex items-center gap-1 text-primary font-semibold hover:underline" title={i.phoneSrc ? `Heimild: ${i.phoneSrc}` : undefined}>
                                          <Phone className="w-3.5 h-3.5" /> {r.phone}
                                        </a>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-muted-foreground/70 italic"><Phone className="w-3.5 h-3.5" /> númer ekki fundið</span>
                                      )}
                                      {i.phone2 && (
                                        <a href={telHref(i.phone2)} className="inline-flex items-center gap-1 text-primary hover:underline">
                                          <Phone className="w-3.5 h-3.5" /> {i.phone2}
                                        </a>
                                      )}
                                      {r.ja_url && (
                                        <a href={r.ja_url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:underline self-center">skráning</a>
                                      )}
                                    </div>

                                    {i.phoneNote && (
                                      <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                                        <Phone className="w-3.5 h-3.5 mt-0.5 shrink-0" /> <span><b className="font-semibold">Um númer:</b> {i.phoneNote}</span>
                                      </p>
                                    )}
                                    {i.desc && <p className="text-sm">{i.desc}</p>}
                                    {i.offer && (
                                      <p className="text-sm rounded-lg bg-primary/10 text-primary px-2.5 py-1.5 inline-flex items-start gap-1.5">
                                        <Gift className="w-4 h-4 mt-0.5 shrink-0" /> <span><b>Afsláttur:</b> {i.offer}</span>
                                      </p>
                                    )}
                                    {i.note && (
                                      <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                                        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" /> <span>{i.note}</span>
                                      </p>
                                    )}
                                  </div>
                                  <Button variant="ghost" size="icon" onClick={() => toggleIn(openNotes, r.id, setOpenNotes)} aria-label="Glósa">
                                    <StickyNote className={cn("w-4 h-4", r.notes && "text-primary")} />
                                  </Button>
                                </div>

                                <div className="flex flex-wrap gap-1.5 pl-8">
                                  {OUTCOMES.map((o) => (
                                    <button
                                      key={o.value}
                                      onClick={() => setOutcome(r, o.value)}
                                      className={cn(
                                        "text-xs font-bold px-2.5 py-1 rounded-full border-2 transition-all hover:scale-[1.03]",
                                        o.cls,
                                        r.last_call_outcome === o.value ? "bg-muted" : "bg-transparent"
                                      )}
                                    >
                                      {o.label}
                                    </button>
                                  ))}
                                </div>

                                {notesOpen && (
                                  <div className="pl-8">
                                    <Textarea value={r.notes || ""} onChange={(e) => saveNotes(r, e.target.value)} rows={4} placeholder="Glósa…" className="text-sm" />
                                    <p className="text-xs text-muted-foreground mt-1">Vistast sjálfkrafa{siblings > 0 ? " og gilda fyrir fyrirtækið í öllum flokkum þess" : ""}</p>
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </section>
            );
          })
        )}
      </main>
    </div>
  );
}
