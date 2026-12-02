-- SVIF Foreldrabók: uppboð á einkarétti í flokki eða heilum kafla.
--
-- Allar töflur eru í skemanu "uppbod". Það skema er ekki opið í gegnum API-ið,
-- svo enginn kemst beint í töflurnar með opinbera lyklinum. Vefurinn talar bara
-- við föllin í 02_functions.sql, og þau athuga lykil fyrirtækisins í hverju kalli.

create schema if not exists uppbod;
revoke all on schema uppbod from public;

-- Ein röð: tímasetningar og verðreglur uppboðsins.
create table uppbod.stilling (
  id               boolean primary key default true check (id),
  verd_birtast     timestamptz not null,   -- opið uppboð hefst, verð sjást
  verd_hverfa      timestamptz not null,   -- lokuð boð: verð hverfa
  verd_aftur       timestamptz not null,   -- lokasprettur: verð birtast aftur
  lokar            timestamptz not null,   -- uppboði lýkur
  sidu_verd        integer  not null default 48000,
  lagmarks_haekkun integer  not null default 2500,
  framlenging      interval not null default interval '10 minutes',
  stjorn_lykill    text     not null check (length(stjorn_lykill) >= 40),
  check (verd_birtast < verd_hverfa and verd_hverfa < verd_aftur and verd_aftur < lokar),
  check (sidu_verd > 0 and lagmarks_haekkun > 0 and lagmarks_haekkun % 500 = 0)
);

-- Kafli bókarinnar (aðalflokkur): það sem ein tegund fyrirtækis selur, t.d. "Ljósmyndun".
-- Hægt er að bjóða í heilan kafla, nema þar sem "heild" er ósatt (hópur stakra flokka sem eiga ekki saman).
create table uppbod.kafli (
  rod             smallint primary key,
  nafn            text not null,
  heild           boolean not null default true,
  byrjunarverd    integer check (byrjunarverd > 0 and byrjunarverd % 500 = 0),   -- lægsta kaflaboð
  lokar_framlengt timestamptz,           -- sett ef boð berst í kaflanum á síðustu mínútunum
  check (not heild or byrjunarverd is not null)
);

-- Flokkur (undirflokkur): ein síða í bókinni.
create table uppbod.flokkur (
  id           smallint primary key,
  kafli_rod    smallint not null references uppbod.kafli,
  rod          smallint not null,
  nafn         text     not null,
  lysing       text     not null,
  byrjunarverd integer  not null check (byrjunarverd > 0 and byrjunarverd % 500 = 0)
);
create index flokkur_kafli on uppbod.flokkur (kafli_rod, rod);

create table uppbod.fyrirtaeki (
  id          uuid primary key default gen_random_uuid(),
  nafn        text not null,
  netfang     text,
  simi        text,
  tengilidur  text,
  vefur       text,
  -- Kóðinn sem fyrirtækið slær inn á forsíðunni. Átta stafir án 0, 1, I, L og O.
  kodi        text not null unique check (kodi ~ '^[A-HJKMNP-Z2-9]{8}$'),
  -- Langur lykill sem vafrinn fær í skiptum fyrir kóðann og sendir með hverju kalli.
  lykill      text not null unique check (length(lykill) >= 40),
  stadfest_at timestamptz,   -- fyrirtækið hefur farið yfir flokkana sína
  sidast_inni timestamptz,
  virkt       boolean not null default true,
  created_at  timestamptz not null default now()
);
create unique index fyrirtaeki_netfang on uppbod.fyrirtaeki (lower(netfang)) where netfang is not null;

-- Fyrirtæki ↔ flokkur. "passar" kemur úr rannsókninni, "ahugi" er það sem telur á vefnum.
create table uppbod.ahugi (
  fyrirtaeki_id uuid     not null references uppbod.fyrirtaeki on delete cascade,
  flokkur_id    smallint not null references uppbod.flokkur,
  passar        boolean  not null default false,
  ahugi         boolean  not null default false,
  heimild       text check (heimild in ('postur', 'sjalf', 'stjorn')),
  ahugi_at      timestamptz,
  primary key (fyrirtaeki_id, flokkur_id)
);
create index ahugi_flokkur on uppbod.ahugi (flokkur_id) where ahugi;

-- Boð í einn flokk. Boð eru aldrei uppfærð eða eytt: taflan er jafnframt boðsagan.
create table uppbod.bod (
  id            bigint generated always as identity primary key,
  fyrirtaeki_id uuid     not null references uppbod.fyrirtaeki,
  flokkur_id    smallint not null references uppbod.flokkur,
  upphaed       integer  not null check (upphaed > 0 and upphaed % 500 = 0),
  fasi          text     not null check (fasi in ('opid', 'lokad', 'lokasprettur')),
  created_at    timestamptz not null default clock_timestamp()
);
create index bod_flokkur on uppbod.bod (flokkur_id, upphaed desc, created_at, id);
create index bod_fyrirtaeki on uppbod.bod (fyrirtaeki_id, flokkur_id);

-- Boð í heilan kafla: ein síða og einkaréttur í öllum flokkum hans.
-- Það stendur á meðan það er jafnt eða hærra en samanlögð hæstu boð í flokka kaflans.
create table uppbod.kaflabod (
  id            bigint generated always as identity primary key,
  fyrirtaeki_id uuid     not null references uppbod.fyrirtaeki,
  kafli_rod     smallint not null references uppbod.kafli,
  upphaed       integer  not null check (upphaed > 0 and upphaed % 500 = 0),
  fasi          text     not null check (fasi in ('opid', 'lokad', 'lokasprettur')),
  created_at    timestamptz not null default clock_timestamp()
);
create index kaflabod_kafli on uppbod.kaflabod (kafli_rod, upphaed desc, created_at, id);
create index kaflabod_fyrirtaeki on uppbod.kaflabod (fyrirtaeki_id, kafli_rod);

-- Póstur sem bíður sendingar. Póstvaktin sækir hann, sendir og merkir sem sendan.
create table uppbod.postur (
  id            bigint generated always as identity primary key,
  fyrirtaeki_id uuid references uppbod.fyrirtaeki on delete cascade,   -- null = til SVIF
  tegund        text not null check (tegund in
                  ('hlekkur', 'bod_mottekid', 'yfirbodid', 'kafli_tekinn', 'kafli_fallinn', 'fasi', 'umsokn')),
  gogn          jsonb not null default '{}',
  created_at    timestamptz not null default now(),
  sent_at       timestamptz
);
create index postur_bidur on uppbod.postur (created_at) where sent_at is null;

-- Fyrirtæki sem eru ekki á listanum og biðja um aðgang.
create table uppbod.umsokn (
  id          bigint generated always as identity primary key,
  nafn        text not null,
  netfang     text not null,
  simi        text,
  skilabod    text,
  created_at  timestamptz not null default now(),
  afgreitt_at timestamptz
);

-- Hvaða fasapóstur hefur þegar verið settur í biðröð (einn á fasa).
create table uppbod.fasapostur (
  fasi       text primary key,
  created_at timestamptz not null default now()
);

alter table uppbod.stilling   enable row level security;
alter table uppbod.kafli      enable row level security;
alter table uppbod.flokkur    enable row level security;
alter table uppbod.fyrirtaeki enable row level security;
alter table uppbod.ahugi      enable row level security;
alter table uppbod.bod        enable row level security;
alter table uppbod.kaflabod   enable row level security;
alter table uppbod.postur     enable row level security;
alter table uppbod.umsokn     enable row level security;
alter table uppbod.fasapostur enable row level security;
