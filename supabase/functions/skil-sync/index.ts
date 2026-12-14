// Daglegt verk: býr til komandi skil, sækir reikninga og kostnað úr Payday og reiknar tölur.
// Skilar aldrei neinu til Skattsins; það gerir eigandinn sjálfur eftir samþykki.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { db, idagIslandi, json, leyfilegt } from "../_shared/skil/db.ts";
import { paydayAllt, paydayToken } from "../_shared/skil/payday.ts";
import { faerslurUrKostnadi, faerslurUrReikningum } from "../_shared/skil/payday-map.ts";
import { keyraSync, type SkilRod } from "../_shared/skil/sync.ts";

serve(async (req) => {
  if (!leyfilegt(req)) return json({ error: "Óheimilt" }, 401);

  try {
    const supabase = db();
    const clientId = Deno.env.get("PAYDAY_CLIENT_ID");
    const clientSecret = Deno.env.get("PAYDAY_CLIENT_SECRET");

    const nidurstada = await keyraSync({
      idag: idagIslandi(),
      nu: new Date().toISOString(),
      lesaStillingar: async () => {
        const { data, error } = await supabase.from("skil_stillingar").select("*").eq("id", 1).single();
        if (error) throw error;
        return data;
      },
      lesaReglur: async () => {
        const { data, error } = await supabase.from("skil_reglur").select("*");
        if (error) throw error;
        return data;
      },
      lesaSkil: async () => {
        const { data, error } = await supabase.from("skil").select("*");
        if (error) throw error;
        return data as SkilRod[];
      },
      setjaInn: async (rodir) => {
        // Engin röð ber id, svo gagnagrunnurinn úthlutar því. Röð sem þegar er til er látin ósnert.
        const { error } = await supabase.from("skil").upsert(rodir, { onConflict: "tegund,timabil_fra,timabil_til", ignoreDuplicates: true });
        if (error) throw error;
      },
      uppfaera: async (id, breyting) => {
        const { error } = await supabase.from("skil").update(breyting).eq("id", id);
        if (error) throw error;
      },
      breytaStodu: async (id, ur, i) => {
        const { error } = await supabase.from("skil").update({ stada: i, samthykkt_at: null }).eq("id", id).eq("stada", ur);
        if (error) throw error;
      },
      eyda: async (ids) => {
        const { error } = await supabase.from("skil").delete().in("id", ids).in("stada", ["oklarad", "tilbuid"]);
        if (error) throw error;
      },
      saekjaFaerslur: async (fra, til) => {
        if (!clientId || !clientSecret) throw new Error("Payday-lykla vantar (PAYDAY_CLIENT_ID / PAYDAY_CLIENT_SECRET)");
        const token = await paydayToken(clientId, clientSecret);
        const [reikningar, kostnadur] = await Promise.all([
          paydayAllt(token, "/invoices/", { include: "lines", dateFrom: fra, dateTo: til, excludeStatus: "DRAFT" }, "invoices"),
          paydayAllt(token, "/expenses", { include: "lines", from: fra, to: til }, null),
        ]);
        return [...faerslurUrReikningum(reikningar), ...faerslurUrKostnadi(kostnadur)];
      },
    });

    return json(nidurstada);
  } catch (e) {
    console.error("skil-sync villa:", e);
    return json({ error: e instanceof Error ? e.message : "Óþekkt villa" }, 500);
  }
});
