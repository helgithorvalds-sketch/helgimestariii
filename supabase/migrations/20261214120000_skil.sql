-- Skil: vsk, laun og árleg skattskil með samþykki.

CREATE TABLE public.skil_reglur (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tegund text NOT NULL,
  lykill text NOT NULL,
  gildi jsonb NOT NULL,
  gildir_fra date NOT NULL,
  gildir_til date,
  heimild text NOT NULL,
  UNIQUE (lykill, gildir_fra)
);

CREATE TABLE public.skil (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tegund text NOT NULL CHECK (tegund IN ('vsk','laun','launamidar','skattframtal','arsreikningur')),
  timabil_fra date NOT NULL,
  timabil_til date NOT NULL,
  eindagi date NOT NULL,
  stada text NOT NULL DEFAULT 'oklarad' CHECK (stada IN ('oklarad','tilbuid','samthykkt','skilad')),
  tolur jsonb NOT NULL DEFAULT '{}'::jsonb,
  fravik jsonb NOT NULL DEFAULT '[]'::jsonb,
  samthykkt_at timestamptz,
  samthykktar_tolur jsonb,
  skilad_at timestamptz,
  athugasemd text,
  aminning_7_send_at timestamptz,
  aminning_2_send_at timestamptz,
  aminning_yfir_send_dags date,
  sidast_uppfaert timestamptz,
  sync_villa text,
  UNIQUE (tegund, timabil_fra, timabil_til),
  -- Ekkert telst samþykkt eða skilað nema samþykki sé skráð.
  CONSTRAINT skil_samthykki_krafist CHECK (stada NOT IN ('samthykkt','skilad') OR samthykkt_at IS NOT NULL),
  CONSTRAINT skil_skilad_dags CHECK (stada <> 'skilad' OR skilad_at IS NOT NULL)
);

CREATE TABLE public.skil_stillingar (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  rekstrarform text NOT NULL DEFAULT 'ehf' CHECK (rekstrarform IN ('ehf','einstaklingur')),
  vsk_tidni text NOT NULL DEFAULT 'tveggja_manada' CHECK (vsk_tidni IN ('tveggja_manada','arsskil')),
  greidir_laun boolean NOT NULL DEFAULT false,
  manadarlaun integer CHECK (manadarlaun IS NULL OR manadarlaun >= 0),
  netfang text
);

ALTER TABLE public.skil_reglur ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skil ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skil_stillingar ENABLE ROW LEVEL SECURITY;

-- Fjárhagsgögn: aðeins eigandi appsins. Bakgrunnsverkin nota service role og fara framhjá RLS.
CREATE POLICY "Owner reads skil_reglur" ON public.skil_reglur FOR SELECT TO authenticated USING (public.is_app_owner());
CREATE POLICY "Owner reads skil" ON public.skil FOR SELECT TO authenticated USING (public.is_app_owner());
CREATE POLICY "Owner updates skil" ON public.skil FOR UPDATE TO authenticated USING (public.is_app_owner()) WITH CHECK (public.is_app_owner());
CREATE POLICY "Owner reads skil_stillingar" ON public.skil_stillingar FOR SELECT TO authenticated USING (public.is_app_owner());
CREATE POLICY "Owner updates skil_stillingar" ON public.skil_stillingar FOR UPDATE TO authenticated USING (public.is_app_owner()) WITH CHECK (public.is_app_owner());

INSERT INTO public.skil_stillingar (id) VALUES (1);

-- Reglur 2026. Hver regla vísar í heimild. Reglur fyrir 2027 bætast við þegar Skatturinn birtir þær.
INSERT INTO public.skil_reglur (tegund, lykill, gildi, gildir_fra, gildir_til, heimild) VALUES
('vsk', 'vsk_gjalddagi', '{"dagur":5,"manudir_eftir":2}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/atvinnurekstur/virdisaukaskattur/uppgjor-og-skil/'),
('vsk', 'vsk_arsskil', '{"mork":4000000,"manudur":2,"dagur":5}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/atvinnurekstur/virdisaukaskattur/uppgjor-og-skil/'),
('vsk', 'vsk_threp', '{"almennt":0.24,"laegra":0.11}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/atvinnurekstur/virdisaukaskattur/uppgjor-og-skil/'),
('laun', 'laun_eindagi', '{"dagur":15,"manudir_eftir":1}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/um-rsk/skattadagatal/2026/'),
('laun', 'stadgreidsla', '{"threp":[{"ad":498122,"hlutfall":0.3149},{"ad":1398450,"hlutfall":0.3799},{"ad":null,"hlutfall":0.4629}],"personuafslattur":72492}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/um-rsk/frettir-og-tilkynningar/skatthlutfall-skattthrep-og-personuafslattur-arsins-2026'),
('laun', 'tryggingagjald', '{"hlutfall":0.0635}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/media/2026/rsk_0601_1_2026.is.pdf'),
-- Lög tryggja 15,5% lágmark samtals; skiptingin 4% / 11,5% er samkvæmt almennum kjarasamningum.
('laun', 'lifeyrir', '{"launthegi":0.04,"launagreidandi":0.115}', '2026-01-01', '2026-12-31',
 'https://www.althingi.is/lagas/nuna/1997129.html'),
-- Dagsetningar eru þær sem giltu 2026 fyrir rekstrarárið 2025; notaðar sem áætlun fyrir rekstrarárið 2026.
('arlegt', 'arlegt', '{"aaetlad":true,"launamidar":{"manudur":1,"dagur":20},"skattframtal":{"manudur":5,"dagur":31},"arsreikningur":{"manudur":8,"dagur":31}}', '2026-01-01', '2026-12-31',
 'https://www.skatturinn.is/um-rsk/skattadagatal/2026/');
