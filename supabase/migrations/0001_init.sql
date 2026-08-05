-- =====================================================================
-- Jaraqui — Cozinha Amazônica
-- Migration 0001: schema, RLS, Storage e seed de configurações
-- Rode este arquivo inteiro no SQL Editor do Supabase.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------

create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  sort_order int  not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.categories(id) on delete restrict,
  name         text not null,
  description  text not null default '',
  price_cents  int  not null check (price_cents >= 0),
  image_url    text,
  is_available boolean not null default true,
  is_featured  boolean not null default false,
  sort_order   int     not null default 0,
  spicy        boolean not null default false,
  vegetarian   boolean not null default false,
  vegan        boolean not null default false,
  allergens    text[]  not null default '{}',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists products_category_id_idx on public.products (category_id);

create table if not exists public.settings (
  id                 int primary key default 1,
  restaurant_name    text not null,
  whatsapp_number    text not null,
  address            text not null,
  maps_url           text,
  hours              jsonb not null default '{}'::jsonb,
  delivery_fee_cents int  not null default 0,
  min_order_cents    int  not null default 0,
  currency           text not null default 'BRL',
  constraint settings_singleton check (id = 1)
);

-- ---------------------------------------------------------------------
-- Trigger: manter updated_at atualizado em products
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security
--   Leitura: pública (cardápio é aberto).
--   Escrita: apenas usuários autenticados (o administrador).
-- ---------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.settings   enable row level security;

-- Leitura pública
drop policy if exists "categories public read" on public.categories;
create policy "categories public read"
  on public.categories for select using (true);

drop policy if exists "products public read" on public.products;
create policy "products public read"
  on public.products for select using (true);

drop policy if exists "settings public read" on public.settings;
create policy "settings public read"
  on public.settings for select using (true);

-- Escrita autenticada
drop policy if exists "categories write" on public.categories;
create policy "categories write"
  on public.categories for all to authenticated using (true) with check (true);

drop policy if exists "products write" on public.products;
create policy "products write"
  on public.products for all to authenticated using (true) with check (true);

drop policy if exists "settings update" on public.settings;
create policy "settings update"
  on public.settings for update to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------
-- Storage: bucket público para imagens de produtos
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product images public read" on storage.objects;
create policy "product images public read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product images authenticated insert" on storage.objects;
create policy "product images authenticated insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product images authenticated update" on storage.objects;
create policy "product images authenticated update"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product images authenticated delete" on storage.objects;
create policy "product images authenticated delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images');

-- ---------------------------------------------------------------------
-- Seed: configurações do restaurante (dados fictícios)
-- ---------------------------------------------------------------------

insert into public.settings
  (id, restaurant_name, whatsapp_number, address, maps_url, hours,
   delivery_fee_cents, min_order_cents, currency)
values (
  1,
  'Jaraqui — Cozinha Amazônica',
  '5592999999999',
  'Rua dos Barés, 120 — Centro, Manaus - AM',
  'https://www.google.com/maps?q=Manaus+AM',
  '{
     "seg": {"open": "11:00", "close": "15:00", "closed": false},
     "ter": {"open": "11:00", "close": "15:00", "closed": false},
     "qua": {"open": "11:00", "close": "15:00", "closed": false},
     "qui": {"open": "11:00", "close": "23:00", "closed": false},
     "sex": {"open": "11:00", "close": "23:00", "closed": false},
     "sab": {"open": "11:00", "close": "23:00", "closed": false},
     "dom": {"open": "11:00", "close": "16:00", "closed": false}
   }'::jsonb,
  600,
  0,
  'BRL'
)
on conflict (id) do nothing;
