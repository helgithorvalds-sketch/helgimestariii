import { FormEvent, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { emailLinkFailed } from "@/hooks/useSession";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logo from "@/assets/logo.png";

type Message = { kind: "error" | "info"; text: string };

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(
    emailLinkFailed
      ? { kind: "error", text: "Hlekkurinn er útrunninn eða hefur þegar verið notaður. Biddu um nýjan." }
      : null,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (!error) return; // AuthGate swaps this screen for the app.
    setMessage({
      kind: "error",
      text:
        error.code === "invalid_credentials"
          ? "Rangt netfang eða lykilorð."
          : "Innskráning tókst ekki. Reyndu aftur eftir smástund.",
    });
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setMessage({ kind: "error", text: "Sláðu inn netfangið þitt fyrst." });
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    setBusy(false);
    setMessage(
      error
        ? { kind: "error", text: "Ekki tókst að senda póstinn. Reyndu aftur eftir smástund." }
        : // Same answer whether or not the address has an account, so it reveals nothing.
          { kind: "info", text: "Ef netfangið er skráð færðu tölvupóst með hlekk til að velja nýtt lykilorð." },
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-xl border bg-card p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <img src={logo} alt="" className="h-14 w-14 rounded-xl shadow-sm" />
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">Verkefnastjórnun</h1>
          <p className="text-sm text-muted-foreground">Skráðu þig inn til að halda áfram.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Netfang</Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Lykilorð</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={message.kind === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
            >
              {message.text}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Augnablik..." : "Skrá inn"}
          </Button>
        </form>

        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={busy}
          className="mt-4 w-full text-center text-sm text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          Gleymt lykilorð?
        </button>
      </div>
    </div>
  );
}
