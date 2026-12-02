-- Föllin sem vefurinn kallar á. Þau keyra með réttindum eigandans (security definer)
-- og eru eina leiðin að töflunum. Hvert fall sem snertir gögn fyrirtækis tekur lykil
-- þess og sér bara það sem það fyrirtæki má sjá: aldrei nöfn annarra.
--
-- Tvenns konar boð:
--   * Flokkaboð: einkaréttur í einum flokki (einni síðu).
--   * Kaflaboð:  ein síða og einkaréttur í öllum flokkum kafla. Það stendur á meðan það er jafnt
--                eða hærra en samanlögð hæstu boð í flokka kaflans. Á meðan gilda flokkaboðin ekki.

-- ───────────────────────── Innri hjálparföll ─────────────────────────

create or replace function uppbod._villa(p_kodi text, p_detail text default null) returns void
language plpgsql volatile set search_path = '' as $$
begin
  raise exception 'UPPBOD:%', p_kodi using errcode = 'P0001', detail = coalesce(p_detail, '');
end $$;

-- Námundar upp í næstu 2.500 kr.
create or replace function uppbod._upp(p numeric) returns integer
language sql immutable set search_path = '' as $$
  select (ceil(p / 2500) * 2500)::integer
$$;

create or replace function uppbod._nyr_lykill() returns text
language sql volatile set search_path = '' as $$
  select replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
$$;

-- Átta stafa kóði án 0, 1, I, L og O. Notar bara þau bæti í UUID sem eru alveg handahófskennd.
create or replace function uppbod._nyr_kodi() returns text
language plpgsql volatile set search_path = '' as $$
declare
  a constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  ix constant int[] := array[0, 1, 2, 3, 4, 5, 9, 10];
  b bytea; v text; i int;
begin
  loop
    b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    v := '';
    foreach i in array ix loop
      v := v || substr(a, 1 + (get_byte(b, i) % 31), 1);
    end loop;
    exit when not exists (select 1 from uppbod.fyrirtaeki where kodi = v);
  end loop;
  return v;
end $$;

create or replace function uppbod._fyrirtaeki(p_lykill text) returns uppbod.fyrirtaeki
language plpgsql stable set search_path = '' as $$
declare f uppbod.fyrirtaeki;
begin
  if p_lykill is null or length(p_lykill) < 40 then perform uppbod._villa('olykill'); end if;
  select * into f from uppbod.fyrirtaeki where lykill = p_lykill and virkt;
  if not found then perform uppbod._villa('olykill'); end if;
  return f;
end $$;

create or replace function uppbod._stjorn(p_lykill text) returns void
language plpgsql stable set search_path = '' as $$
begin
  if p_lykill is null or not exists (select 1 from uppbod.stilling where stjorn_lykill = p_lykill) then
    perform uppbod._villa('olykill');
  end if;
end $$;

-- Fasi uppboðsins á tilteknum tíma. p_framlengt er framlenging eins kafla, ef einhver.
create or replace function uppbod._fasi(p_nu timestamptz, s uppbod.stilling, p_framlengt timestamptz) returns text
language sql immutable set search_path = '' as $$
  select case
    when p_nu < s.verd_birtast then 'forskodun'
    when p_nu < s.verd_hverfa  then 'opid'
    when p_nu < s.verd_aftur   then 'lokad'
    when p_nu < greatest(s.lokar, coalesce(p_framlengt, s.lokar)) then 'lokasprettur'
    else 'buid'
  end
$$;

-- Staða eins kafla:
--   byrjunarverd  lægsta kaflaboð áður en nokkuð er boðið (sett á hvern kafla)
--   flokkabod     samanlögð hæstu boð í flokkana (0 þar sem ekkert boð er)
--   toppur        hæsta kaflaboð og hver á það
--   kaflaverd     það sem kostar núna að taka kaflann: byrjunarverðið, en aldrei minna en
--                 flokkaboðin samanlagt að viðbættri lágmarkshækkun
--   heldur        satt ef kaflaboðið stendur (jafnt eða hærra en flokkaboðin samanlagt)
create or replace function uppbod._kaflastada(
  p_kafli int,
  out byrjunarverd int, out flokkabod int,
  out toppur int, out toppur_f uuid, out kaflaverd int, out heldur boolean)
language plpgsql stable set search_path = '' as $$
declare v_skref int;
begin
  select k.byrjunarverd into byrjunarverd from uppbod.kafli k where k.rod = p_kafli;
  select lagmarks_haekkun into v_skref from uppbod.stilling;
  select coalesce(sum(coalesce(t.upphaed, 0)), 0) into flokkabod
  from uppbod.flokkur fl
  left join lateral (select max(b.upphaed) as upphaed from uppbod.bod b where b.flokkur_id = fl.id) t on true
  where fl.kafli_rod = p_kafli;

  kaflaverd := greatest(byrjunarverd, flokkabod + v_skref);
  select kb.upphaed, kb.fyrirtaeki_id into toppur, toppur_f from uppbod.kaflabod kb
   where kb.kafli_rod = p_kafli order by kb.upphaed desc, kb.created_at, kb.id limit 1;
  heldur := toppur is not null and toppur >= flokkabod;
end $$;

-- Allt sem eitt fyrirtæki má sjá. Verð og staða eru falin í forskoðun og lokuðum fasa.
create or replace function uppbod._stada(p_f uppbod.fyrirtaeki) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  s uppbod.stilling;
  v_nu timestamptz := clock_timestamp();
  v_flokkar jsonb;
  v_kaflar jsonb;
