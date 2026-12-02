-- OfertaTI: solicitudes de planes y suscripciones con transferencia bancaria manual.
-- Ejecutar una sola vez en Supabase SQL Editor después del schema.sql inicial.

create table if not exists public.subscription_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('solo','professional','business')),
  price_uf numeric(8,2) not null check (price_uf > 0),
  payment_method text not null default 'bank_transfer' check (payment_method = 'bank_transfer'),
  status text not null default 'pending' check (status in ('pending','approved','rejected','cancelled')),
  admin_note text,
  created_at timestamptz not null default now(),
  handled_at timestamptz
);

create index if not exists subscription_requests_user_created_idx
  on public.subscription_requests(user_id, created_at desc);

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','solo','professional','business')),
  status text not null default 'free' check (status in ('free','active','pending','past_due','cancelled','expired')),
  payment_method text check (payment_method is null or payment_method = 'bank_transfer'),
  starts_at timestamptz,
  current_period_end timestamptz,
  admin_note text,
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_status_end_idx
  on public.subscriptions(status, current_period_end);

alter table public.subscription_requests enable row level security;
alter table public.subscriptions enable row level security;

-- Permisos REST explícitos; RLS limita cada fila al propietario.
revoke all on public.subscription_requests from anon, public;
revoke all on public.subscriptions from anon, public;
grant select, insert on public.subscription_requests to authenticated;
grant select on public.subscriptions to authenticated;

drop policy if exists "Users read own subscription requests" on public.subscription_requests;
create policy "Users read own subscription requests" on public.subscription_requests
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users create own subscription requests" on public.subscription_requests;
create policy "Users create own subscription requests" on public.subscription_requests
  for insert to authenticated with check (
    auth.uid() = user_id
    and status = 'pending'
    and payment_method = 'bank_transfer'
    and (
      (plan = 'solo' and price_uf = 1.5)
      or (plan = 'professional' and price_uf = 3)
      or (plan = 'business' and price_uf = 6)
    )
  );

drop policy if exists "Users read own subscription" on public.subscriptions;
create policy "Users read own subscription" on public.subscriptions
  for select to authenticated using (auth.uid() = user_id);

-- Não há políticas de UPDATE/DELETE para clientes. A ativação é manual pelo titular da operação
-- no SQL Editor (ou por backend privilegiado), após confirmar a transferência bancária.
