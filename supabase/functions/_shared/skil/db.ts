// Sameiginleg uppsetning fyrir bakgrunnsverkin: aðgangsstýring og gagnagrunnsaðgangur með service role.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export function db() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("SUPABASE_URL eða SUPABASE_SERVICE_ROLE_KEY vantar");
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Verkin eru aðeins keyrð af tímaáætlun með sameiginlegu leyndarmáli. */
export function leyfilegt(req: Request): boolean {
  const leyndo = Deno.env.get("SKIL_CRON_SECRET");
  return Boolean(leyndo) && req.headers.get("x-skil-secret") === leyndo;
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const idagIslandi = () => new Date().toISOString().slice(0, 10); // Ísland er á UTC allt árið