begin
  select * into strict s from uppbod.stilling;

  -- Kaflarnir
  select coalesce(jsonb_agg(r.j order by r.rod), '[]'::jsonb) into v_kaflar
  from (
    select k.rod,
      jsonb_build_object(
        'rod', k.rod,
        'nafn', k.nafn,
        'heild', k.heild,
        'fjoldi', (select count(*) from uppbod.flokkur fl where fl.kafli_rod = k.rod),
        'fasi', c.fasi,
        'lokar', greatest(s.lokar, coalesce(k.lokar_framlengt, s.lokar)),
        'byrjunarverd', case when c.fasi <> 'forskodun' then st.byrjunarverd end,
        'kaflaverd', case when c.synilegt and k.heild then st.kaflaverd end,
        'haesta', case when c.synilegt then st.toppur end,
        'flokkabod', case when c.synilegt then st.flokkabod end,
        'heldur', case when c.synilegt then st.heldur end,
        'mitt', mk.mitt,
        'stada', case
          when not c.synilegt or mk.mitt is null then null
          when st.heldur and st.toppur_f = p_f.id then 'leidir'
          else 'undir' end,
        'lagmark', case
          when not k.heild or c.fasi in ('forskodun', 'buid') then null
          when c.fasi = 'lokad' then greatest(st.byrjunarverd, coalesce(mk.mitt + s.lagmarks_haekkun, 0))
          when st.heldur and st.toppur_f = p_f.id then st.toppur + s.lagmarks_haekkun
          else greatest(st.kaflaverd, coalesce(st.toppur + s.lagmarks_haekkun, 0)) end,
        'saga', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'upphaed', b.upphaed, 'timi', b.created_at,
                   'eg', b.fyrirtaeki_id = p_f.id, 'bjodandi', n.nr) order by b.id desc)
          from (
            select * from uppbod.kaflabod b0
            where b0.kafli_rod = k.rod
              and (c.synilegt or (c.fasi = 'lokad' and b0.fyrirtaeki_id = p_f.id))
            order by b0.id desc limit 15
          ) b
          join (
            select q.fyrirtaeki_id, row_number() over (order by q.fyrst) as nr
            from (select b1.fyrirtaeki_id, min(b1.id) as fyrst from uppbod.kaflabod b1
                  where b1.kafli_rod = k.rod group by b1.fyrirtaeki_id) q
          ) n on n.fyrirtaeki_id = b.fyrirtaeki_id
        ), '[]'::jsonb)
      ) as j
    from uppbod.kafli k
    cross join lateral uppbod._kaflastada(k.rod) st
    cross join lateral (select uppbod._fasi(v_nu, s, k.lokar_framlengt) as fasi) c0
    cross join lateral (select c0.fasi, c0.fasi in ('opid', 'lokasprettur', 'buid') as synilegt) c
    left join lateral (
      select max(b.upphaed) as mitt from uppbod.kaflabod b
      where b.kafli_rod = k.rod and b.fyrirtaeki_id = p_f.id
    ) mk on true
  ) r;

  -- Flokkarnir
  select coalesce(jsonb_agg(r.j order by r.kafli_rod, r.rod), '[]'::jsonb) into v_flokkar
  from (
    select fl.kafli_rod, fl.rod,
      jsonb_build_object(
        'id', fl.id,
        'kafli', fl.kafli_rod,
        'hluti', k.nafn,
        'nafn', fl.nafn,
        'lysing', fl.lysing,
        'fasi', c.fasi,
        'lokar', greatest(s.lokar, coalesce(k.lokar_framlengt, s.lokar)),
        'passar', coalesce(a.passar, false),
        'ahugi', coalesce(a.ahugi, false),
        'ahugasamir', (select count(*) from uppbod.ahugi x where x.flokkur_id = fl.id and x.ahugi),
        'byrjunarverd', case when c.fasi <> 'forskodun' then fl.byrjunarverd end,
        'haesta', case when c.synilegt then topp.upphaed end,
        'fjoldi_boda', case when c.synilegt then (select count(*) from uppbod.bod b where b.flokkur_id = fl.id) end,
        'mitt', m.mitt,
        'kafli_heldur', case when c.synilegt then st.heldur end,
        'stada', z.stada,
        -- Af hverju fyrirtækið er undir: annað fyrirtæki á allan kaflann, eða hærra boð í flokkinn.
        'astaeda', case when z.stada = 'undir' then (case when st.heldur then 'kafli' else 'bod' end) end,
        'lagmark', case
          when c.fasi in ('forskodun', 'buid') then null
          when c.fasi = 'lokad' then greatest(fl.byrjunarverd, coalesce(m.mitt + s.lagmarks_haekkun, 0))
          when topp.upphaed is null then fl.byrjunarverd
          when topp.fyrirtaeki_id = p_f.id then m.mitt + s.lagmarks_haekkun
          else topp.upphaed + s.lagmarks_haekkun end,
        'saga', coalesce((
          select jsonb_agg(jsonb_build_object(
                   'upphaed', b.upphaed, 'timi', b.created_at,
                   'eg', b.fyrirtaeki_id = p_f.id, 'bjodandi', n.nr) order by b.id desc)
          from (
            select * from uppbod.bod b0
            where b0.flokkur_id = fl.id
              and (c.synilegt or (c.fasi = 'lokad' and b0.fyrirtaeki_id = p_f.id))
            order by b0.id desc limit 15
          ) b
          join (
            select q.fyrirtaeki_id, row_number() over (order by q.fyrst) as nr
            from (select b1.fyrirtaeki_id, min(b1.id) as fyrst from uppbod.bod b1
                  where b1.flokkur_id = fl.id group by b1.fyrirtaeki_id) q
          ) n on n.fyrirtaeki_id = b.fyrirtaeki_id
        ), '[]'::jsonb)
      ) as j
    from uppbod.flokkur fl
    join uppbod.kafli k on k.rod = fl.kafli_rod
    cross join lateral uppbod._kaflastada(k.rod) st
    cross join lateral (select uppbod._fasi(v_nu, s, k.lokar_framlengt) as fasi) c0
    cross join lateral (select c0.fasi, c0.fasi in ('opid', 'lokasprettur', 'buid') as synilegt) c
    left join uppbod.ahugi a on a.flokkur_id = fl.id and a.fyrirtaeki_id = p_f.id
    left join lateral (
      select b.fyrirtaeki_id, b.upphaed from uppbod.bod b
      where b.flokkur_id = fl.id order by b.upphaed desc, b.created_at, b.id limit 1
    ) topp on true
    left join lateral (
      select max(b.upphaed) as mitt from uppbod.bod b
      where b.flokkur_id = fl.id and b.fyrirtaeki_id = p_f.id
    ) m on true
    left join lateral (
      select max(b.upphaed) as mitt from uppbod.kaflabod b
      where b.kafli_rod = k.rod and b.fyrirtaeki_id = p_f.id
    ) mk on true
    cross join lateral (
      select case
        when not c.synilegt then null
        when st.heldur and st.toppur_f = p_f.id then 'leidir'
        when st.heldur and (m.mitt is not null or mk.mitt is not null) then 'undir'
        when st.heldur or m.mitt is null then null
        when topp.fyrirtaeki_id = p_f.id then 'leidir'
        else 'undir' end as stada
    ) z
  ) r;

  return jsonb_build_object(
    'fyrirtaeki', jsonb_build_object('nafn', p_f.nafn, 'stadfest', p_f.stadfest_at is not null),
    'nu', v_nu,
    'fasi', uppbod._fasi(v_nu, s, null),
    'timar', jsonb_build_object('verd_birtast', s.verd_birtast, 'verd_hverfa', s.verd_hverfa,
                                'verd_aftur', s.verd_aftur, 'lokar', s.lokar),
    'sidu_verd', s.sidu_verd,
    'lagmarks_haekkun', s.lagmarks_haekkun,
    'kaflar', v_kaflar,
    'flokkar', v_flokkar
  );
