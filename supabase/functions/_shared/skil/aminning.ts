import { dagarMilli } from "./dagar.ts";
import type { SkilRod } from "./sync.ts";
import { adalUpphaed, dagsetning, HEITI_STODU, HEITI_TALNA, heitiSkila, kronur, upphaedTexti } from "./texti.ts";

export type AminningarTegund = 7 | 2 | "yfir";
export type Aminning = { skil: SkilRod; tegund: AminningarTegund };

/** Hvaða áminningar á að senda í dag. Hver áminning fer mest einu sinni; yfir eindaga einu sinni á dag. */
export function aminningarIDag(idag: string, skil: SkilRod[]): Aminning[] {
  const ut: Aminning[] = [];
  for (const s of skil) {
    if (s.stada === "skilad") continue;
    const eftir = dagarMilli(idag, s.eindagi);
    if (eftir < 0) {
      if (s.aminning_yfir_send_dags !== idag) ut.push({ skil: s, tegund: "yfir" });
    } else if (eftir <= 2) {
      if (!s.aminning_2_send_at) ut.push({ skil: s, tegund: 2 });
    } else if (eftir <= 7) {
      if (!s.aminning_7_send_at) ut.push({ skil: s, tegund: 7 });
    }
  }
  return ut;
}

export function merkjaSenda(tegund: AminningarTegund, nu: string): Partial<SkilRod> {
  if (tegund === 7) return { aminning_7_send_at: nu };
  if (tegund === 2) return { aminning_2_send_at: nu };
  return { aminning_yfir_send_dags: nu.slice(0, 10) };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function aminningarTexti(a: Aminning, slod: string): { subject: string; html: string } {
  const s = a.skil;
  const upphaed = adalUpphaed(s);
  const grunnur = upphaed === null
    ? `${heitiSkila(s)}, eindagi ${dagsetning(s.eindagi)}`
    : `${heitiSkila(s)}: ${upphaedTexti(upphaed)}, eindagi ${dagsetning(s.eindagi)}`;
  const subject = a.tegund === "yfir" ? `Komið fram yfir eindaga: ${grunnur}` : grunnur;

  const naesta = s.stada === "samthykkt"
    ? "Þú hefur samþykkt tölurnar. Það á eftir að skila og merkja sem skilað."
    : s.stada === "tilbuid"
    ? "Tölurnar eru tilbúnar og bíða eftir að þú samþykkir þær."
    : "Skilin eru ekki tilbúin enn. Opnaðu síðuna til að sjá hvað vantar áður en þú samþykkir.";

  const linur = Object.entries(s.tolur)
    .filter(([k]) => k in HEITI_TALNA)
    .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0">${esc(HEITI_TALNA[k])}</td><td style="padding:4px 0;text-align:right">${kronur(v)}</td></tr>`)
    .join("");
  const fravik = s.fravik.length
    ? `<p><strong>Athugaðu:</strong></p><ul>${s.fravik.map((f) => `<li>${esc(f.lysing)}</li>`).join("")}</ul>`
    : "";

  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">
<p><strong>${esc(subject)}</strong></p>
<p>Staða: ${esc(HEITI_STODU[s.stada] ?? s.stada)}. ${naesta}</p>
${linur ? `<table style="border-collapse:collapse">${linur}</table>` : ""}
${fravik}
${slod ? `<p><a href="${esc(slod)}">Opna Skil</a></p>` : "<p>Opnaðu síðuna Skil í appinu til að fara yfir og samþykkja.</p>"}
<p style="color:#666;font-size:13px">Ekkert er sent til Skattsins nema þú skilir því sjálfur.</p>
</div>`;
  return { subject, html };
}
