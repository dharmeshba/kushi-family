create table families (
  id uuid primary key default gen_random_uuid(),
  start_date date not null,
  spend int not null check (spend between 10 and 20000),
  usual_days int[] not null,              -- 0 = Sunday … 6 = Saturday
  target_days int not null check (target_days between 1 and 28),
  deposit text not null default 'none' check (deposit in ('none', 'test_paid')),
  wife_name text,
  wife_phone text,
  demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  role text not null check (role in ('husband', 'wife')),
  name text not null,
  lang text not null,
  look jsonb not null default '{}',
  private jsonb not null default '{}',    -- his onboarding answers; never sent to her phone
  upi_id text,
  token_hash text not null unique,
  push jsonb,
  muted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (family_id, role)
);

create table goals (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  name text not null,
  amount int not null check (amount between 1 and 10000000),
  set_by text not null check (set_by in ('husband', 'wife')),
  status text not null check (status in ('active', 'suggested', 'reached')),
  created_at timestamptz not null default now()
);
create unique index one_open_goal on goals (family_id, status) where status <> 'reached';

create table days (
  family_id uuid not null references families on delete cascade,
  day int not null check (day between 1 and 28),
  result text not null check (result in ('dry', 'drank')),
  earned int not null default 0,
  recorded_at timestamptz not null default now(),
  primary key (family_id, day)
);

create table transfers (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  amount int not null check (amount > 0),
  sent_at timestamptz not null default now(),
  received_at timestamptz
);
create unique index one_pending_transfer on transfers (family_id) where received_at is null;

create table notes (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families on delete cascade,
  sender text not null check (sender in ('husband', 'wife')),
  kind text not null check (kind in ('invite', 'message')),
  day int,
  audio bytea not null,
  mime text not null,
  created_at timestamptz not null default now()
);
create index on notes (family_id, created_at desc);

create table invites (
  code_hash text primary key,
  family_id uuid not null references families on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz
);

-- Only the server's own database connection reads these tables.
-- Row level security with no policies closes Supabase's public API.
alter table families enable row level security;
alter table members enable row level security;
alter table goals enable row level security;
alter table days enable row level security;
alter table transfers enable row level security;
alter table notes enable row level security;
alter table invites enable row level security;