end $$;

-- Setur póst í biðröð. Ósendur póstur sömu tegundar um sama flokk eða kafla er uppfærður í stað þess að tvöfaldast.
create or replace function uppbod._postur(p_fyrirtaeki uuid, p_tegund text, p_gogn jsonb) returns void
language plpgsql volatile set search_path = '' as $$
begin
  update uppbod.postur set gogn = p_gogn, created_at = clock_timestamp()
   where fyrirtaeki_id = p_fyrirtaeki and tegund = p_tegund and sent_at is null
     and gogn->>'flokkur' is not distinct from p_gogn->>'flokkur'
     and gogn->>'kafli' is not distinct from p_gogn->>'kafli';
  if not found then
    insert into uppbod.postur (fyrirtaeki_id, tegund, gogn) values (p_fyrirtaeki, p_tegund, p_gogn);
  end if;
end $$;

create or replace function uppbod._setja_ahuga(p_fyrirtaeki uuid, p_flokkur int, p_heimild text) returns void
language sql volatile set search_path = '' as $$
  insert into uppbod.ahugi as a (fyrirtaeki_id, flokkur_id, ahugi, heimild, ahugi_at)
  values (p_fyrirtaeki, p_flokkur, true, p_heimild, clock_timestamp())
  on conflict (fyrirtaeki_id, flokkur_id) do update
    set ahugi = true,
        heimild = case when a.ahugi then a.heimild else excluded.heimild end,
        ahugi_at = case when a.ahugi then a.ahugi_at else excluded.ahugi_at end
$$;

-- Satt ef fyrirtækið á boð sem snertir flokkinn: flokkaboð í hann eða kaflaboð í kaflann hans.
create or replace function uppbod._a_bod(p_fyrirtaeki uuid, p_flokkur int) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from uppbod.bod b where b.fyrirtaeki_id = p_fyrirtaeki and b.flokkur_id = p_flokkur)
      or exists (select 1 from uppbod.kaflabod kb join uppbod.flokkur fl on fl.kafli_rod = kb.kafli_rod
                 where kb.fyrirtaeki_id = p_fyrirtaeki and fl.id = p_flokkur)
$$;

-- ───────────────────────── Opið öllum: forsíðan og innskráning ─────────────────────────

create or replace function public.uppbod_inngangur() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s uppbod.stilling; v_nu timestamptz := clock_timestamp();
begin
  select * into strict s from uppbod.stilling;
  return jsonb_build_object(
    'nu', v_nu,
    'fasi', uppbod._fasi(v_nu, s, null),
    'timar', jsonb_build_object('verd_birtast', s.verd_birtast, 'verd_hverfa', s.verd_hverfa,
                                'verd_aftur', s.verd_aftur, 'lokar', s.lokar),
    'fjoldi_flokka', (select count(*) from uppbod.flokkur),
    'fjoldi_ahugasamra', (select count(distinct fyrirtaeki_id) from uppbod.ahugi where ahugi),
    'hlutar', (select coalesce(jsonb_agg(jsonb_build_object(
                 'nafn', k.nafn, 'fjoldi', (select count(*) from uppbod.flokkur fl where fl.kafli_rod = k.rod))
                 order by k.rod), '[]'::jsonb) from uppbod.kafli k),
    -- Staða hverrar síðu í bókinni, án nafna og verða: 0 = laus, 1 = áhugi, 2 = boð komið.
    'sidur', (select coalesce(jsonb_agg(
                 case when uppbod._fasi(v_nu, s, k.lokar_framlengt) in ('opid', 'lokasprettur', 'buid')
                           and (exists (select 1 from uppbod.bod b where b.flokkur_id = fl.id)
                             or exists (select 1 from uppbod.kaflabod kb where kb.kafli_rod = k.rod)) then 2
                      when exists (select 1 from uppbod.ahugi a where a.flokkur_id = fl.id and a.ahugi) then 1
                      else 0 end
                 order by fl.kafli_rod, fl.rod), '[]'::jsonb)
              from uppbod.flokkur fl join uppbod.kafli k on k.rod = fl.kafli_rod)
  );
