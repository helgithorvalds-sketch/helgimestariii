-- Föllin sem vefurinn kallar á. Þau keyra með réttindum eigandans (security definer)
-- og eru eina leiðin að töflunum. Hvert fall sem snertir gögn fyrirtækis tekur lykil
-- þess og sér bara það sem það fyrirtæki má sjá: aldrei nöfn annarra.

-- ───────────────────────── Innri hjálparföll ─────────────────────────

create or replace function uppbod._villa(p_kodi text, p_detail text default null) returns void
language plpgsql volatile set search_path = '' as $$
begin
  raise exception 'UPPBOD:%', p_kodi using errcode = 'P0001', detail = coalesce(p_detail, '');
end $$;

create or replace function uppbod._nyr_lykill() returns text
language sql volatile set search_path = '' as $$
  select replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
$$;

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

-- Fasi uppboðsins á tilteknum tíma. p_framlengt er framlenging eins flokks, ef einhver.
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

-- Allt sem eitt fyrirtæki má sjá. Verð og staða eru falin í forskoðun og lokuðum fasa.
create or replace function uppbod._stada(p_f uppbod.fyrirtaeki) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  s uppbod.stilling;
  v_nu timestamptz := clock_timestamp();
  v_flokkar jsonb;
begin
  select * into strict s from uppbod.stilling;

  select coalesce(jsonb_agg(r.j order by r.hluti_rod, r.rod), '[]'::jsonb) into v_flokkar
  from (
    select fl.hluti_rod, fl.rod,
      jsonb_build_object(
        'id', fl.id,
        'hluti', fl.hluti,
        'nafn', fl.nafn,
        'lysing', fl.lysing,
        'fasi', c.fasi,
        'lokar', greatest(s.lokar, coalesce(fl.lokar_framlengt, s.lokar)),
        'passar', coalesce(a.passar, false),
        'ahugi', coalesce(a.ahugi, false),
        'ahugasamir', (select count(*) from uppbod.ahugi x where x.flokkur_id = fl.id and x.ahugi),
        'byrjunarverd', case when c.fasi <> 'forskodun' then fl.byrjunarverd end,
        'haesta', case when c.synilegt then topp.upphaed end,
        'fjoldi_boda', case when c.synilegt then (select count(*) from uppbod.bod b where b.flokkur_id = fl.id) end,
        'mitt', m.mitt,
        'stada', case
          when not c.synilegt or m.mitt is null then null
          when topp.fyrirtaeki_id = p_f.id then 'leidir'
          else 'undir' end,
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
    cross join lateral (
      select uppbod._fasi(v_nu, s, fl.lokar_framlengt) as fasi
    ) c0
    cross join lateral (
      select c0.fasi, c0.fasi in ('opid', 'lokasprettur', 'buid') as synilegt
    ) c
    left join uppbod.ahugi a on a.flokkur_id = fl.id and a.fyrirtaeki_id = p_f.id
    left join lateral (
      select b.fyrirtaeki_id, b.upphaed from uppbod.bod b
      where b.flokkur_id = fl.id order by b.upphaed desc, b.created_at, b.id limit 1
    ) topp on true
    left join lateral (
      select max(b.upphaed) as mitt from uppbod.bod b
      where b.flokkur_id = fl.id and b.fyrirtaeki_id = p_f.id
    ) m on true
  ) r;

  return jsonb_build_object(
    'fyrirtaeki', jsonb_build_object('nafn', p_f.nafn, 'stadfest', p_f.stadfest_at is not null),
    'nu', v_nu,
    'fasi', uppbod._fasi(v_nu, s, null),
    'timar', jsonb_build_object('verd_birtast', s.verd_birtast, 'verd_hverfa', s.verd_hverfa,
                                'verd_aftur', s.verd_aftur, 'lokar', s.lokar),
    'sidu_verd', s.sidu_verd,
    'lagmarks_haekkun', s.lagmarks_haekkun,
    'flokkar', v_flokkar
  );
end $$;

-- Setur póst í biðröð. Ósendur póstur sömu tegundar um sama flokk er uppfærður í stað þess að tvöfaldast.
create or replace function uppbod._postur(p_fyrirtaeki uuid, p_tegund text, p_gogn jsonb) returns void
language plpgsql volatile set search_path = '' as $$
begin
  update uppbod.postur set gogn = p_gogn, created_at = clock_timestamp()
   where fyrirtaeki_id = p_fyrirtaeki and tegund = p_tegund and sent_at is null
     and gogn->>'flokkur' is not distinct from p_gogn->>'flokkur';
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

-- ───────────────────────── Opið öllum: forsíðan ─────────────────────────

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
    'hlutar', (select coalesce(jsonb_agg(jsonb_build_object('nafn', h.hluti, 'fjoldi', h.n) order by h.hluti_rod), '[]'::jsonb)
               from (select hluti, hluti_rod, count(*) as n from uppbod.flokkur group by hluti, hluti_rod) h),
    -- Staða hverrar síðu í bókinni, án nafna og verða: 0 = laus, 1 = áhugi, 2 = boð komið.
    'sidur', (select coalesce(jsonb_agg(
                 case when uppbod._fasi(v_nu, s, fl.lokar_framlengt) in ('opid', 'lokasprettur', 'buid')
                           and exists (select 1 from uppbod.bod b where b.flokkur_id = fl.id) then 2
                      when exists (select 1 from uppbod.ahugi a where a.flokkur_id = fl.id and a.ahugi) then 1
                      else 0 end
                 order by fl.hluti_rod, fl.rod), '[]'::jsonb)
              from uppbod.flokkur fl)
  );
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
     and not exists (select 1 from uppbod.bod b where b.fyrirtaeki_id = f.id and b.flokkur_id = a.flokkur_id);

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
    if exists (select 1 from uppbod.bod where fyrirtaeki_id = f.id and flokkur_id = p_flokkur) then
      perform uppbod._villa('bod_til');
    end if;
    update uppbod.ahugi set ahugi = false, heimild = null, ahugi_at = null
     where fyrirtaeki_id = f.id and flokkur_id = p_flokkur;
  end if;
  return uppbod._stada(f);
