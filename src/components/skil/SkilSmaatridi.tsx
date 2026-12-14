import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, ExternalLink, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SkilRod } from "@/services/skilService";
import { dagarTexti } from "./dagarTexti";
import { HEITI_STODU, HEITI_TALNA, heitiSkila, kronur } from "../../../supabase/functions/_shared/skil/texti.ts";

// Frávik sem benda til rangra talna: fara þarf yfir þau áður en hægt er að samþykkja.
const ALVARLEG = new Set(["utskattur_stemmir_ekki", "breytt_eftir_samthykki", "innskattur_ostadfestur"]);
const ARLEG = new Set(["launamidar", "skattframtal", "arsreikningur"]);
const FEITLETRAD = new Set(["til_greidslu", "samtals_til_skattsins"]);

const LEIDBEINING: Record<string, string> = {
  vsk: "Vsk-skýrslunni er skilað í Payday (eða á þjónustuvef Skattsins) og greidd sama dag.",
  laun: "Launakeyrslan er gerð í Payday, sem sendir skilagreinar til Skattsins og lífeyrissjóðs.",
  launamidar: "Launamiðum er skilað á þjónustuvef Skattsins.",
  skattframtal: "Bókarinn gengur frá skattframtali félagsins. Merktu sem skilað þegar hann staðfestir.",
  arsreikningur: "Bókarinn skilar ársreikningi til ársreikningaskrár. Merktu sem skilað þegar hann staðfestir.",
};

type Props = {
  skil: SkilRod;
  idag: string;
  /** Fær tölurnar sem voru á skjánum, svo ekkert sé samþykkt óséð. */
  onSamthykkja: (syndarTolur: Record<string, number>) => void;
  onSkilad: () => void;
  onAfturkalla: () => void;
  onAthugasemd: (texti: string) => void;
  onLoka: () => void;
};

export function SkilSmaatridi({ skil, idag, onSamthykkja, onSkilad, onAfturkalla, onAthugasemd, onLoka }: Props) {
  const [yfirfarid, setYfirfarid] = useState(false);
  const [athugasemd, setAthugasemd] = useState(skil.athugasemd ?? "");

  useEffect(() => {
    const aLykli = (e: KeyboardEvent) => e.key === "Escape" && onLoka();
    document.addEventListener("keydown", aLykli);
    return () => document.removeEventListener("keydown", aLykli);
  }, [onLoka]);

  const tolur = Object.entries(skil.tolur).filter(([k]) => k in HEITI_TALNA);
  const tharfYfirferd = skil.fravik.some((f) => ALVARLEG.has(f.kodi));
  const { texti: dagar, bratt } = dagarTexti(skil, idag);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 p-3 backdrop-blur-sm sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onLoka()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skil-titill"
        className="max-h-[90dvh] w-full max-w-lg space-y-5 overflow-y-auto rounded-lg border bg-card p-4 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="skil-titill" className="text-xl font-bold text-foreground">{heitiSkila(skil)}</h2>
            <p className={cn("mt-0.5 text-sm", bratt ? "font-semibold text-destructive" : "text-muted-foreground")}>
              {HEITI_STODU[skil.stada] ?? skil.stada} · {dagar}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onLoka} aria-label="Loka">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {skil.sync_villa && (
          <p className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            Ekki tókst að uppfæra tölur úr Payday síðast, svo þær gætu verið úreltar. ({skil.sync_villa})
          </p>
        )}

        {tolur.length > 0 ? (
          <div>
            {skil.stada === "samthykkt" && (
              <p className="mb-2 text-sm font-medium text-foreground">Þessar tölur eiga að standa í skýrslunni</p>
            )}
            {skil.stada === "skilad" && <p className="mb-2 text-sm font-medium text-foreground">Tölurnar sem var skilað</p>}
            <table className="w-full text-sm">
              <tbody>
                {tolur.map(([k, v]) => (
                  <tr key={k} className={cn("border-b last:border-0", FEITLETRAD.has(k) && "font-semibold")}>
                    <td className="py-1.5 pr-4 text-foreground">{HEITI_TALNA[k]}</td>
                    <td className="py-1.5 text-right tabular-nums text-foreground">{kronur(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {skil.stada === "oklarad" && skil.tegund === "vsk" && (
              <p className="mt-2 text-xs text-muted-foreground">Tímabilinu er ekki lokið. Þetta er staðan hingað til.</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Engar tölur fylgja þessum skilum.</p>
        )}

        {skil.fravik.length > 0 && (
          <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <AlertTriangle className="h-4 w-4" aria-hidden /> Athugaðu
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-amber-900">
              {skil.fravik.map((f, i) => <li key={i}>{f.lysing}</li>)}
            </ul>
            {tharfYfirferd && skil.stada === "tilbuid" && (
              <label className="flex items-center gap-2 pt-1 text-sm font-medium text-amber-900">
                <input type="checkbox" checked={yfirfarid} onChange={(e) => setYfirfarid(e.target.checked)} className="h-4 w-4" />
                Ég hef farið yfir frávikin
              </label>
            )}
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          {LEIDBEINING[skil.tegund]}
          {ARLEG.has(skil.tegund) && " Dagsetningin er áætluð út frá skattadagatali síðasta árs; staðfestu hana hjá bókaranum."}
        </p>

        <div className="space-y-1.5">
          <label htmlFor="skil-athugasemd" className="text-sm font-medium text-foreground">Athugasemd</label>
          <Textarea
            id="skil-athugasemd"
            value={athugasemd}
            onChange={(e) => setAthugasemd(e.target.value)}
            onBlur={() => athugasemd !== (skil.athugasemd ?? "") && onAthugasemd(athugasemd)}
            rows={2}
            placeholder="T.d. bíð eftir kvittun frá birgja"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {skil.stada === "oklarad" && (
            <p className="text-sm text-muted-foreground">Hægt verður að samþykkja þegar tölurnar eru tilbúnar.</p>
          )}
          {skil.stada === "tilbuid" && (
            <Button onClick={() => onSamthykkja(skil.tolur)} disabled={tharfYfirferd && !yfirfarid}>Samþykkja</Button>
          )}
          {skil.stada === "samthykkt" && (
            <>
              <Button onClick={onSkilad}>Merkja sem skilað</Button>
              <Button variant="outline" asChild>
                <a href="https://payday.is" target="_blank" rel="noreferrer" className="gap-2">
                  Opna Payday <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </Button>
              <Button variant="ghost" onClick={onAfturkalla}>Afturkalla samþykki</Button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
