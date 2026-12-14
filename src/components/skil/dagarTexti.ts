import type { SkilRod } from "@/services/skilService";
import { dagarMilli } from "../../../supabase/functions/_shared/skil/dagar.ts";
import { dagsetning } from "../../../supabase/functions/_shared/skil/texti.ts";

export function dagarTexti(skil: SkilRod, idag: string): { texti: string; bratt: boolean } {
  if (skil.stada === "skilad") {
    return { texti: skil.skilad_at ? `Skilað ${dagsetning(skil.skilad_at.slice(0, 10))}` : "Skilað", bratt: false };
  }
  const eftir = dagarMilli(idag, skil.eindagi);
  if (eftir < 0) return { texti: `Komið fram yfir eindaga (${dagsetning(skil.eindagi)})`, bratt: true };
  if (eftir === 0) return { texti: "Eindagi er í dag", bratt: true };
  if (eftir === 1) return { texti: "1 dagur eftir", bratt: true };
  return { texti: `${eftir} dagar eftir · eindagi ${dagsetning(skil.eindagi)}`, bratt: eftir <= 2 };
}
