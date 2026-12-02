import type { ReactNode } from "react";
import { useSession } from "@/hooks/useSession";
import SignIn from "@/pages/SignIn";
import SetPassword from "@/pages/SetPassword";

/** Renders the app only for a signed-in user; everyone else gets the sign-in screen. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { session, recovering, doneRecovering } = useSession();

  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        Hleð...
      </div>
    );
  }

  if (!session) return <SignIn />;

  // A temporary password handed out when the account was created must be replaced first.
  const mustSetPassword = session.user.user_metadata?.must_set_password === true;
  if (recovering || mustSetPassword) return <SetPassword onDone={doneRecovering} />;

  return <>{children}</>;
}
