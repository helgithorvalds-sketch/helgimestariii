import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Settings } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.png";
import { SkilSpjald } from "@/components/skil/SkilSpjald";
import { SkilSmaatridi } from "@/components/skil/SkilSmaatridi";
import {
  afturkalla, heilsa, merkjaSkilad, saekjaSkil, saekjaStillingar, samthykkja, sidastaRegluar, vistaAthugasemd, vistaStillingar,
  type SkilRod, type SkilStillingar,
} from "@/services/skilService";
import { baetaVidDogum } from "../../supabase/functions/_shared/skil/dagar.ts";

const idagIslandi = () => new Date().toISOString().slice(0, 10);

export default function Skil() {
  const navigate = useNavigate();
  const [skil, setSkil] = useState<SkilRod[]>([]);
  const [stillingar, setStillingar] = useState<SkilStillingar | null>(null);
  const [regluLok, setRegluLok] = useState<string | null>(null);
  const [hled, setHled] = useState(true);
  const [villa, setVilla] = useState<string | null>(null);
  const [opid, setOpid] = useState<string | null>(null);
  const [synaStillingar, setSynaStillingar] = useState(false);
  const idag = idagIslandi();

  const hlada = useCallback(async () => {
    try {
      const [s, st, r] = await Promise.all([saekjaSkil(), saekjaStillingar(), sidastaRegluar()]);
      setSkil(s);
      setStillingar(st);
      setRegluLok(r);
      setVilla(null);
    } catch (e) {
      setVilla(e instanceof Error ? e.message : "Óþekkt villa");
    } finally {
      setHled(false);
    }
  }, []);

  useEffect(() => { hlada(); }, [hlada]);

  const framkvaema = async (adgerd: () => Promise<void>, tokst: string) => {
    try {
      await adgerd();
      toast.success(tokst);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Aðgerð mistókst");
    }
    await hlada();
  };

  const framundan = skil.filter((s) => s.stada !== "skilad");
  const saga = skil.filter((s) => s.stada === "skilad").reverse();
  const valid = skil.find((s) => s.id === opid) ?? null;
  const bidur = framundan.filter((s) => s.stada === "tilbuid").length;
  const reglurVantar = regluLok !== null && baetaVidDogum(idag, 45) > regluLok;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-4 py-6 shadow-sm sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Logo" className="h-14 w-14 cursor-pointer rounded-xl shadow-sm" onClick={() => navigate("/")} />
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Skil</h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {bidur > 0 ? `${bidur} bíða eftir samþykki` : "Ekkert bíður eftir samþykki"}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => setSynaStillingar((x) => !x)} aria-label="Stillingar" aria-expanded={synaStillingar}>
              <Settings className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => navigate("/")} className="gap-2">
              <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Til baka</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-6 sm:px-6">
        {synaStillingar && stillingar && (
          <Stillingar
            upphaf={stillingar}
            onVista={(s) => framkvaema(() => vistaStillingar(s), "Stillingar vistaðar. Skilin uppfærast í næstu daglegu keyrslu.")}
          />
        )}

        {villa && (
          <p className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            Ekki tókst að sækja skil: {villa}
          </p>
        )}
        {!hled && !villa && heilsa(skil, stillingar, new Date().toISOString()).map((v) => (
          <p key={v} className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{v}</p>
        ))}
        {reglurVantar && (
          <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            Reglur og prósentur ná aðeins til {regluLok!.slice(0, 4)}. Skil fyrir næsta ár birtast ekki fyrr en nýjum reglum frá Skattinum hefur verið bætt við.
          </p>
        )}

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-foreground">Framundan</h2>
          {hled ? (
            <p className="py-6 text-center text-muted-foreground">Hleð...</p>
          ) : framundan.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Engin skil framundan. Skil birtast hér eftir næstu daglegu keyrslu.
            </p>
          ) : (
            framundan.map((s) => <SkilSpjald key={s.id} skil={s} idag={idag} onOpna={() => setOpid(s.id)} />)
          )}
        </section>

        {saga.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-foreground">Saga</h2>
            {saga.map((s) => <SkilSpjald key={s.id} skil={s} idag={idag} onOpna={() => setOpid(s.id)} />)}
          </section>
        )}

        <p className="text-xs text-muted-foreground">
          Ekkert er sent til Skattsins héðan. Þú skilar sjálfur eftir að hafa samþykkt tölurnar.
        </p>
      </main>

      {valid && (
        <SkilSmaatridi
          key={valid.id + valid.stada}
          skil={valid}
          idag={idag}
          onLoka={() => setOpid(null)}
          onSamthykkja={(tolur) => framkvaema(() => samthykkja(valid.id, tolur), "Samþykkt")}
          onSkilad={() => framkvaema(() => merkjaSkilad(valid.id), "Merkt sem skilað")}
          onAfturkalla={() => framkvaema(() => afturkalla(valid.id), "Samþykki afturkallað")}
          onAthugasemd={(t) => framkvaema(() => vistaAthugasemd(valid.id, t), "Athugasemd vistuð")}
        />
      )}
    </div>
  );
}

function Stillingar({ upphaf, onVista }: { upphaf: SkilStillingar; onVista: (s: SkilStillingar) => void }) {
  const [s, setS] = useState<SkilStillingar>(upphaf);
  const reitur = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
  return (
    <section className="space-y-4 rounded-lg border bg-card p-4 shadow-sm">
      <h2 className="text-lg font-bold text-foreground">Stillingar</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium text-foreground">
          Rekstrarform
          <select className={reitur} value={s.rekstrarform} onChange={(e) => setS({ ...s, rekstrarform: e.target.value as SkilStillingar["rekstrarform"] })}>
            <option value="ehf">Einkahlutafélag (ehf.)</option>
            <option value="einstaklingur">Rekstur á eigin kennitölu</option>
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-medium text-foreground">
          Vsk-skil
          <select className={reitur} value={s.vsk_tidni} onChange={(e) => setS({ ...s, vsk_tidni: e.target.value as SkilStillingar["vsk_tidni"] })}>
            <option value="tveggja_manada">Á tveggja mánaða fresti</option>
            <option value="arsskil">Ársskil</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-foreground sm:col-span-2">
          <input type="checkbox" className="h-4 w-4" checked={s.greidir_laun} onChange={(e) => setS({ ...s, greidir_laun: e.target.checked })} />
          Félagið greiðir laun
        </label>
        {s.greidir_laun && (
          <label className="space-y-1.5 text-sm font-medium text-foreground">
            Mánaðarlaun (brúttó, kr.)
            <Input
              type="number" min={0} step={1000} inputMode="numeric"
              value={s.manadarlaun ?? ""}
              onChange={(e) => setS({ ...s, manadarlaun: e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))) })}
            />
          </label>
        )}
        <label className="space-y-1.5 text-sm font-medium text-foreground">
          Netfang fyrir áminningar
          <Input type="email" value={s.netfang ?? ""} onChange={(e) => setS({ ...s, netfang: e.target.value.trim() || null })} />
        </label>
      </div>
      <Button onClick={() => onVista(s)}>Vista stillingar</Button>
    </section>
  );
}
