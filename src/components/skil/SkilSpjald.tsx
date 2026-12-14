import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import type { SkilRod } from "@/services/skilService";
import { dagarTexti } from "./dagarTexti";
import { adalUpphaed, HEITI_STODU, heitiSkila, upphaedTexti } from "../../../supabase/functions/_shared/skil/texti.ts";

const LITUR_STODU: Record<string, string> = {
  oklarad: "bg-muted text-muted-foreground",
  tilbuid: "bg-amber-100 text-amber-900",
  samthykkt: "bg-blue-100 text-blue-900",
  skilad: "bg-emerald-100 text-emerald-900",
};

export function SkilSpjald({ skil, idag, onOpna }: { skil: SkilRod; idag: string; onOpna: () => void }) {
  const upphaed = adalUpphaed(skil);
  const { texti, bratt } = dagarTexti(skil, idag);
  return (
    <button
      type="button"
      onClick={onOpna}
      className={cn(
        "w-full text-left rounded-lg border bg-card px-4 py-3 shadow-sm transition-colors hover:bg-accent/50",
        "flex items-center gap-3",
        bratt && "border-destructive/60",
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-foreground">{heitiSkila(skil)}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", LITUR_STODU[skil.stada])}>
            {HEITI_STODU[skil.stada] ?? skil.stada}
          </span>
          {skil.fravik.length > 0 && skil.stada !== "skilad" && (
            <span className="text-xs text-amber-700">{skil.fravik.length} {skil.fravik.length === 1 ? "ábending" : "ábendingar"}</span>
          )}
        </div>
        <p className={cn("mt-0.5 text-sm", bratt ? "font-semibold text-destructive" : "text-muted-foreground")}>{texti}</p>
      </div>
      {upphaed !== null && <span className="shrink-0 font-semibold tabular-nums text-foreground">{upphaedTexti(upphaed)}</span>}
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </button>
  );
}
