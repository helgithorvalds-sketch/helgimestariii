// Daglegt verk: sendir áminningu í tölvupósti þegar 7 og 2 dagar eru í eindaga, og daglega eftir eindaga.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { db, idagIslandi, json, leyfilegt } from "../_shared/skil/db.ts";
import { aminningarIDag, aminningarTexti, merkjaSenda } from "../_shared/skil/aminning.ts";
import type { SkilRod } from "../_shared/skil/sync.ts";

serve(async (req) => {
  if (!leyfilegt(req)) return json({ error: "Óheimilt" }, 401);

  try {
    const supabase = db();
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const fra = Deno.env.get("SKIL_POSTUR_FRA") ?? "Skil <onboarding@resend.dev>";
    const slod = Deno.env.get("SKIL_SLOD") ?? "";

    const { data: stillingar, error: e1 } = await supabase.from("skil_stillingar").select("netfang").eq("id", 1).single();
    if (e1) throw e1;
    const { data: skil, error: e2 } = await supabase.from("skil").select("*").neq("stada", "skilad");
    if (e2) throw e2;

    const aminningar = aminningarIDag(idagIslandi(), skil as SkilRod[]);
    if (aminningar.length === 0) return json({ sent: 0 });
    if (!resendKey) throw new Error("RESEND_API_KEY vantar");
    if (!stillingar?.netfang) throw new Error("Netfang fyrir áminningar vantar í stillingar");

    let sent = 0;
    const villur: string[] = [];
    for (const a of aminningar) {
      const { subject, html } = aminningarTexti(a, slod);
      const svar = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: fra, to: [stillingar.netfang], subject, html }),
      });
      if (!svar.ok) {
        // Ekki merkt sem sent: reynt aftur í næstu keyrslu.
        villur.push(`${subject}: Resend svaraði ${svar.status}`);
        continue;
      }
      const { error } = await supabase.from("skil").update(merkjaSenda(a.tegund, new Date().toISOString())).eq("id", a.skil.id);
      if (error) villur.push(`${subject}: ${error.message}`);
      sent++;
    }
    return json({ sent, villur }, villur.length ? 207 : 200);
  } catch (e) {
    console.error("skil-aminning villa:", e);
    return json({ error: e instanceof Error ? e.message : "Óþekkt villa" }, 500);
  }
});
