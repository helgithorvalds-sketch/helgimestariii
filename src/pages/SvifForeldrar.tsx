import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Baby, Search, Phone, Mail, Globe, ExternalLink, PhoneCall, Tag, Check, Download,
  ChevronDown, ChevronUp, ListChecks, LayoutList, MessageSquareQuote,
} from "lucide-react";
import { Company } from "@/types";
import { fetchCompaniesBySource, addCompany, addCompanies, updateCompany } from "@/services/companyService";
import { addCallLog } from "@/services/callLogService";
import { addTask } from "@/services/taskService";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { VERD, Flokkur, FlokkurTier, normName, tierFor, verdFor } from "@/data/svifFyrirtaekiSvor";
import {
  FORELDRA_SVOR, FORELDRA_FLOKKAR, FORELDRA_GEIRA_ROD, FORELDRA_SVAR_SOURCE, FORELDRA_SVAR_STAGE,
  ForeldriSvar, flokkId, foreldriSvarFor, foreldriSvarToCompany, matchesForeldriSvar,
} from "@/data/svifForeldrarSvor";
import type { ForeldrarFlokkur } from "@/data/svifForeldrarFlokkar";
import type { FlokksTillogur } from "@/data/svifForeldrarTillogur";
import SvifForeldrarPlass from "./SvifForeldrarPlass";

/**
 * Svif foreldrar: svörin við foreldrabæklingnum, sett upp eins og „Flokkar og verð“ á /svif-listi.
 * Hver flokkur sýnir hverjir sækja um hann, hvað þeir sögðu, verðið og hvernig má skipta honum.
 *
 * Svörin sjálf eru í src/data/svifForeldrarSvor.ts. Fyrirtæki sem eru komin í gagnagrunninn
 * (lead_source = foreldrabok_svar) eru sótt þaðan; hin eru sýnd úr svaralistanum og vistuð sem ein röð
 * um leið og þú merkir eitthvað á þeim (hringt, off, svar, glósa eða símtal), eða öll í einu með „Flytja inn“.
 * Allur plássalistinn (1927 pláss) er í flipanum „Öll pláss“.
 */

const SEED = "seed:";
const isSeed = (c: Company) => c.id.startsWith(SEED);

const OUTCOMES: { value: string; label: string; cls: string }[] = [
  { value: "interested", label: "Já", cls: "border-emerald-400 text-emerald-700 dark:text-emerald-300" },
  { value: "call_again", label: "Spyr", cls: "border-amber-400 text-amber-700 dark:text-amber-300" },
  { value: "no_answer", label: "Bíður", cls: "border-slate-400 text-slate-700 dark:text-slate-300" },
  { value: "rejected", label: "Nei", cls: "border-red-400 text-red-700 dark:text-red-300" },
];

type Stada = "ja" | "spyr" | "bidur" | "nei";

function stadaOf(c: Company): Stada {
  if (c.rejected || c.lastCallOutcome === "rejected") return "nei";
  if (c.lastCallOutcome === "interested") return "ja";
  if (c.lastCallOutcome === "call_again") return "spyr";
  return "bidur";
}

