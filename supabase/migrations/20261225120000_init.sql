create table families (
  id uuid primary key default gen_random_uuid(),
  spend int not null check (spend between 10 and 20000),
  usual_days int[] not null check (cardinality(usual_days) between 1 and 7 and usual_days <@ array[0,1,2,3,4,5,6]), -- 0 = Monday … 6 = Sunday
  children jsonb not null default '[]',   -- [{"sex": "boy" | "girl", "age": 8}]
  wife_name text,
  wife_phone text,
  started_on date,                        -- set when he starts the tracker
  deposit text not null default 'none' check (deposit in ('none', 'test_paid', 'test_returned', 'test_kept')),
  plan boolean not null default false,    -- his separate yes to the monthly price
  created_at timestamptz not null default now()
);

create table members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  role text not null check (role in ('husband', 'wife')),
  name text not null,
  lang text not null check (lang in ('en', 'hi', 'ta', 'te', 'kn', 'ml')),
  look jsonb not null default '{}',
  private jsonb not null default '{}',    -- his onboarding answers; never sent to her phone
  token_hash text not null unique,
  push jsonb,
  muted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (family_id, role)
);

-- Up to five goals each. The five shared jars are worked out from these.
create table picks (
  family_id uuid not null references families on delete cascade,
  role text not null check (role in ('husband', 'wife')),
  place int not null check (place between 1 and 5),
  goal text not null,
  primary key (family_id, role, place),
  unique (family_id, role, goal)
);

-- One row for each day he records. A date he skips has no row: nobody moves and nothing turns red.
create table days (
  family_id uuid not null references families on delete cascade,
  date date not null,
  result text not null check (result in ('green', 'yellow', 'red')),
  earned int not null default 0 check (earned >= 0 and (earned = 0 or result = 'green')),
  recorded_at timestamptz not null default now(),
  primary key (family_id, date)
);

create table notes (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  sender text not null check (sender in ('wife', 'child')),
  audio bytea not null check (octet_length(audio) <= 2000000),
  mime text not null,
  created_at timestamptz not null default now(),
  unique (family_id, sender)              -- a new recording replaces the old one
);

create table invites (
  code_hash text primary key,
  family_id uuid not null references families on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz
);
create index on invites (family_id);

-- Only the server's own database connection reads these tables.
-- Row level security with no policies closes Supabase's public API.
alter table families enable row level security;
alter table members enable row level security;
alter table picks enable row level security;
alter table days enable row level security;
alter table notes enable row level security;
alter table invites enable row level security;