end $$;

-- Boð í einkarétt í flokki. Bindandi: boð eru aldrei afturkölluð.
create or replace function public.uppbod_bjoda(p_lykill text, p_flokkur int, p_upphaed int) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  f uppbod.fyrirtaeki; s uppbod.stilling; fl uppbod.flokkur;
  v_nu timestamptz; v_fasi text;
  v_mitt int; v_topp int; v_topp_f uuid; v_lagmark int; v_lok timestamptz;
begin
  f := uppbod._fyrirtaeki(p_lykill);
  if f.stadfest_at is null then perform uppbod._villa('ostadfest'); end if;
  select * into strict s from uppbod.stilling;

  -- Læsir flokknum svo tvö boð á sama augnabliki séu afgreidd hvort á eftir öðru.
  select * into fl from uppbod.flokkur where id = p_flokkur for update;
  if not found then perform uppbod._villa('flokkur_ekki_til'); end if;

  v_nu := clock_timestamp();
  v_fasi := uppbod._fasi(v_nu, s, fl.lokar_framlengt);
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

  insert into uppbod.bod (fyrirtaeki_id, flokkur_id, upphaed, fasi, created_at)
  values (f.id, fl.id, p_upphaed, v_fasi, v_nu);
  perform uppbod._setja_ahuga(f.id, fl.id, 'sjalf');

  -- Boð á síðustu mínútunum framlengir þennan flokk, svo hinir geti svarað.
  if v_fasi = 'lokasprettur' then
    v_lok := greatest(s.lokar, coalesce(fl.lokar_framlengt, s.lokar));
    if v_nu > v_lok - s.framlenging then
      update uppbod.flokkur set lokar_framlengt = v_nu + s.framlenging where id = fl.id;
    end if;
  end if;

  -- Sá sem leiddi fær póst um að hann hafi verið yfirboðinn (ekki í lokuðum fasa).
  if v_fasi in ('opid', 'lokasprettur') and v_topp_f is not null and v_topp_f <> f.id then
    perform uppbod._postur(v_topp_f, 'yfirbodid',
      jsonb_build_object('flokkur', fl.id, 'nafn', fl.nafn, 'haesta', p_upphaed, 'lagmark', p_upphaed + s.lagmarks_haekkun));
  end if;
  perform uppbod._postur(f.id, 'bod_mottekid',
    jsonb_build_object('flokkur', fl.id, 'nafn', fl.nafn, 'upphaed', p_upphaed, 'fasi', v_fasi));

  return uppbod._stada(f);
