-- Tímaáætlun fyrir Skil. Krefst leyndarmálsins 'skil_cron_secret' í Vault (sama gildi og SKIL_CRON_SECRET
-- hjá föllunum). Án þess svara föllin 401 og ekkert gerist.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

CREATE OR REPLACE FUNCTION public.skil_kalla(fall text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  leyndo text;
BEGIN
  SELECT decrypted_secret INTO leyndo FROM vault.decrypted_secrets WHERE name = 'skil_cron_secret';
  IF leyndo IS NULL THEN
    RAISE WARNING 'skil_cron_secret vantar í Vault';
    RETURN;
  END IF;
  PERFORM net.http_post(
    url := 'https://qkgwyewjpwsehuwnpcje.supabase.co/functions/v1/' || fall,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-skil-secret', leyndo),
    body := '{}'::jsonb
  );
END;
$$;

REVOKE ALL ON FUNCTION public.skil_kalla(text) FROM PUBLIC, anon, authenticated;

-- Ísland er á UTC allt árið: tölur uppfærðar kl. 06:00, áminningar sendar kl. 08:00.
SELECT cron.schedule('skil-sync-daglega', '0 6 * * *', $$SELECT public.skil_kalla('skil-sync')$$);
SELECT cron.schedule('skil-aminning-daglega', '0 8 * * *', $$SELECT public.skil_kalla('skil-aminning')$$);