end $$;

-- Skiptir kóða fyrirtækisins út fyrir lykilinn sem vafrinn notar eftir það.
-- Kóðinn má vera með bandstriki, bilum og litlum stöfum.
create or replace function public.uppbod_innskra(p_kodi text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki; v text;
begin
  v := upper(regexp_replace(coalesce(p_kodi, ''), '[^A-Za-z0-9]', '', 'g'));
  if length(v) <> 8 then perform uppbod._villa('okodi'); end if;
  select * into f from uppbod.fyrirtaeki where kodi = v and virkt;
  if not found then perform uppbod._villa('okodi'); end if;
  return jsonb_build_object('lykill', f.lykill, 'nafn', f.nafn);
end $$;

-- ───────────────────────── Fyrirtæki: staða, áhugi, boð ─────────────────────────

create or replace function public.uppbod_stada(p_lykill text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki;
begin
  f := uppbod._fyrirtaeki(p_lykill);
  update uppbod.fyrirtaeki set sidast_inni = clock_timestamp() where id = f.id;
  return uppbod._stada(f);
end $$;

-- Fyrsta heimsókn: fyrirtækið fer yfir flokkana sína. Flokkar sem eru ekki á listanum
-- eru afskráðir, nema þeir sem fyrirtækið á þegar boð í.
create or replace function public.uppbod_stadfesta(p_lykill text, p_flokkar int[]) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki; v_id int;
begin
  f := uppbod._fyrirtaeki(p_lykill);
  p_flokkar := coalesce(p_flokkar, '{}');
  if exists (select 1 from unnest(p_flokkar) x where not exists (select 1 from uppbod.flokkur where id = x)) then
    perform uppbod._villa('flokkur_ekki_til');
  end if;

  foreach v_id in array p_flokkar loop
    perform uppbod._setja_ahuga(f.id, v_id, 'sjalf');
  end loop;

  update uppbod.ahugi a set ahugi = false, heimild = null, ahugi_at = null
   where a.fyrirtaeki_id = f.id and a.ahugi and a.flokkur_id <> all (p_flokkar)
     and not uppbod._a_bod(f.id, a.flokkur_id);

  update uppbod.fyrirtaeki set stadfest_at = coalesce(stadfest_at, clock_timestamp()) where id = f.id
  returning * into f;
  return uppbod._stada(f);
end $$;

create or replace function public.uppbod_ahugi(p_lykill text, p_flokkur int, p_ahugi boolean) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki;
begin
  f := uppbod._fyrirtaeki(p_lykill);
  if not exists (select 1 from uppbod.flokkur where id = p_flokkur) then perform uppbod._villa('flokkur_ekki_til'); end if;

  if coalesce(p_ahugi, false) then
    perform uppbod._setja_ahuga(f.id, p_flokkur, 'sjalf');
  else
    if uppbod._a_bod(f.id, p_flokkur) then perform uppbod._villa('bod_til'); end if;
    update uppbod.ahugi set ahugi = false, heimild = null, ahugi_at = null
     where fyrirtaeki_id = f.id and flokkur_id = p_flokkur;
  end if;
  return uppbod._stada(f);
end $$;

-- Boð í einkarétt í einum flokki. Bindandi: boð eru aldrei afturkölluð.
create or replace function public.uppbod_bjoda(p_lykill text, p_flokkur int, p_upphaed int) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  f uppbod.fyrirtaeki; s uppbod.stilling; fl uppbod.flokkur; k uppbod.kafli;
  st0 record; st1 record;
  v_nu timestamptz; v_fasi text;
  v_mitt int; v_topp int; v_topp_f uuid; v_lagmark int; v_lok timestamptz;
begin
  f := uppbod._fyrirtaeki(p_lykill);
  if f.stadfest_at is null then perform uppbod._villa('ostadfest'); end if;
  select * into strict s from uppbod.stilling;
  select * into fl from uppbod.flokkur where id = p_flokkur;
  if not found then perform uppbod._villa('flokkur_ekki_til'); end if;

  -- Læsir kaflanum svo boð á sama augnabliki (í flokk eða kafla) séu afgreidd hvert á eftir öðru.
  select * into strict k from uppbod.kafli where rod = fl.kafli_rod for update;

  v_nu := clock_timestamp();
  v_fasi := uppbod._fasi(v_nu, s, k.lokar_framlengt);
  if v_fasi = 'forskodun' then perform uppbod._villa('ekki_hafid'); end if;
  if v_fasi = 'buid' then perform uppbod._villa('lokid'); end if;
  if p_upphaed is null or p_upphaed <= 0 or p_upphaed % 500 <> 0 then perform uppbod._villa('ogild_upphaed'); end if;
  if p_upphaed > 2000000 then perform uppbod._villa('of_hatt'); end if;

  select max(upphaed) into v_mitt from uppbod.bod where flokkur_id = fl.id and fyrirtaeki_id = f.id;
  select b.fyrirtaeki_id, b.upphaed into v_topp_f, v_topp from uppbod.bod b
   where b.flokkur_id = fl.id order by b.upphaed desc, b.created_at, b.id limit 1;

  if v_fasi = 'lokad' then
    v_lagmark := greatest(fl.byrjunarverd, coalesce(v_mitt + s.lagmarks_haekkun, 0));
  elsif v_topp is null then
    v_lagmark := fl.byrjunarverd;
  elsif v_topp_f = f.id then
    v_lagmark := v_mitt + s.lagmarks_haekkun;
  else
    v_lagmark := v_topp + s.lagmarks_haekkun;
  end if;
  if p_upphaed < v_lagmark then perform uppbod._villa('of_lagt', v_lagmark::text); end if;

  select * into st0 from uppbod._kaflastada(k.rod);
  insert into uppbod.bod (fyrirtaeki_id, flokkur_id, upphaed, fasi, created_at)
  values (f.id, fl.id, p_upphaed, v_fasi, v_nu);
  perform uppbod._setja_ahuga(f.id, fl.id, 'sjalf');
  select * into st1 from uppbod._kaflastada(k.rod);

  -- Boð á síðustu mínútunum framlengir kaflann, svo hinir geti svarað.
  if v_fasi = 'lokasprettur' then
    v_lok := greatest(s.lokar, coalesce(k.lokar_framlengt, s.lokar));
    if v_nu > v_lok - s.framlenging then
      update uppbod.kafli set lokar_framlengt = v_nu + s.framlenging where rod = k.rod;
    end if;
  end if;

  if v_fasi in ('opid', 'lokasprettur') then
    -- Sá sem leiddi flokkinn fær póst um að hann hafi verið yfirboðinn, og um hve mikið.
    if v_topp_f is not null and v_topp_f <> f.id then
      perform uppbod._postur(v_topp_f, 'yfirbodid', jsonb_build_object(
        'flokkur', fl.id, 'nafn', fl.nafn, 'haesta', p_upphaed, 'mitt', v_topp,
        'munur', p_upphaed - v_topp, 'lagmark', p_upphaed + s.lagmarks_haekkun));
    end if;
    -- Flokkaboðin fóru samanlagt yfir kaflaboðið: sá sem átti kaflann missir hann.
    if st0.heldur and not st1.heldur and st0.toppur_f <> f.id then
      perform uppbod._postur(st0.toppur_f, 'kafli_fallinn', jsonb_build_object(
        'kafli', k.rod, 'nafn', k.nafn, 'mitt', st0.toppur, 'flokkabod', st1.flokkabod,
        'munur', st1.flokkabod - st0.toppur, 'lagmark', st1.kaflaverd));
    end if;
  end if;
  perform uppbod._postur(f.id, 'bod_mottekid',
    jsonb_build_object('flokkur', fl.id, 'nafn', fl.nafn, 'upphaed', p_upphaed, 'fasi', v_fasi));

  return uppbod._stada(f);
end $$;

-- Boð í heilan kafla: ein síða og einkaréttur í öllum flokkum hans. Bindandi.
-- Lægsta kaflaboð er byrjunarverð kaflans, en aldrei minna en samanlögð hæstu boð í flokkana að viðbættri
-- lágmarkshækkun. Kaflinn hækkar því í verði þegar flokkaboðin fara samanlagt yfir byrjunarverð hans.
create or replace function public.uppbod_bjoda_kafla(p_lykill text, p_kafli int, p_upphaed int) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  f uppbod.fyrirtaeki; s uppbod.stilling; k uppbod.kafli;
  st0 record; r record;
  v_nu timestamptz; v_fasi text; v_mitt int; v_lagmark int; v_lok timestamptz;
begin
  f := uppbod._fyrirtaeki(p_lykill);
  if f.stadfest_at is null then perform uppbod._villa('ostadfest'); end if;
  select * into strict s from uppbod.stilling;
  select * into k from uppbod.kafli where rod = p_kafli for update;
  if not found then perform uppbod._villa('kafli_ekki_til'); end if;
  if not k.heild then perform uppbod._villa('kafli_ekki_i_bodi'); end if;

  v_nu := clock_timestamp();
  v_fasi := uppbod._fasi(v_nu, s, k.lokar_framlengt);
  if v_fasi = 'forskodun' then perform uppbod._villa('ekki_hafid'); end if;
  if v_fasi = 'buid' then perform uppbod._villa('lokid'); end if;
  if p_upphaed is null or p_upphaed <= 0 or p_upphaed % 500 <> 0 then perform uppbod._villa('ogild_upphaed'); end if;
  if p_upphaed > 10000000 then perform uppbod._villa('of_hatt'); end if;

  select max(upphaed) into v_mitt from uppbod.kaflabod where kafli_rod = k.rod and fyrirtaeki_id = f.id;
  select * into st0 from uppbod._kaflastada(k.rod);

  if v_fasi = 'lokad' then
    v_lagmark := greatest(st0.byrjunarverd, coalesce(v_mitt + s.lagmarks_haekkun, 0));
  elsif st0.heldur and st0.toppur_f = f.id then
    v_lagmark := st0.toppur + s.lagmarks_haekkun;
  else
    v_lagmark := greatest(st0.kaflaverd, coalesce(st0.toppur + s.lagmarks_haekkun, 0));
  end if;
  if p_upphaed < v_lagmark then perform uppbod._villa('of_lagt', v_lagmark::text); end if;

  insert into uppbod.kaflabod (fyrirtaeki_id, kafli_rod, upphaed, fasi, created_at)
  values (f.id, k.rod, p_upphaed, v_fasi, v_nu);
  for r in select id from uppbod.flokkur where kafli_rod = k.rod loop
    perform uppbod._setja_ahuga(f.id, r.id, 'sjalf');
  end loop;

  if v_fasi = 'lokasprettur' then
    v_lok := greatest(s.lokar, coalesce(k.lokar_framlengt, s.lokar));
    if v_nu > v_lok - s.framlenging then
      update uppbod.kafli set lokar_framlengt = v_nu + s.framlenging where rod = k.rod;
    end if;
  end if;

  if v_fasi in ('opid', 'lokasprettur') then
    if st0.heldur and st0.toppur_f <> f.id then
      -- Annað fyrirtæki átti kaflann: það er yfirboðið.
      perform uppbod._postur(st0.toppur_f, 'yfirbodid', jsonb_build_object(
        'kafli', k.rod, 'nafn', k.nafn, 'haesta', p_upphaed, 'mitt', st0.toppur,
        'munur', p_upphaed - st0.toppur, 'lagmark', p_upphaed + s.lagmarks_haekkun));
    elsif not st0.heldur then
      -- Flokkarnir voru í gangi hver fyrir sig: allir sem leiddu flokk í kaflanum fá að vita að kaflinn er tekinn.
      for r in
        select t.fyrirtaeki_id, jsonb_agg(fl.nafn order by fl.rod) as flokkar, sum(t.upphaed) as samtals
        from uppbod.flokkur fl
        cross join lateral (
          select b.fyrirtaeki_id, b.upphaed from uppbod.bod b
          where b.flokkur_id = fl.id order by b.upphaed desc, b.created_at, b.id limit 1) t
        where fl.kafli_rod = k.rod and t.fyrirtaeki_id <> f.id
        group by t.fyrirtaeki_id
      loop
        perform uppbod._postur(r.fyrirtaeki_id, 'kafli_tekinn', jsonb_build_object(
          'kafli', k.rod, 'nafn', k.nafn, 'upphaed', p_upphaed, 'flokkabod', st0.flokkabod,
          'munur', p_upphaed - st0.flokkabod, 'flokkar', r.flokkar, 'mitt', r.samtals));
      end loop;
    end if;
  end if;
  perform uppbod._postur(f.id, 'bod_mottekid',
    jsonb_build_object('kafli', k.rod, 'nafn', k.nafn, 'upphaed', p_upphaed, 'fasi', v_fasi));

  return uppbod._stada(f);
end $$;

-- ───────────────────────── Opið öllum: týndur kóði og umsókn ─────────────────────────

-- Skilar alltaf true, svo ekki sé hægt að komast að því hvaða netföng eru á listanum.
-- Kóðinn fer bara á netfangið sem er á skrá, aldrei á það sem slegið var inn.
create or replace function public.uppbod_tyndur_hlekkur(p_netfang text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki;
begin
  select * into f from uppbod.fyrirtaeki
   where netfang is not null and lower(netfang) = lower(btrim(coalesce(p_netfang, ''))) and virkt;
  if found and not exists (
       select 1 from uppbod.postur where fyrirtaeki_id = f.id and tegund = 'hlekkur'
          and created_at > clock_timestamp() - interval '1 hour') then
    insert into uppbod.postur (fyrirtaeki_id, tegund) values (f.id, 'hlekkur');
  end if;
  return true;
end $$;

create or replace function public.uppbod_umsokn(p_nafn text, p_netfang text, p_simi text, p_skilabod text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare v_id bigint;
begin
  p_nafn := btrim(coalesce(p_nafn, '')); p_netfang := lower(btrim(coalesce(p_netfang, '')));
  if length(p_nafn) not between 2 and 120
     or p_netfang !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(p_netfang) > 200
     or length(coalesce(p_simi, '')) > 40 or length(coalesce(p_skilabod, '')) > 1000 then
    perform uppbod._villa('ogilt');
  end if;
  if (select count(*) from uppbod.umsokn where created_at > clock_timestamp() - interval '1 hour') >= 40 then
    perform uppbod._villa('of_margar');
  end if;
  insert into uppbod.umsokn (nafn, netfang, simi, skilabod)
  values (p_nafn, p_netfang, nullif(btrim(p_simi), ''), nullif(btrim(p_skilabod), '')) returning id into v_id;
  insert into uppbod.postur (fyrirtaeki_id, tegund, gogn)
  values (null, 'umsokn', jsonb_build_object('umsokn', v_id, 'nafn', p_nafn, 'netfang', p_netfang));
  return true;
end $$;

-- ───────────────────────── Stjórn (SVIF): allt með nöfnum ─────────────────────────

create or replace function public.uppbod_stjorn(p_lykill text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s uppbod.stilling; v_nu timestamptz := clock_timestamp();
begin
  perform uppbod._stjorn(p_lykill);
  select * into strict s from uppbod.stilling;
  return jsonb_build_object(
    'nu', v_nu,
    'fasi', uppbod._fasi(v_nu, s, null),
    'timar', jsonb_build_object('verd_birtast', s.verd_birtast, 'verd_hverfa', s.verd_hverfa,
                                'verd_aftur', s.verd_aftur, 'lokar', s.lokar),
    'sidu_verd', s.sidu_verd,
    'samtals', jsonb_build_object(
      'fyrirtaeki', (select count(*) from uppbod.fyrirtaeki where virkt),
      'inni', (select count(*) from uppbod.fyrirtaeki where virkt and sidast_inni is not null),
      'stadfest', (select count(*) from uppbod.fyrirtaeki where virkt and stadfest_at is not null),
      'med_ahuga', (select count(distinct fyrirtaeki_id) from uppbod.ahugi where ahugi),
      'bjodendur', (select count(*) from (select fyrirtaeki_id from uppbod.bod union select fyrirtaeki_id from uppbod.kaflabod) x),
      'bod', (select count(*) from uppbod.bod),
      'kaflabod', (select count(*) from uppbod.kaflabod),
      -- Það sem stendur núna: kaflaboðið þar sem það heldur, annars hæstu flokkaboðin.
      'einkarettur', (select coalesce(sum(case when st.heldur then st.toppur else st.flokkabod end), 0)
                      from uppbod.kafli k cross join lateral uppbod._kaflastada(k.rod) st),
      -- Sá sem á kafla fær eina síðu; annars er ein síða á hvern flokk með boði.
      'sidur', (select coalesce(sum(case when st.heldur
                         then 1
                         else (select count(distinct b.flokkur_id) from uppbod.bod b
                               join uppbod.flokkur fl on fl.id = b.flokkur_id where fl.kafli_rod = k.rod) end), 0)
                from uppbod.kafli k cross join lateral uppbod._kaflastada(k.rod) st),
      'postur_bidur', (select count(*) from uppbod.postur where sent_at is null)
    ),
    'kaflar', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'rod', k.rod, 'nafn', k.nafn, 'heild', k.heild,
        'fjoldi', (select count(*) from uppbod.flokkur fl where fl.kafli_rod = k.rod),
        'byrjunarverd', st.byrjunarverd, 'kaflaverd', st.kaflaverd, 'flokkabod', st.flokkabod, 'heldur', st.heldur,
        'bod', (select coalesce(jsonb_agg(jsonb_build_object(
                          'nafn', f.nafn, 'upphaed', b.upphaed, 'timi', b.created_at, 'fasi', b.fasi)
                          order by b.upphaed desc, b.created_at, b.id), '[]'::jsonb)
                from uppbod.kaflabod b join uppbod.fyrirtaeki f on f.id = b.fyrirtaeki_id
                where b.kafli_rod = k.rod)
      ) order by k.rod), '[]'::jsonb)
      from uppbod.kafli k cross join lateral uppbod._kaflastada(k.rod) st),
    'flokkar', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', fl.id, 'kafli', fl.kafli_rod, 'hluti', k.nafn, 'nafn', fl.nafn, 'byrjunarverd', fl.byrjunarverd,
        'lokar', greatest(s.lokar, coalesce(k.lokar_framlengt, s.lokar)),
        'ahugasamir', (select coalesce(jsonb_agg(jsonb_build_object(
                          'nafn', f.nafn, 'heimild', a.heimild, 'timi', a.ahugi_at,
                          'stadfest', f.stadfest_at is not null) order by a.ahugi_at), '[]'::jsonb)
                       from uppbod.ahugi a join uppbod.fyrirtaeki f on f.id = a.fyrirtaeki_id
                       where a.flokkur_id = fl.id and a.ahugi),
        'bod', (select coalesce(jsonb_agg(jsonb_build_object(
                          'nafn', f.nafn, 'upphaed', b.upphaed, 'timi', b.created_at, 'fasi', b.fasi)
                          order by b.upphaed desc, b.created_at, b.id), '[]'::jsonb)
                from uppbod.bod b join uppbod.fyrirtaeki f on f.id = b.fyrirtaeki_id
                where b.flokkur_id = fl.id)
      ) order by fl.kafli_rod, fl.rod), '[]'::jsonb)
      from uppbod.flokkur fl join uppbod.kafli k on k.rod = fl.kafli_rod),
    'fyrirtaeki', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', f.id, 'nafn', f.nafn, 'netfang', f.netfang, 'simi', f.simi, 'tengilidur', f.tengilidur,
        'kodi', f.kodi, 'stadfest', f.stadfest_at, 'sidast_inni', f.sidast_inni,
        'passar', (select count(*) from uppbod.ahugi a where a.fyrirtaeki_id = f.id and a.passar),
        'ahugi', (select count(*) from uppbod.ahugi a where a.fyrirtaeki_id = f.id and a.ahugi),
        'bod', (select count(*) from uppbod.bod b where b.fyrirtaeki_id = f.id)
             + (select count(*) from uppbod.kaflabod b where b.fyrirtaeki_id = f.id)
      ) order by f.nafn), '[]'::jsonb)
      from uppbod.fyrirtaeki f where f.virkt),
    'umsoknir', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', u.id, 'nafn', u.nafn, 'netfang', u.netfang, 'simi', u.simi, 'skilabod', u.skilabod,
        'timi', u.created_at, 'afgreitt', u.afgreitt_at) order by u.created_at desc), '[]'::jsonb)
      from uppbod.umsokn u)
  );
