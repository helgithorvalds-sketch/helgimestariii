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

export async function samthykkja(id: string): Promise<void> {
  const { data, error } = await db.from("skil").select("*").eq("id", id).single();
  if (error) throw new Error(error.message);
  if (!data || data.stada !== "tilbuid") throw new Error("Aðeins er hægt að samþykkja skil sem eru tilbúin.");
  await faera(
    id,
    "tilbuid",
    { stada: "samthykkt", samthykkt_at: new Date().toISOString(), samthykktar_tolur: data.tolur },
    "Skilin breyttust á meðan. Farðu aftur yfir tölurnar.",
  );
}

export async function merkjaSkilad(id: string): Promise<void> {
  await faera(id, "samthykkt", { stada: "skilad", skilad_at: new Date().toISOString() }, "Samþykkja þarf skilin áður en þau eru merkt sem skilað.");
}

export async function afturkalla(id: string): Promise<void> {
  await faera(id, "samthykkt", { stada: "tilbuid", samthykkt_at: null }, "Aðeins er hægt að afturkalla samþykki sem ekki er búið að skila.");
}

export async function vistaAthugasemd(id: string, athugasemd: string): Promise<void> {
  const { error } = await db.from("skil").update({ athugasemd: athugasemd.trim() || null }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saekjaStillingar(): Promise<SkilStillingar | null> {
  const { data, error } = await db.from("skil_stillingar").select("*").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return data as SkilStillingar | null;
}

export async function vistaStillingar(s: SkilStillingar): Promise<void> {
  const { error } = await db.from("skil_stillingar").update(s).eq("id", 1);
  if (error) throw new Error(error.message);
}

/** Síðasta ár sem reglur ná yfir, til að vara við þegar reglur næsta árs vantar. */
export async function sidastaRegluar(): Promise<string | null> {
  const { data, error } = await db.from("skil_reglur").select("gildir_til").order("gildir_til", { ascending: false });
  if (error) throw new Error(error.message);
  return data?.[0]?.gildir_til ?? null;
}
