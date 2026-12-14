import { supabase } from "@/integrations/supabase/client";
import type { SkilRod as SkilRodGrunnur } from "../../supabase/functions/_shared/skil/sync.ts";

export type SkilRod = SkilRodGrunnur & { id: string };

export type SkilStillingar = {
  rekstrarform: "ehf" | "einstaklingur";
  vsk_tidni: "tveggja_manada" | "arsskil";
  greidir_laun: boolean;
  manadarlaun: number | null;
  netfang: string | null;
};

// Töflurnar eru nýjar; almenna Database-týpan ræður illa við jsonb-dálkana, svo hér er farið framhjá henni.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export async function saekjaSkil(): Promise<SkilRod[]> {
  const { data, error } = await db.from("skil").select("*").order("eindagi", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as SkilRod[];
}

/**
 * Færir skil milli staða. Uppfærslan er skilyrt á núverandi stöðu, svo hún gerir ekkert
 * ef staðan hefur breyst í millitíðinni (t.d. ef bakgrunnsverkið felldi samþykki niður).
 */
async function faera(id: string, ur: string, breyting: Record<string, unknown>, villa: string): Promise<void> {
  const { data, error } = await db.from("skil").update(breyting).eq("id", id).eq("stada", ur).select();
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error(villa);
}

const eins = (a: Record<string, number>, b: Record<string, number>) => {
  const lyklar = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...lyklar].every((k) => (a[k] ?? 0) === (b[k] ?? 0));
};

/**
 * Samþykkir nákvæmlega tölurnar sem voru á skjánum. Ef þær hafa breyst í gagnagrunninum
 * (t.d. síða sem stóð opin yfir nótt) er samþykkinu hafnað svo ekkert sé samþykkt óséð.
 */
export async function samthykkja(id: string, syndarTolur: Record<string, number>): Promise<void> {
  const { data, error } = await db.from("skil").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  if (!data || data.stada !== "tilbuid") throw new Error("Aðeins er hægt að samþykkja skil sem eru tilbúin.");
  if (!eins(data.tolur ?? {}, syndarTolur)) throw new Error("Tölurnar breyttust frá því síðan var opnuð. Farðu yfir nýju tölurnar og samþykktu aftur.");
  await faera(
    id,
    "tilbuid",
    { stada: "samthykkt", samthykkt_at: new Date().toISOString(), samthykktar_tolur: syndarTolur },
    "Skilin breyttust á meðan. Farðu aftur yfir tölurnar.",
  );
}

export async function merkjaSkilad(id: string): Promise<void> {
  await faera(id, "samthykkt", { stada: "skilad", skilad_at: new Date().toISOString() }, "Samþykkja þarf skilin áður en þau eru merkt sem skilað.");
}

export async function afturkalla(id: string): Promise<void> {
  await faera(id, "samthykkt", { stada: "tilbuid", samthykkt_at: null, samthykktar_tolur: null }, "Aðeins er hægt að afturkalla samþykki sem ekki er búið að skila.");
}

export async function vistaAthugasemd(id: string, athugasemd: string): Promise<void> {
  const { data, error } = await db.from("skil").update({ athugasemd: athugasemd.trim() || null }).eq("id", id).select();
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Ekki tókst að vista athugasemdina.");
}

export async function saekjaStillingar(): Promise<SkilStillingar | null> {
  const { data, error } = await db.from("skil_stillingar").select("*").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return data as SkilStillingar | null;
}

export async function vistaStillingar(s: SkilStillingar): Promise<void> {
  const { data, error } = await db.from("skil_stillingar").update(s).eq("id", 1).select();
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("Ekki tókst að vista stillingar. Ertu skráður inn sem eigandi?");
}

/** Viðvaranir um að kerfið sjálft sé ekki að virka, svo þögn þýði ekki ranglega að allt sé í lagi. */
export function heilsa(skil: SkilRod[], stillingar: SkilStillingar | null, nu: string): string[] {
  const ut: string[] = [];
  const sidast = skil.map((s) => s.sidast_uppfaert).filter((x): x is string => Boolean(x)).sort().at(-1);
  if (!sidast) {
    ut.push("Daglega verkið hefur ekki enn keyrt, svo engar tölur hafa verið sóttar úr Payday.");
  } else if (new Date(nu).getTime() - new Date(sidast).getTime() > 36 * 3600 * 1000) {
    ut.push(`Tölur hafa ekki uppfærst síðan ${sidast.slice(0, 10)}. Daglega verkið virðist ekki vera að keyra og áminningar gætu vantað.`);
  }
  if (stillingar && !stillingar.netfang) ut.push("Netfang fyrir áminningar vantar í stillingar, svo enginn tölvupóstur er sendur.");
  if (stillingar?.greidir_laun && stillingar.manadarlaun === null) ut.push("Mánaðarlaun vantar í stillingar, svo ekki er hægt að reikna launaskil.");
  return ut;
}

/** Síðasta ár sem reglur ná yfir, til að vara við þegar reglur næsta árs vantar. */
export async function sidastaRegluar(): Promise<string | null> {
  const { data, error } = await db.from("skil_reglur").select("gildir_til").order("gildir_til", { ascending: false });
  if (error) throw new Error(error.message);
  return data?.[0]?.gildir_til ?? null;
}
