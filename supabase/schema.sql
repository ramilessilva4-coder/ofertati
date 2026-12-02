-- OfertaTI - schema inicial. Ejecutar una sola vez en Supabase SQL Editor.
-- El proyecto usa RLS: los datos de cada proveedor quedan aislados por auth.uid().

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_name text,
  rut text,
  services text,
  experience text,
  certifications text,
  regions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  fit_score smallint check (fit_score between 0 and 100),
  recommendation text check (recommendation in ('GO','NO_GO','REVIEW')),
  result jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists analyses_user_created_idx on public.analyses(user_id, created_at desc);

-- Leads publicitarios: no hay lectura pública. Solo la clave de servidor puede insertar/leer.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  contact_email text not null,
  company_name text not null,
  tender_title text not null,
  fit_score smallint,
  recommendation text,
  result jsonb not null,
  source_excerpt text,
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Límite diario anónimo por IP hasheada, usado únicamente por la ruta pública.
create table if not exists public.public_diagnostic_usage (
  ip_hash text not null,
  usage_date date not null default (now() at time zone 'utc')::date,
  request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (ip_hash, usage_date)
);

create or replace function public.consume_public_diagnostic(p_ip_hash text, p_max_daily integer default 2)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.public_diagnostic_usage (ip_hash, usage_date, request_count, updated_at)
  values (p_ip_hash, (now() at time zone 'utc')::date, 1, now())
  on conflict (ip_hash, usage_date)
  do update set request_count = public.public_diagnostic_usage.request_count + 1, updated_at = now()
  returning request_count into v_count;
  return v_count <= greatest(1, least(p_max_daily, 5));
end;
$$;

revoke all on function public.consume_public_diagnostic(text, integer) from public;
grant execute on function public.consume_public_diagnostic(text, integer) to service_role;

-- Crea automáticamente el perfil al registrar un usuario.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.analyses enable row level security;
alter table public.leads enable row level security;
alter table public.public_diagnostic_usage enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users read own analyses" on public.analyses;
create policy "Users read own analyses" on public.analyses for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users insert own analyses" on public.analyses;
create policy "Users insert own analyses" on public.analyses for insert to authenticated with check (auth.uid() = user_id);

-- No se crean políticas para leads ni public_diagnostic_usage: permanecen privadas.
