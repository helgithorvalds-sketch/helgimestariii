import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// Read at module load: the Supabase client strips the tokens from the address bar
// once it has processed an emailed link, so this is the only moment they are visible.
const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
const arrivedViaRecoveryLink = hashParams.get("type") === "recovery";
/** Set when an emailed link was expired or already used. */
export const emailLinkFailed = hashParams.has("error_description");

/**
 * The current sign-in state.
 * `session` is `undefined` until the stored session has been read, then a session or `null`.
 * `recovering` is true when the user arrived through a "choose a new password" link.
 */
export function useSession() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [recovering, setRecovering] = useState(arrivedViaRecoveryLink);

  useEffect(() => {
    // Fires once with the stored session (INITIAL_SESSION) and again on every change.
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === "PASSWORD_RECOVERY") setRecovering(true);
      if (event === "SIGNED_OUT") setRecovering(false);
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, recovering, doneRecovering: () => setRecovering(false) };
}
