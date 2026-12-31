-- Level 27 reminders: run once in Supabase, SQL Editor, after the l27-push function is deployed.

-- Which devices get reminders. Each person sees and changes only their own rows.
create table if not exists public.l27_push_subs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  device text,
  updated_at timestamptz not null default now(),
  primary key (user_id, endpoint)
);
alter table public.l27_push_subs enable row level security;
create policy "own subs read" on public.l27_push_subs for select using (auth.uid() = user_id);
create policy "own subs add" on public.l27_push_subs for insert with check (auth.uid() = user_id);
create policy "own subs change" on public.l27_push_subs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own subs delete" on public.l27_push_subs for delete using (auth.uid() = user_id);

-- Which reminders already went out, so none is sent twice. Only the function reads it.
create table if not exists public.l27_push_sent (
  user_id uuid not null references auth.users(id) on delete cascade,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.l27_push_sent enable row level security;

-- The function's own sending keys, made by the function on first use. No one else can read them.
create table if not exists public.l27_push_keys (
  id int primary key,
  public_key text not null,
  private_jwk jsonb not null
);
alter table public.l27_push_keys enable row level security;

-- Run the reminder check every 5 minutes.
create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.schedule(
  'l27-reminders',
  '*/5 * * * *',
  'select net.http_post(url := ''https://dzqomqvycernyvigxost.supabase.co/functions/v1/l27-push'', headers := ''{"Content-Type": "application/json"}''::jsonb, body := ''{"action": "tick"}''::jsonb)'
);