const STADA_PILL: Record<Stada, { label: string; cls: string }> = {
  ja: { label: "Já", cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300" },
  spyr: { label: "Spyr", cls: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300" },
  bidur: { label: "Bíður", cls: "bg-muted text-muted-foreground" },
  nei: { label: "Nei", cls: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300" },
};

/** Grænt: eitt fyrirtæki. Gult: tvö keppa. Rautt: þrjú eða fleiri. Grátt: enginn enn. */
const TIER_PILL: Record<FlokkurTier, string> = {
  laus: "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  einn: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  tveir: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  margir: "bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300",
};
const TIER_ROW: Record<FlokkurTier, string> = {
  laus: "border-l-slate-300",
  einn: "border-l-emerald-500",
  tveir: "border-l-amber-400",
  margir: "border-l-red-500",
};

const kr = (n: number) => n.toLocaleString("is-IS");
const tel = (p: string) => p.replace(/\s/g, "");
const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** Svar sem er ekki komið í gagnagrunninn, sýnt eins og fyrirtæki. */
const seedCompany = (s: ForeldriSvar): Company => ({
  ...foreldriSvarToCompany(s),
  id: SEED + normName(s.name),
  createdAt: new Date(0).toISOString(),
});

export default function SvifForeldrar() {
  const navigate = useNavigate();
  const [flipi, setFlipi] = useState<"svor" | "plass">("svor");
  const [plassOpnad, setPlassOpnad] = useState(false);
  const [dbRows, setDbRows] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [flokkaInfo, setFlokkaInfo] = useState<Record<string, ForeldrarFlokkur>>({});
  const [tillogur, setTillogur] = useState<Record<string, FlokksTillogur>>({});
  const [synaTillogur, setSynaTillogur] = useState(true);
  const [search, setSearch] = useState("");
  const [showFlokkar, setShowFlokkar] = useState(true);
  const [adeinsMedSvorum, setAdeinsMedSvorum] = useState(false);
  const [importing, setImporting] = useState(false);
  const [info, setInfo] = useState<{ id: string; flokkur: string } | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  /** Raðir sem verið er að búa til, svo tvísmellur eða glósa búi ekki til tvær. */
  const creating = useRef<Record<string, Promise<Company | null>>>({});

  // Símtalsgluggi
  const [callTarget, setCallTarget] = useState<Company | null>(null);
  const [callName, setCallName] = useState("");
  const [callPhone, setCallPhone] = useState("");
  const [callEmail, setCallEmail] = useState("");
  const [callNote, setCallNote] = useState("");
  const [callNextDate, setCallNextDate] = useState("");
  const [callNextTime, setCallNextTime] = useState("");
  const [callTaskDesc, setCallTaskDesc] = useState("");
  const [callTaskDate, setCallTaskDate] = useState("");
  const [callTaskTime, setCallTaskTime] = useState("");
  const [savingCall, setSavingCall] = useState(false);

  useEffect(() => {
    fetchCompaniesBySource(FORELDRA_SVAR_SOURCE).then((list) => {
      setDbRows(list);
      setLoading(false);
    });
  }, []);

  // Vandamál foreldra í hverjum flokki (stór skrá, hlaðin sér).
  useEffect(() => {
    let alive = true;
    import("@/data/svifForeldrarFlokkar").then((m) => { if (alive) setFlokkaInfo(m.FLOKKAR); });
    import("@/data/svifForeldrarTillogur").then((m) => { if (alive) setTillogur(m.TILLOGUR); });
    return () => { alive = false; };
  }, []);

  /** Svörin sem vantar enn í gagnagrunninn. */
  const missingSvor = useMemo(
    () => FORELDRA_SVOR.filter((s) => !dbRows.some((c) => matchesForeldriSvar(c, s))),
    [dbRows]
  );

  /** Öll fyrirtækin á síðunni: raðir úr gagnagrunninum og svör sem eru ekki komin þangað enn. */
  const companies = useMemo(() => [...dbRows, ...missingSvor.map(seedCompany)], [dbRows, missingSvor]);

  const counts = useMemo(() => {
    const n = { ja: 0, spyr: 0, bidur: 0, nei: 0, hringt: 0 };
    for (const c of companies) {
      n[stadaOf(c)]++;
      if (c.isDone) n.hringt++;
    }
    return n;
  }, [companies]);

  const [synaNei, setSynaNei] = useState(false);
  /** Öll svör, flokkuð eftir stöðu og síuð með leitinni. */
  const ollSvor = useMemo(() => {
    const q = search.trim().toLowerCase();
    const g: Record<Stada, Company[]> = { ja: [], spyr: [], bidur: [], nei: [] };
    for (const c of companies) {
      if (q && ![c.name, c.owner, c.phone, c.email, c.category].some((v) => (v || "").toLowerCase().includes(q))) continue;
      g[stadaOf(c)].push(c);
    }
    for (const k of Object.keys(g) as Stada[]) g[k].sort((a, b) => a.name.localeCompare(b.name, "is"));
    return g;
  }, [companies, search]);

  /** Fyrirtæki í hverjum flokki, eftir flokksnúmeri („G7-09“). */
  const byFlokkur = useMemo(() => {
    const map = new Map<string, Company[]>();
    for (const c of companies) {
      const id = flokkId(c.category);
      if (!id) continue;
      map.set(id, [...(map.get(id) || []), c]);
    }
    return map;
  }, [companies]);

  /** Hve mörg sækja um flokkinn, án þeirra sem sögðu nei. Þetta ræður lit og verði. */
  const countIn = (category?: string) =>
    (byFlokkur.get(flokkId(category)) || []).filter((c) => stadaOf(c) !== "nei").length;

  const matchesSearch = (c: Company, q: string) => {
    const sv = foreldriSvarFor(c);
    return [c.name, c.owner, c.phone, c.email, c.category, c.notes, c.pitch, sv?.thjonusta, sv?.person]
      .some((x) => (x || "").toLowerCase().includes(q));
  };

  /** Flokkakortið: hvert pláss með þeim sem sækja um það, þeim sem bjóða það líka, fjölda og verði. */
  const flokkayfirlit = useMemo(() => {
    const known = new Set(FORELDRA_FLOKKAR.map((f) => flokkId(f.undirgeiri)));
    const extra = [...byFlokkur.keys()]
      .filter((k) => !known.has(k))
      .map((k): Flokkur => {
        const c = byFlokkur.get(k)![0];
        return { geiri: c.industry || "Annað", undirgeiri: c.category!, lysing: "" };
      });
    const all: Flokkur[] = [...FORELDRA_FLOKKAR, ...extra];
    const geirar = [...FORELDRA_GEIRA_ROD, ...all.map((f) => f.geiri).filter((g) => !FORELDRA_GEIRA_ROD.includes(g))];
    const q = search.trim().toLowerCase();
    const rows = all.map((f) => {
      const id = flokkId(f.undirgeiri);
      const list = [...(byFlokkur.get(id) || [])].sort(
        (a, b) => Number(stadaOf(a) === "nei") - Number(stadaOf(b) === "nei")
      );
      const einnig = companies.filter((c) => {
        if (list.includes(c) || stadaOf(c) === "nei") return false;
        return !!foreldriSvarFor(c)?.einnig?.some((e) => flokkId(e) === id);
      });
      const count = list.filter((c) => stadaOf(c) !== "nei").length;
      return {
        ...f,
        lysing: f.lysing || flokkaInfo[id]?.vandamal || "",
        companies: list,
        einnig,
        tillogur: count === 0 ? tillogur[id] : undefined,
        count,
        tier: tierFor(count),
        verd: verdFor(count),
      };
    });
    const summary = { laus: 0, einn: 0, tveir: 0, margir: 0 };
    for (const r of rows) summary[r.tier]++;
    const medSvorum = rows.filter((r) => r.companies.length > 0).length;
    const visible = rows.filter((r) => {
      if (adeinsMedSvorum && r.companies.length === 0) return false;
      if (!q) return true;
      return r.undirgeiri.toLowerCase().includes(q) || r.lysing.toLowerCase().includes(q) ||
        [...r.companies, ...r.einnig].some((c) => matchesSearch(c, q)) ||
        !!r.tillogur?.fyrirtaeki.some((t) =>
          [t.nafn, t.tengilidur, t.simi, t.netfang, t.rok].some((x) => x.toLowerCase().includes(q)));
    });
    const groups = geirar
      .map((geiri) => ({ geiri, rows: visible.filter((r) => r.geiri === geiri) }))
      .filter((g) => g.rows.length > 0);
    return { groups, summary, total: rows.length, medSvorum, synilegir: visible.length };
  }, [byFlokkur, companies, flokkaInfo, tillogur, search, adeinsMedSvorum]);

  const infoCompany = info ? companies.find((c) => c.id === info.id) || null : null;

  /** Býr til röð í gagnagrunninum fyrir svar sem er bara í svaralistanum. Skilar röðinni. */
  const ensureRow = (c: Company): Promise<Company | null> => {
    if (!isSeed(c)) return Promise.resolve(c);
    if (!creating.current[c.id]) {
      const s = foreldriSvarFor(c);
      creating.current[c.id] = (async () => {
        if (!s) return null;
        const created = await addCompany(foreldriSvarToCompany(s));
        if (!created) {
          delete creating.current[c.id];
          toast.error("Ekki tókst að vista fyrirtækið");
          return null;
        }
        setDbRows((prev) => [...prev, created]);
        setInfo((cur) => (cur && cur.id === c.id ? { ...cur, id: created.id } : cur));
        return created;
      })();
    }
    return creating.current[c.id];
  };

  /** Lítil uppfærsla á einum dálki, með afturköllun ef vistun bregst. */
  const patch = async (c: Company, fields: Partial<Company>, row: Record<string, unknown>, msg: string) => {
    const real = await ensureRow(c);
    if (!real) return false;
    setDbRows((prev) => prev.map((x) => (x.id === real.id ? { ...x, ...fields } : x)));
    const { error } = await supabase.from("companies").update(row).eq("id", real.id);
    if (error) {
      setDbRows((prev) => prev.map((x) => (x.id === real.id ? real : x)));
      toast.error("Villa við vistun");
      return false;
    }
    toast.success(msg);
    return true;
  };

  const toggleCalled = (c: Company) => {
    const msg = c.isDone
      ? `Taka „${c.name}“ af lista yfir hringd fyrirtæki?`
      : `Ertu búinn að hringja í „${c.name}“?`;
    if (!window.confirm(msg)) return;
    return patch(c, { isDone: !c.isDone }, { is_done: !c.isDone },
      !c.isDone ? `${c.name} merkt sem hringt` : `${c.name} ekki lengur merkt hringt`);
  };

  const toggleOff = (c: Company) => {
    const rejected = !c.rejected;
    if (!window.confirm(rejected ? `Ertu viss um að þú viljir merkja „${c.name}“ sem off?` : `Endurvirkja „${c.name}“?`)) return;
    const rejectedAt = rejected ? new Date().toISOString() : undefined;
    return patch(c, { rejected, rejectedAt }, { rejected, rejected_at: rejectedAt || null }, rejected ? "Merkt sem off" : "Endurvirkjað");
  };

  const setOutcome = (c: Company, outcome: string) => {
    const next = (c.lastCallOutcome === outcome ? undefined : outcome) as Company["lastCallOutcome"];
    return patch(c, { lastCallOutcome: next }, { last_call_outcome: next || null },
      next ? `Svar: ${OUTCOMES.find((o) => o.value === next)?.label}` : "Svarstaða hreinsuð");
  };

  const saveNotes = (c: Company, value: string) => {
    setNoteDraft(value);
    if (!isSeed(c)) setDbRows((prev) => prev.map((x) => (x.id === c.id ? { ...x, notes: value } : x)));
    clearTimeout(timers.current[c.id]);
    timers.current[c.id] = setTimeout(async () => {
      const real = await ensureRow(c);
      if (!real) return;
      setDbRows((prev) => prev.map((x) => (x.id === real.id ? { ...x, notes: value } : x)));
      const { error } = await supabase.from("companies").update({ notes: value }).eq("id", real.id);
      if (error) toast.error("Villa við vistun glósu");
    }, 700);
  };

  const openInfo = (c: Company, flokkur: string) => {
    setInfo({ id: c.id, flokkur });
    setNoteDraft(c.notes || "");
  };

  const handleImport = async () => {
    if (!missingSvor.length) return;
    if (!window.confirm(`Vista ${missingSvor.length} svör í gagnagrunninn?`)) return;
    setImporting(true);
    try {
      const created = await addCompanies(missingSvor.map(foreldriSvarToCompany));
      if (!created) {
        toast.error("Innflutningur mistókst");
        return;
      }
      setDbRows((prev) => [...prev, ...created]);
      toast.success(`${created.length} svör flutt inn`);
    } finally {
      setImporting(false);
    }
  };

  const openCall = (c: Company) => {
    const first = (c.contacts || [])[0];
    setCallTarget(c);
    setCallName(first?.name || c.owner || "");
    setCallPhone(first?.phone || c.phone || "");
    setCallEmail(first?.email || c.email || "");
    setCallNote("");
    if (c.nextCallAt) {
      const d = new Date(c.nextCallAt);
      const pad = (n: number) => String(n).padStart(2, "0");
      setCallNextDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
      setCallNextTime(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
    } else {
      setCallNextDate("");
      setCallNextTime("09:00");
    }
  };

  const closeCall = () => {
    setCallTarget(null);
    setCallName(""); setCallPhone(""); setCallEmail(""); setCallNote("");
    setCallNextDate(""); setCallNextTime("");
    setCallTaskDesc(""); setCallTaskDate(""); setCallTaskTime("");
  };

  const handleSaveCall = async () => {
    if (!callTarget) return;
    const name = callName.trim();
    const phone = callPhone.trim();
    const email = callEmail.trim();
    const note = callNote.trim();
    if (!name && !phone && !email && !note && !callTaskDesc.trim()) {
      toast.error("Skrifaðu eitthvað fyrst");
      return;
    }
    setSavingCall(true);
    try {
      const c = await ensureRow(callTarget);
      if (!c) return;
      const contacts = c.contacts ? [...c.contacts] : [];
      if (name || phone || email) {
        const idx = contacts.findIndex((x) => (phone && x.phone === phone) || (name && x.name === name));
        if (idx >= 0) {
          contacts[idx] = { ...contacts[idx], name: name || contacts[idx].name, phone: phone || contacts[idx].phone, email: email || contacts[idx].email };
        } else {
          contacts.push({ id: crypto.randomUUID(), name, phone, email: email || undefined });
        }
      }
      const stamp = new Date().toLocaleDateString("is-IS");
      const mergedNotes = note ? (c.notes ? `${c.notes}\n\n[${stamp}] ${note}` : `[${stamp}] ${note}`) : c.notes;
      let nextCallAt = c.nextCallAt;
      if (callNextDate) {
        const [y, m, d] = callNextDate.split("-").map(Number);
        const [hh, mm] = (callNextTime || "09:00").split(":").map(Number);
        nextCallAt = new Date(y, (m || 1) - 1, d || 1, hh || 9, mm || 0).toISOString();
      }
      const saved = await updateCompany({
        ...c,
        leadSource: FORELDRA_SVAR_SOURCE,
        stage: FORELDRA_SVAR_STAGE,
        contacts,
        owner: c.owner || name,
        phone: c.phone || phone,
        email: c.email || email || undefined,
        notes: mergedNotes,
        nextCallAt,
      });
      if (!saved) {
        toast.error("Villa við vistun");
        return;
      }
      setDbRows((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      if (info?.id === saved.id || info?.id === callTarget.id) setNoteDraft(saved.notes || "");
      const callLog = await addCallLog(saved.id, note || "Símtal skráð");
      if (!callLog) toast.error("Ekki tókst að vista símtalaskrá");
      const taskDesc = callTaskDesc.trim();
      if (taskDesc) {
        let deadline: string | null = null;
        if (callTaskDate) {
          const [y, m, d] = callTaskDate.split("-").map(Number);
          const [hh, mm] = (callTaskTime || "09:00").split(":").map(Number);
          deadline = new Date(y, (m || 1) - 1, d || 1, hh || 9, mm || 0).toISOString();
        }
        const created = await addTask(saved.id, taskDesc, deadline);
        if (!created) toast.error("Ekki tókst að vista verkefni");
      }
      toast.success(taskDesc ? "Símtal og verkefni skráð" : "Símtal skráð");
      closeCall();
    } finally {
      setSavingCall(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-xl">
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
              <p className="text-sm text-muted-foreground">Svörin við foreldrabæklingnum: flokkar, verð og hverjir sækja um</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFlipi("svor")}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold border",
                flipi === "svor" ? "bg-foreground text-background border-foreground" : "hover:bg-muted",
              )}
            >
              <MessageSquareQuote className="w-4 h-4" />
              Svör og verð ({FORELDRA_SVOR.length})
            </button>
            <button
              onClick={() => { setFlipi("plass"); setPlassOpnad(true); }}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold border",
                flipi === "plass" ? "bg-foreground text-background border-foreground" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <LayoutList className="w-4 h-4" />
              Öll pláss (1927)
            </button>
          </div>
        </div>
      </header>

      {/* Allur plássalistinn hleðst fyrst þegar flipinn er opnaður og helst svo opinn. */}
      {plassOpnad && (
        <div className={cn(flipi !== "plass" && "hidden")}>
          <SvifForeldrarPlass embedded />
        </div>
      )}

      {flipi === "svor" && (
        <main className="max-w-5xl mx-auto px-4 py-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <span className="px-3 py-1 rounded-full font-bold bg-foreground text-background">{counts.ja + counts.spyr + counts.bidur} hafa ekki sagt nei</span>
            <span className={cn("px-3 py-1 rounded-full", STADA_PILL.ja.cls)}>{counts.ja} já</span>
            <span className={cn("px-3 py-1 rounded-full", STADA_PILL.spyr.cls)}>{counts.spyr} spyrja</span>
            <span className={cn("px-3 py-1 rounded-full", STADA_PILL.bidur.cls)}>{counts.bidur} bíða</span>
            <span className={cn("px-3 py-1 rounded-full", STADA_PILL.nei.cls)}>{counts.nei} nei</span>
            <span className="px-3 py-1 rounded-full bg-emerald-600 text-primary-foreground">{counts.hringt} hringd</span>
            {!loading && missingSvor.length > 0 && (
              <Button size="sm" variant="outline" className="ml-auto" onClick={handleImport} disabled={importing}>
                <Download className="w-4 h-4 mr-1" />
                {importing ? "Flyt inn…" : `Flytja inn ${missingSvor.length} svör`}
              </Button>
            )}
          </div>
          {!loading && missingSvor.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {missingSvor.length} af {FORELDRA_SVOR.length} svörum eru ekki komin í gagnagrunninn. Þau vistast sjálfkrafa þegar þú merkir þau
              (hringt, off, svar, glósa eða símtal), eða öll í einu með „Flytja inn“.
            </p>
          )}

          <section className="rounded-2xl border-2 border-border bg-card p-4 space-y-3">
            <p className="font-bold">Öll svör</p>
            {(["ja", "spyr", "bidur", "nei"] as Stada[]).map((st) => {
              const listi = ollSvor[st];
              const opid = st !== "nei" || synaNei;
              return (
                <div key={st} className="space-y-1.5">
                  {st === "nei" ? (
                    <button onClick={() => setSynaNei((v) => !v)} className="text-sm font-semibold hover:underline">
                      {synaNei ? `Fela nei (${listi.length})` : `Sýna nei (${listi.length})`}
                    </button>
                  ) : (
                    <p className="text-sm font-semibold">{STADA_PILL[st].label} ({listi.length})</p>
                  )}
                  {opid && (
                    <div className="flex flex-wrap gap-1.5">
                      {listi.length === 0 && <span className="text-xs text-muted-foreground">Ekkert</span>}
                      {listi.map((c) => {
                        const sv = foreldriSvarFor(c);
                        return (
                          <button key={c.id} onClick={() => openInfo(c, c.category || "")} className="text-xs px-2 py-1 rounded-md border hover:bg-muted text-left">
                            <span className={cn("font-semibold", st === "nei" && "line-through text-muted-foreground")}>{c.name}</span>
                            <span className={cn("ml-1.5 text-[10px] font-bold px-1.5 py-px rounded-full", STADA_PILL[st].cls)}>
                              {STADA_PILL[st].label}{sv?.date && ` · ${sv.date.replace(/\.\d{4}$/, "")}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Leita eftir fyrirtæki, tengilið, númeri eða flokki…"
              className="pl-9"
            />
          </div>

          {/* Flokkar og verð: hvað hver flokkur er, hverjir keppa um hann og hvað það gefur í verði */}
          <section className="rounded-2xl border-2 border-border bg-card p-4 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <button onClick={() => setShowFlokkar((v) => !v)} className="flex items-center gap-3 text-left flex-wrap">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold shadow-sm bg-foreground text-background">
                  <Tag className="w-3.5 h-3.5" />
                  Flokkar og verð
                </span>
                <span className="text-xs text-muted-foreground">
                  {flokkayfirlit.summary.laus} lausir · {flokkayfirlit.summary.einn} með einn · {flokkayfirlit.summary.tveir} með tvo · {flokkayfirlit.summary.margir} með þrjá eða fleiri
                </span>
                {showFlokkar ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </button>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                <span><span className={cn("font-bold px-2 py-0.5 rounded-full", TIER_PILL.einn)}>Einn</span> {kr(VERD.einn.ein)} kr.</span>
                <span><span className={cn("font-bold px-2 py-0.5 rounded-full", TIER_PILL.tveir)}>Tveir</span> {kr(VERD.keppni.ein)} kr.</span>
                <span><span className={cn("font-bold px-2 py-0.5 rounded-full", TIER_PILL.margir)}>3+</span> {kr(VERD.keppni.ein)} kr.</span>
                <span><span className={cn("font-bold px-2 py-0.5 rounded-full", TIER_PILL.laus)}>Laus</span> selja á {kr(VERD.einn.ein)} kr.</span>
              </div>
            </div>

            {showFlokkar && (
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Fjöldinn sem ræður verðinu er þeir sem sögðu já, spyrja eða bíða; þeir sem sögðu nei eru yfirstrikaðir og telja ekki. Tvær síður: {kr(VERD.einn.tvaer)} kr. ef einn, {kr(VERD.keppni.tvaer)} kr. ef fleiri.
                  Hér eru {flokkayfirlit.medSvorum} flokkar með svari og {flokkayfirlit.total - flokkayfirlit.medSvorum} tómir flokkar í sömu geirum sem passa vel; hinir eru í „Öll pláss“.
                  „Býður þetta líka“ eru fyrirtæki sem sækja um annan flokk en gætu fært sig.
                </p>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none">
                  <input type="checkbox" checked={adeinsMedSvorum} onChange={(e) => setAdeinsMedSvorum(e.target.checked)} />
                  Aðeins flokkar með svari
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none ml-4">
                  <input type="checkbox" checked={synaTillogur} onChange={(e) => setSynaTillogur(e.target.checked)} />
                  Sýna tillögur að fyrirtækjum í lausu flokkana
                </label>
                {flokkayfirlit.groups.length === 0 && (
                  <p className="text-sm text-muted-foreground">Ekkert passar við leitina.</p>
                )}
                {flokkayfirlit.groups.map((g) => (
                  <div key={g.geiri}>
                    <h3 className="text-sm font-bold mb-1.5">{g.geiri}</h3>
                    <div className="space-y-1.5">
                      {g.rows.map((f) => (
                        <div key={f.undirgeiri} className={cn("rounded-lg border border-l-4 bg-background px-3 py-2 text-sm", TIER_ROW[f.tier])}>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="font-semibold">{f.undirgeiri}</span>
                            <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap", TIER_PILL[f.tier])}>
                              {f.count === 0 ? "Laus" : f.count === 1 ? "1 fyrirtæki" : `${f.count} keppa`} · {kr(f.verd.ein)} kr.
                            </span>
                            {f.lysing && <span className="text-xs text-muted-foreground">{f.lysing}</span>}
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {f.companies.length === 0 && f.einnig.length === 0 && (
                              <span className="text-xs text-muted-foreground">Enginn sækir um. Hægt að selja plássið.</span>
                            )}
                            {f.companies.map((c) => {
                              const s = stadaOf(c);
                              const sv = foreldriSvarFor(c);
                              const phone = c.phone || sv?.phone;
                              // Sjálfvirka línan „Svar 3.12.2026 (tölvupóstur).“ sést þegar í stöðumerkinu.
                              const notes = (c.notes || "").replace(/^Svar \d{1,2}\.\d{1,2}\.\d{4} \([^)]*\)\.\n?/, "").trim();
                              if (s === "nei") {
                                // Nei: yfirstrikað og lítið; opnaðu það til að breyta stöðunni.
                                return (
                                  <button
                                    key={c.id}
                                    onClick={() => openInfo(c, f.undirgeiri)}
                                    title={[sv?.thjonusta, sv?.quote].filter(Boolean).join(" · ")}
                                    className={cn("self-start text-xs rounded-md border px-2 py-1 text-left hover:bg-muted", c.isDone && "ring-2 ring-emerald-500")}
                                  >
                                    <span className="line-through text-muted-foreground">{c.name}</span>
                                    <span className={cn("ml-1.5 text-[10px] font-bold px-1.5 py-px rounded-full", STADA_PILL.nei.cls)}>
                                      Nei{sv?.date && ` · ${sv.date.replace(/\.\d{4}$/, "")}`}
                                    </span>
                                  </button>
                                );
                              }
                              return (
                                <div key={c.id} className={cn("rounded-md border max-w-full sm:max-w-xs", c.isDone && "ring-2 ring-emerald-500")}>
                                  <button
                                    onClick={() => openInfo(c, f.undirgeiri)}
                                    title={[STADA_PILL[s].label, sv?.thjonusta].filter(Boolean).join(" · ")}
                                    className="text-xs px-2 py-1 text-left hover:bg-muted w-full block"
                                  >
                                    <span className="font-semibold">
                                      {c.registeredInSvif && <Check className="inline w-3 h-3 mr-0.5 text-emerald-600" />}
                                      {c.name}
                                    </span>
                                    <span className={cn("ml-1.5 text-[10px] font-bold px-1.5 py-px rounded-full", STADA_PILL[s].cls)}>
                                      {STADA_PILL[s].label}{sv?.date && ` · ${sv.date.replace(/\.\d{4}$/, "")}`}
                                    </span>
                                    {sv?.thjonusta && <span className="block text-[11px] text-muted-foreground">{sv.thjonusta}</span>}
                                    {sv?.quote && (
                                      <span className="block text-[11px] italic mt-0.5 line-clamp-2">„{sv.quote}“</span>
                                    )}
                                  </button>
                                  <div className="text-[11px] px-2 pb-1 flex flex-wrap gap-x-2">
                                    {(sv?.person || c.owner) && <span className="font-medium">{sv?.person || c.owner}</span>}
                                    {phone ? (
                                      <a href={`tel:${tel(phone)}`} className="text-primary font-semibold">{phone}</a>
                                    ) : (
                                      <a href={`mailto:${c.email || sv?.email}`} className="text-primary">{c.email || sv?.email}</a>
                                    )}
                                  </div>
                                  {notes && (
                                    <p className="text-[11px] px-2 pb-1 whitespace-pre-wrap border-t pt-1">{notes}</p>
                                  )}
                                  <button
                                    onClick={() => toggleCalled(c)}
                                    className={cn(
                                      "w-full text-[11px] font-bold px-2 py-0.5 border-t",
                                      c.isDone ? "bg-emerald-600 text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                                    )}
                                  >
                                    {c.isDone ? "✓ Búið að hringja" : "Merkja hringt"}
                                  </button>
                                  <button
                                    onClick={() => toggleOff(c)}
                                    className={cn(
                                      "w-full text-[11px] font-bold px-2 py-0.5 border-t",
                                      c.rejected ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted",
                                    )}
                                  >
                                    {c.rejected ? "Endurvirkja" : "Off"}
                                  </button>
                                </div>
                              );
                            })}
                            {f.einnig.map((c) => (
                              <button
                                key={"e" + c.id}
                                onClick={() => openInfo(c, c.category || f.undirgeiri)}
                                className="text-xs rounded-md border border-dashed px-2 py-1 text-muted-foreground hover:bg-muted text-left"
                                title={`Sækir um ${c.category}`}
                              >
                                {c.name} <span className="opacity-70">býður þetta líka</span>
                              </button>
                            ))}
                          </div>
                          {synaTillogur && f.tillogur && (
                            <div className="mt-2 rounded-md bg-yellow-100 dark:bg-yellow-950/40 border-2 border-yellow-400 dark:border-yellow-700 p-2">
                              <p className="text-xs font-bold text-yellow-900 dark:text-yellow-200">
                                Tillögur að fyrirtækjum <span className="font-normal">(hafa ekki svarað póstinum)</span>
                              </p>
                              <div className="grid gap-2 mt-1.5 sm:grid-cols-2 lg:grid-cols-3">
                                {f.tillogur.fyrirtaeki.map((t) => (
                                  <div key={t.nafn} className="rounded-md border border-yellow-300 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/20 p-2 text-[11px] space-y-1">
                                    <div className="font-semibold text-xs">
                                      {t.vefur ? (
                                        <a href={t.vefur} target="_blank" rel="noreferrer" className="hover:underline">{t.nafn}</a>
                                      ) : t.nafn}
                                    </div>
                                    {t.tengilidur && (
                                      <div title={t.heimild ? `Heimild: ${t.heimild}` : undefined}>
                                        <span className="font-medium">{t.tengilidur}</span>
                                        {t.titill && <span className="text-muted-foreground"> · {t.titill}</span>}
                                      </div>
                                    )}
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                      {t.simi ? (
                                        <a href={`tel:${tel(t.simi)}`} className="text-primary font-semibold inline-flex items-center gap-1">
                                          <Phone className="w-3 h-3" />{t.simi}
                                        </a>
                                      ) : <span className="text-muted-foreground">Ekkert símanúmer fannst</span>}
                                      {t.simi && (
                                        <span className={cn("text-[10px] font-bold px-1.5 py-px rounded-full",
                                          t.simaTegund === "beint"
                                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                                            : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300")}>
                                          {t.simaTegund === "beint" ? "Beint númer" : "Aðalnúmer"}
                                        </span>
                                      )}
                                      {t.netfang && (
                                        <a href={`mailto:${t.netfang}`} className="text-primary break-all">{t.netfang}</a>
                                      )}
                                    </div>
                                    {t.vara && (
                                      <a href={t.vara} target="_blank" rel="noreferrer" className="text-primary inline-flex items-center gap-1">
                                        <ExternalLink className="w-3 h-3" />Varan fyrir flokkinn
                                      </a>
                                    )}
                                    {t.rok && <p className="text-muted-foreground"><span className="font-semibold text-foreground">Af hverju:</span> {t.rok}</p>}
                                  </div>
                                ))}
                              </div>
                              {f.tillogur.athugasemd && (
                                <p className="text-[11px] text-muted-foreground mt-1.5"><span className="font-semibold">Athugið:</span> {f.tillogur.athugasemd}</p>
                              )}
                            </div>
                          )}
                          {f.skipting && <p className="text-xs text-muted-foreground mt-1.5"><span className="font-semibold">Má skipta:</span> {f.skipting}</p>}
                          {f.note && <p className="text-xs text-muted-foreground mt-1">{f.note}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      <Dialog open={!!infoCompany} onOpenChange={(o) => { if (!o) setInfo(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          {info && infoCompany && (() => {
            const c = infoCompany;
            const sv = foreldriSvarFor(c);
            const s = stadaOf(c);
            const keppinautar = (byFlokkur.get(flokkId(c.category)) || []).filter((x) => x.id !== c.id);
            const contacts = (c.contacts || []).filter((p) => p.name || p.phone || p.email);
            const web = c.websiteUrl || (sv ? `https://${sv.web}` : "");
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black">{c.name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("text-xs font-bold px-2 py-0.5 rounded-full", STADA_PILL[s].cls)}>{STADA_PILL[s].label}</span>
                    <span className="text-xs font-semibold">{c.category}</span>
                    {c.category && (
                      <span className="text-xs text-muted-foreground">
                        · {kr(verdFor(countIn(c.category)).ein)} kr.{countIn(c.category) > 1 && ` (${countIn(c.category)} keppa)`}
                      </span>
                    )}
                  </div>
                  {sv?.thjonusta && <p className="text-muted-foreground">{sv.thjonusta}</p>}

                  <div className="flex flex-wrap gap-1.5">
                    {OUTCOMES.map((o) => (
                      <button
                        key={o.value}
                        onClick={() => setOutcome(c, o.value)}
                        className={cn(
                          "text-xs font-bold px-2.5 py-1 rounded-full border-2",
                          o.cls,
                          c.lastCallOutcome === o.value ? "bg-muted" : "opacity-60 hover:opacity-100",
                        )}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs font-bold uppercase text-muted-foreground">Tengiliður</p>
                    <p className="font-bold">{sv?.person || c.owner || "—"}{sv?.title && <span className="font-normal text-muted-foreground"> · {sv.title}</span>}</p>
                    {(c.phone || sv?.phone) ? (
                      <a href={`tel:${tel(c.phone || sv?.phone || "")}`} className="flex items-center gap-1.5 text-primary font-semibold">
                        <Phone className="w-3.5 h-3.5" />{c.phone || sv?.phone}{sv?.phoneNote && <span className="text-xs text-muted-foreground font-normal">({sv.phoneNote})</span>}
                      </a>
                    ) : sv?.phoneNote && <p className="text-xs text-muted-foreground">Sími: {sv.phoneNote}</p>}
                    {sv?.alt && (
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        {sv.alt.phone && <a href={`tel:${tel(sv.alt.phone)}`} className="text-primary">{sv.alt.phone}</a>}
                        <span className="text-xs text-muted-foreground">{sv.alt.name}</span>
                      </p>
                    )}
                    {(c.email || sv?.email) && (
                      <a href={`mailto:${c.email || sv?.email}`} className="flex items-center gap-1.5 text-primary">
                        <Mail className="w-3.5 h-3.5" />{c.email || sv?.email}
                      </a>
                    )}
                    {web && (
                      <a href={web} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary">
                        <Globe className="w-3.5 h-3.5" />{host(web)}<ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {contacts.length > 1 && (
                    <div className="rounded-lg border p-3 space-y-1">
                      <p className="text-xs font-bold uppercase text-muted-foreground">Aðrir tengiliðir</p>
                      {contacts.map((p) => (
                        <p key={p.id}>{p.name} {p.phone && <a className="text-primary" href={`tel:${tel(p.phone)}`}>{p.phone}</a>} {p.email && <a className="text-primary" href={`mailto:${p.email}`}>{p.email}</a>}</p>
                      ))}
                    </div>
                  )}

                  {sv?.quote && (
                    <div className="rounded-lg border p-3 space-y-1 bg-muted/40">
                      <p className="text-xs font-bold uppercase text-muted-foreground">Svar ({sv.source}) · {sv.date}</p>
                      <p className="italic whitespace-pre-wrap">„{sv.quote}“</p>
                    </div>
                  )}
                  {sv?.warn && <p className="text-xs font-semibold text-amber-700">⚠ {sv.warn}</p>}

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs font-bold uppercase text-muted-foreground">Keppir við í „{c.category}“</p>
                    {keppinautar.length === 0 ? <p className="text-muted-foreground">Enginn annar, eina fyrirtækið í flokknum.</p> : keppinautar.map((k) => {
                      const ks = foreldriSvarFor(k);
                      return (
                        <button key={k.id} onClick={() => openInfo(k, info.flokkur)} className="block text-left w-full hover:bg-muted rounded px-1 py-0.5">
                          <span className={cn("font-semibold", stadaOf(k) === "nei" && "line-through text-muted-foreground")}>{k.name}</span>
                          {ks?.thjonusta && <span className="block text-xs text-muted-foreground">{ks.thjonusta}</span>}
                        </button>
                      );
                    })}
                    {sv?.einnig?.length ? (
                      <p className="text-xs text-muted-foreground pt-1">Gæti líka farið í: {sv.einnig.join(", ")}</p>
                    ) : null}
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase text-muted-foreground">Glósur</p>
                    <Textarea rows={4} value={noteDraft} onChange={(e) => saveNotes(c, e.target.value)} placeholder="Glósa…" />
                    <p className="text-xs text-muted-foreground">Vistast sjálfkrafa.</p>
                  </div>
                </div>
                <DialogFooter className="gap-2">
                  <Button variant="outline" onClick={() => toggleCalled(c)}>
                    {c.isDone ? "✓ Búið að hringja" : "Merkja hringt"}
                  </Button>
                  <Button onClick={() => { setInfo(null); openCall(c); }}><PhoneCall className="w-4 h-4 mr-1" />Nýtt símtal</Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!callTarget} onOpenChange={(o) => { if (!o) closeCall(); }}>
        <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nýtt símtal — {callTarget?.name}</DialogTitle>
          </DialogHeader>
          {callTarget && (
            <div className="rounded-lg border bg-muted/40 p-3 space-y-1.5 text-sm">
              {callTarget.owner && <p><span className="text-muted-foreground">Svaraði:</span> <span className="font-medium">{callTarget.owner}</span></p>}
              {callTarget.category && (
                <p>
                  <span className="text-muted-foreground">Flokkur:</span> {callTarget.category} · {kr(verdFor(countIn(callTarget.category)).ein)} kr.
                  {countIn(callTarget.category) > 1 && <span className="text-muted-foreground"> ({countIn(callTarget.category)} keppa)</span>}
                </p>
              )}
              {callTarget.websiteUrl && (
                <a href={callTarget.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                  <Globe className="w-3.5 h-3.5" />{host(callTarget.websiteUrl)}<ExternalLink className="w-3 h-3" />
                </a>
              )}
              {callTarget.pitch && <p className="text-xs border-l-2 border-indigo-400 pl-2 text-muted-foreground">{callTarget.pitch}</p>}
            </div>
          )}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Nafn</Label>
              <Input value={callName} onChange={(e) => setCallName(e.target.value)} placeholder="Nafn tengiliðs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Símanúmer</Label>
                <Input value={callPhone} onChange={(e) => setCallPhone(e.target.value)} placeholder="555 1234" />
              </div>
              <div className="space-y-1.5">
                <Label>Netfang</Label>
                <Input value={callEmail} onChange={(e) => setCallEmail(e.target.value)} placeholder="nafn@fyrirtaeki.is" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Glósa um símtalið</Label>
              <Textarea rows={4} value={callNote} onChange={(e) => setCallNote(e.target.value)} placeholder="Hvað var sagt?" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Næsta símtal — dagur</Label>
                <Input type="date" value={callNextDate} onChange={(e) => setCallNextDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Tími</Label>
                <Input type="time" value={callNextTime} onChange={(e) => setCallNextTime(e.target.value)} />
              </div>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50/50 dark:bg-blue-950/20 dark:border-blue-800 p-3 space-y-3">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-blue-600" />
                  Verkefni á eftir <span className="text-xs font-normal text-muted-foreground">(valfrjálst)</span>
                </Label>
                <Textarea rows={2} value={callTaskDesc} onChange={(e) => setCallTaskDesc(e.target.value)} placeholder="Hvað þarf að gera fyrir fyrirtækið?" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Skiladagur</Label>
                  <Input type="date" value={callTaskDate} onChange={(e) => setCallTaskDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Tími</Label>
                  <Input type="time" value={callTaskTime} onChange={(e) => setCallTaskTime(e.target.value)} />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeCall}>Hætta</Button>
            <Button onClick={handleSaveCall} disabled={savingCall}>{savingCall ? "Vista..." : "Vista símtal"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
