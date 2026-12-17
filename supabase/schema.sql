-- equilibriopro: estrutura do banco de dados (Supabase / PostgreSQL)
-- Como usar: Supabase -> SQL Editor -> New query -> cole tudo -> Run.
-- Pode rodar mais de uma vez sem problema (usa "if not exists").

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null default '',
  password_hash text,
  google_sub text unique,
  plan text not null default 'free' check (plan in ('free','pro')),
  accepted_terms_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists users_email_idx on public.users (lower(email));

create table if not exists public.sessions (
  id text primary key /* sha256 do token do cookie */,
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on public.sessions (user_id);

create table if not exists public.password_resets (
  id text primary key /* sha256 do token */,
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  used boolean not null default false
);
create index if not exists password_resets_user_idx on public.password_resets (user_id);

create table if not exists public.transactions (
  user_id uuid not null references public.users(id) on delete cascade,
  id text not null,
  date date not null,
  description text not null,
  category text not null,
  type text not null check (type in ('in','out')),
  amount numeric(14,2) not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists transactions_user_date_idx on public.transactions (user_id, date);

create table if not exists public.budgets (
  user_id uuid not null references public.users(id) on delete cascade,
  id text not null,
  category text not null,
  "limit" numeric(14,2) not null,
  primary key (user_id, id),
  unique (user_id, category)
);

create table if not exists public.goals (
  user_id uuid not null references public.users(id) on delete cascade,
  id text not null,
  name text not null,
  target numeric(14,2) not null,
  saved numeric(14,2) not null default 0,
  due date,
  icon text not null default 'target',
  log jsonb not null default '[]',
  primary key (user_id, id)
);

-- Segurança: RLS ligado e SEM políticas.
-- Assim, ninguém acessa as tabelas pela chave pública; só o servidor do site,
-- que usa a chave secreta (SUPABASE_SECRET_KEY).
alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.password_resets enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.goals enable row level security;
