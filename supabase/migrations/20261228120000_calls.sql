-- Live calls with Meena cost money by the minute, so all families share a few minutes a day.
-- Nothing here says who called.
create table calls (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  minutes int not null check (minutes >= 0), -- held when the call starts, cut to what it used when it ends
  dialed boolean not null default false,     -- its one address has been given out
  ended boolean not null default false
);
create index on calls (started_at);
alter table calls enable row level security;