end $$;

-- Skráir (eða afskráir) áhuga fyrirtækis í öllum flokkum sem það passar í.
-- Póstvaktin kallar á þetta þegar fyrirtæki svarar póstinum. Skilar kóðanum til að senda til baka.
create or replace function public.uppbod_stjorn_ahugi(p_lykill text, p_netfang text, p_ahugi boolean) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki;
begin
  perform uppbod._stjorn(p_lykill);
  select * into f from uppbod.fyrirtaeki
   where netfang is not null and lower(netfang) = lower(btrim(coalesce(p_netfang, ''))) and virkt;
  if not found then return jsonb_build_object('fannst', false); end if;

  if coalesce(p_ahugi, false) then
    update uppbod.ahugi set ahugi = true, heimild = 'postur', ahugi_at = clock_timestamp()
     where fyrirtaeki_id = f.id and passar and not ahugi;
  else
    update uppbod.ahugi a set ahugi = false, heimild = null, ahugi_at = null
     where a.fyrirtaeki_id = f.id and a.ahugi and not uppbod._a_bod(f.id, a.flokkur_id);
  end if;

  return jsonb_build_object(
    'fannst', true, 'nafn', f.nafn, 'netfang', f.netfang, 'kodi', f.kodi,
    'flokkar', (select coalesce(jsonb_agg(fl.nafn order by fl.kafli_rod, fl.rod), '[]'::jsonb)
                from uppbod.ahugi a join uppbod.flokkur fl on fl.id = a.flokkur_id
                where a.fyrirtaeki_id = f.id and a.ahugi));
