import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Each call spends AI credits, so only the signed-in owner may make one. The database
// does the checking: PostgREST verifies the caller's token and is_app_owner() looks the
// account up in the owner allow-list. The publishable key alone is refused there.
async function callerIsOwner(req: Request): Promise<boolean> {
  const authorization = req.headers.get("Authorization");
  const apikey = Deno.env.get("SUPABASE_ANON_KEY") ?? req.headers.get("apikey");
  if (!authorization || !apikey) return false;

  const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/is_app_owner`, {
    method: "POST",
    headers: { apikey, Authorization: authorization, "Content-Type": "application/json" },
    body: "{}",
  });
  if (!res.ok) {
    await res.body?.cancel();
    return false;
  }
  return (await res.json()) === true;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (!(await callerIsOwner(req))) {
    return new Response(JSON.stringify({ error: "Innskráning vantar." }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { notes } = await req.json();
    if (!notes || typeof notes !== "string" || !notes.trim()) {
      return new Response(JSON.stringify({ error: "Notes are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `Þú ert aðstoðarmaður sem tekur saman símtalsathugasemdir á íslensku.
Endurskrifaðu athugasemdirnar á faglegan hátt með punktalista (bullet points).
Haltu öllum lykilupplýsingum en orðaðu á skýran og faglegan hátt.
Svaraðu AÐEINS með samantektinni, ekkert annað. Notaðu • fyrir punkta.`,
          },
          {
            role: "user",
            content: notes,
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Of margar beiðnir, reyndu aftur síðar." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Greiðslu krafist, bættu við inneign." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI villa" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content || "";

    return new Response(JSON.stringify({ summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("summarize-call error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
