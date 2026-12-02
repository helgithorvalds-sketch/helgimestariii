import { FormEvent, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/assets/logo.png";

const MIN_LENGTH = 8;

/** Shown after an emailed reset link, or on first sign-in with a temporary password. */
export default function SetPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < MIN_LENGTH) {
      setError(`Lykilorðið þarf að vera að minnsta kosti ${MIN_LENGTH} stafir.`);
      return;
    }
    if (password !== repeat) {
      setError("Lykilorðin stemma ekki.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({
      password,
      data: { must_set_password: false },
    });
    setBusy(false);
    if (updateError) {
      setError(
        updateError.code === "same_password"
          ? "Veldu annað lykilorð en það sem þú notaðir áður."
          : updateError.code === "weak_password"
            ? "Lykilorðið er of veikt. Veldu lengra eða óvenjulegra lykilorð."
            : "Ekki tókst að vista lykilorðið. Reyndu aftur eftir smástund.",
      );
      return;
    }
    onDone();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-xl border bg-card p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <img src={logo} alt="" className="h-14 w-14 rounded-xl shadow-sm" />
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Veldu nýtt lykilorð</h1>
          <p className="text-sm text-muted-foreground">Þú notar það næst þegar þú skráir þig inn.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-password">Nýtt lykilorð</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="repeat-password">Endurtaktu lykilorðið</Label>
            <Input
              id="repeat-password"
              type="password"
              autoComplete="new-password"
              required
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Augnablik..." : "Vista lykilorð"}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => supabase.auth.signOut({ scope: "local" })}
          className="mt-4 w-full text-center text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          Skrá út
        </button>
      </div>
    </div>
  );
}