end $$;

create or replace function public.uppbod_stjorn_nytt_fyrirtaeki(
  p_lykill text, p_nafn text, p_netfang text, p_simi text, p_flokkar int[]) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare f uppbod.fyrirtaeki;
begin
  perform uppbod._stjorn(p_lykill);
  p_nafn := btrim(coalesce(p_nafn, '')); p_netfang := nullif(lower(btrim(coalesce(p_netfang, ''))), '');
  if length(p_nafn) < 2 then perform uppbod._villa('ogilt'); end if;
  if p_netfang is not null and exists (select 1 from uppbod.fyrirtaeki where lower(netfang) = p_netfang) then
    perform uppbod._villa('netfang_til');
  end if;
  if exists (select 1 from unnest(coalesce(p_flokkar, '{}')) x where not exists (select 1 from uppbod.flokkur where id = x)) then
    perform uppbod._villa('flokkur_ekki_til');
  end if;

  insert into uppbod.fyrirtaeki (nafn, netfang, simi, kodi, lykill)
  values (p_nafn, p_netfang, nullif(btrim(coalesce(p_simi, '')), ''), uppbod._nyr_kodi(), uppbod._nyr_lykill())
  returning * into f;
  insert into uppbod.ahugi (fyrirtaeki_id, flokkur_id, passar)
  select f.id, x, true from unnest(coalesce(p_flokkar, '{}')) x;
  if f.netfang is not null then
    insert into uppbod.postur (fyrirtaeki_id, tegund) values (f.id, 'hlekkur');
  end if;
  return jsonb_build_object('id', f.id, 'nafn', f.nafn, 'kodi', f.kodi, 'lykill', f.lykill);
