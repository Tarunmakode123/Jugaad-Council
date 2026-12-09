-- Jugaad Council Supabase Schema (Plans, Council Logs, Share Links, RLS, Realtime)

create table if not exists public.plans (
  id text primary key,
  slug text unique not null,
  status text not null check (status in ('approved', 'not_approved', 'sample')),
  is_sample boolean not null default false,
  capacity_status text not null,
  input jsonb not null,
  input_challenge jsonb not null,
  rounds jsonb not null,
  final_plan jsonb not null,
  final_review jsonb not null,
  simulation jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.council_logs (
  id uuid primary key default gen_random_uuid(),
  plan_id text not null references public.plans(id) on delete cascade,
  round integer not null,
  agent text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.plans enable row level security;
alter table public.council_logs enable row level security;

-- Public read/insert for hackathon share links (no PII stored)
create policy "Public read plans" on public.plans
  for select using (true);

create policy "Public insert plans" on public.plans
  for insert with check (true);

create policy "Public read council_logs" on public.council_logs
  for select using (true);

create policy "Public insert council_logs" on public.council_logs
  for insert with check (true);

-- Enable Realtime on council_logs and plans
alter publication supabase_realtime add table public.plans;
alter publication supabase_realtime add table public.council_logs;