end $$;

-- ───────────────────────── Opið öllum: týndur hlekkur og umsókn ─────────────────────────

-- Skilar alltaf true, svo ekki sé hægt að komast að því hvaða netföng eru á listanum.
-- Hlekkurinn fer bara á netfangið sem er á skrá, aldrei á það sem slegið var inn.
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
      'bjodendur', (select count(distinct fyrirtaeki_id) from uppbod.bod),
      'bod', (select count(*) from uppbod.bod),
      'flokkar_med_bod', (select count(distinct flokkur_id) from uppbod.bod),
      'einkarettur', (select coalesce(sum(t.m), 0) from (select max(upphaed) as m from uppbod.bod group by flokkur_id) t),
      'postur_bidur', (select count(*) from uppbod.postur where sent_at is null)
    ),
    'flokkar', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', fl.id, 'hluti', fl.hluti, 'nafn', fl.nafn, 'byrjunarverd', fl.byrjunarverd,
        'lokar', greatest(s.lokar, coalesce(fl.lokar_framlengt, s.lokar)),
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
      ) order by fl.hluti_rod, fl.rod), '[]'::jsonb)
      from uppbod.flokkur fl),
    'fyrirtaeki', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', f.id, 'nafn', f.nafn, 'netfang', f.netfang, 'simi', f.simi, 'tengilidur', f.tengilidur,
        'lykill', f.lykill, 'stadfest', f.stadfest_at, 'sidast_inni', f.sidast_inni,
        'passar', (select count(*) from uppbod.ahugi a where a.fyrirtaeki_id = f.id and a.passar),
        'ahugi', (select count(*) from uppbod.ahugi a where a.fyrirtaeki_id = f.id and a.ahugi),
        'bod', (select count(*) from uppbod.bod b where b.fyrirtaeki_id = f.id)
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
-- Póstvaktin kallar á þetta þegar fyrirtæki svarar póstinum.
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
     where a.fyrirtaeki_id = f.id and a.ahugi
       and not exists (select 1 from uppbod.bod b where b.fyrirtaeki_id = f.id and b.flokkur_id = a.flokkur_id);
  end if;

  return jsonb_build_object(
    'fannst', true, 'nafn', f.nafn, 'netfang', f.netfang, 'lykill', f.lykill,
    'flokkar', (select coalesce(jsonb_agg(fl.nafn order by fl.hluti_rod, fl.rod), '[]'::jsonb)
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

  insert into uppbod.fyrirtaeki (nafn, netfang, simi, lykill)
  values (p_nafn, p_netfang, nullif(btrim(coalesce(p_simi, '')), ''), uppbod._nyr_lykill()) returning * into f;
  insert into uppbod.ahugi (fyrirtaeki_id, flokkur_id, passar)
  select f.id, x, true from unnest(coalesce(p_flokkar, '{}')) x;
  if f.netfang is not null then
    insert into uppbod.postur (fyrirtaeki_id, tegund) values (f.id, 'hlekkur');
  end if;
  return jsonb_build_object('id', f.id, 'nafn', f.nafn, 'lykill', f.lykill);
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
      'nafn', f.nafn, 'netfang', f.netfang, 'lykill', f.lykill,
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