end $$;

-- Póstur sem bíður. Þegar fasi breytist bætist fasapóstur við, einu sinni á hvern fasa,
-- til allra fyrirtækja sem hafa áhuga á að minnsta kosti einum flokki.
create or replace function public.uppbod_stjorn_postur(p_lykill text) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare s uppbod.stilling; v_fasi text;
begin
  perform uppbod._stjorn(p_lykill);
  select * into strict s from uppbod.stilling;
  v_fasi := uppbod._fasi(clock_timestamp(), s, null);

  if v_fasi <> 'forskodun' then
    insert into uppbod.fasapostur (fasi) values (v_fasi) on conflict do nothing;
    if found then
      insert into uppbod.postur (fyrirtaeki_id, tegund, gogn)
      select f.id, 'fasi', jsonb_build_object('fasi', v_fasi)
      from uppbod.fyrirtaeki f
      where f.virkt and f.netfang is not null
        and exists (select 1 from uppbod.ahugi a where a.fyrirtaeki_id = f.id and a.ahugi);
    end if;
  end if;

  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'tegund', p.tegund, 'gogn', p.gogn, 'timi', p.created_at,
      'nafn', f.nafn, 'netfang', f.netfang, 'kodi', f.kodi,
      -- Staða fyrirtækisins í flokkunum sem það hefur áhuga á, eins og það sér hana sjálft.
      'flokkar', case when f.id is null then null else (
        select coalesce(jsonb_agg(x - 'saga' - 'lysing'), '[]'::jsonb)
        from jsonb_array_elements(uppbod._stada(f)->'flokkar') x
        where (x->>'ahugi')::boolean) end
    ) order by p.created_at, p.id), '[]'::jsonb)
    from uppbod.postur p left join uppbod.fyrirtaeki f on f.id = p.fyrirtaeki_id
    where p.sent_at is null);
end $$;

create or replace function public.uppbod_stjorn_postur_sent(p_lykill text, p_ids bigint[]) returns integer
language plpgsql volatile security definer set search_path = '' as $$
declare v_n integer;
begin
  perform uppbod._stjorn(p_lykill);
  update uppbod.postur set sent_at = clock_timestamp() where id = any (coalesce(p_ids, '{}')) and sent_at is null;
  get diagnostics v_n = row_count;
  return v_n;
end $$;

create or replace function public.uppbod_stjorn_umsokn_afgreidd(p_lykill text, p_id bigint) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform uppbod._stjorn(p_lykill);
  update uppbod.umsokn set afgreitt_at = clock_timestamp() where id = p_id and afgreitt_at is null;
  return found;
end $$;

-- ───────────────────────── Réttindi ─────────────────────────
-- Innri föllin (skemað uppbod) eru lokuð. Opnu föllin má kalla á með opinbera lyklinum.

revoke all on all functions in schema uppbod from public;
revoke all on all tables in schema uppbod from public;

do $$
declare r record; v_roles text;
begin
  select string_agg(quote_ident(rolname), ', ') into v_roles from pg_roles where rolname in ('anon', 'authenticated');
  for r in select p.oid::regprocedure as fn from pg_proc p
            where p.pronamespace = 'public'::regnamespace and p.proname like 'uppbod\_%' loop
    execute format('revoke all on function %s from public', r.fn);
    if v_roles is not null then
      execute format('grant execute on function %s to %s', r.fn, v_roles);
    end if;
  end loop;
end $$;
