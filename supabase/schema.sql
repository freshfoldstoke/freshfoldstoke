-- =============================================================================
--  Fresh Fold Stoke — Supabase schema
--
--  HOW TO RUN
--    1. Open https://supabase.com/dashboard → project "qwstnjlupnfymburefhx"
--    2. SQL Editor → New query → paste this whole file → Run
--       Upgrading an existing project? Also run the files in
--       `supabase/migrations/` in date order (they add the columns/indexes that
--       landed after this file was first applied).
--    3. Then create the admin login (Authentication → Users → Add user)
--         email:    admin@freshfoldstoke.co.uk
--         password: (the password you were given)
--         ✅ Auto Confirm User
--       The `on_auth_user_created` trigger below creates the matching
--       public.profiles row with role = 'admin' automatically.
--
--  Every statement is idempotent, so the file is safe to run more than once.
-- =============================================================================

create extension if not exists "pgcrypto" with schema extensions;

-- -----------------------------------------------------------------------------
--  0. Shared helpers
-- -----------------------------------------------------------------------------

-- Keep `updated_at` accurate without touching the application code.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
--  1. profiles — one row per Supabase Auth user (admin panel access control)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'admin' check (role in ('admin', 'staff')),
  created_at timestamptz not null default now()
);

comment on table public.profiles is
  'Application profile for each Supabase Auth user. role = admin unlocks the /admin panel.';

-- Every new auth user automatically gets a profile row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'admin')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True when the current request is signed in as an admin. SECURITY DEFINER so
-- the check itself is not blocked by the profiles RLS policies (no recursion).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

comment on function public.is_admin() is
  'Returns true when auth.uid() has an admin profile. Used by the RLS policies.';

-- -----------------------------------------------------------------------------
--  2. site_settings — editable business details (key/value, one row per key)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text,
  updated_at timestamptz not null default now()
);

comment on table public.site_settings is
  'Business details shown on the website and used in enquiry emails (key/value).';

drop trigger if exists set_site_settings_updated_at on public.site_settings;
create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
--  3. pricing — the public price list (Admin → Pricing)
-- -----------------------------------------------------------------------------
create table if not exists public.pricing (
  id uuid primary key default gen_random_uuid(),
  service_name text not null,
  capacity text,
  -- Price in pence so money is never stored as a float. NULL = "£TBC".
  price_pence integer check (price_pence is null or price_pence >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.pricing is
  'Machine / service price list. price_pence NULL renders as £TBC on the website.';
comment on column public.pricing.price_pence is
  'Integer pence (450 = £4.50). NULL means the price is not confirmed yet.';

create index if not exists pricing_active_order_idx
  on public.pricing (is_active, sort_order);

drop trigger if exists set_pricing_updated_at on public.pricing;
create trigger set_pricing_updated_at
  before update on public.pricing
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
--  4. services — the service cards (Admin → Services)
-- -----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  -- lucide-react icon name, e.g. 'droplets', 'wind', 'layers', 'bed'.
  icon_name text,
  is_active boolean not null default true,
  is_commercial boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.services is
  'Services offered in the shop. is_commercial marks B2B / trade services.';

create index if not exists services_active_order_idx
  on public.services (is_active, sort_order);

drop trigger if exists set_services_updated_at on public.services;
create trigger set_services_updated_at
  before update on public.services
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
--  5. enquiries — every contact / commercial form submission
-- -----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  -- 'order' = submitted from the public /order form (Phase 2).
  type text not null check (type in ('contact', 'commercial', 'order')),
  full_name text not null,
  business_name text,
  -- Nullable: an order may arrive with a phone number only.
  email text,
  phone text,
  postcode text,
  message text,
  status text not null default 'new'
    check (status in ('new', 'in-progress', 'quoted', 'closed')),

  -- Order-only columns (Phase 2). NULL for contact / commercial rows.
  address text,
  location_url text,
  client_type text check (client_type in ('general', 'commercial')),
  -- [{ "name": "Shirts", "pricePence": 500, "quantity": 2, "lineTotalPence": 1000 }]
  -- — priced by the API route, never by the browser.
  items jsonb,
  total_pence integer check (total_pence is null or total_pence >= 0),
  order_ref text,
  -- When the shop marked the order delivered (Phase 2, part 4). Admin → Revenue
  -- totals every order that has a `dispatched_at`, filed under that date.
  dispatched_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.enquiries is
  'Website enquiries and orders. Written by the public forms, read and updated by admins.';
comment on column public.enquiries.address is
  'Collection address typed into the /order form (orders only).';
comment on column public.enquiries.items is
  'Server-priced snapshot of an order: [{ name, pricePence, quantity, lineTotalPence }].';
comment on column public.enquiries.total_pence is
  'Order total in integer pence, recalculated by the API route.';
comment on column public.enquiries.dispatched_at is
  'When the order was marked Order Dispatched (delivered). Admin → Revenue files the total under this date.';

create index if not exists enquiries_created_at_idx
  on public.enquiries (created_at desc);

create index if not exists enquiries_status_idx
  on public.enquiries (status);

-- Revenue (Phase 2, part 4): delivered orders, newest delivery first.
create index if not exists enquiries_dispatched_at_idx
  on public.enquiries (dispatched_at desc)
  where dispatched_at is not null;

-- The customer quotes this reference back to us ("Track Your Order").
create unique index if not exists enquiries_order_ref_key
  on public.enquiries (order_ref)
  where order_ref is not null;

drop trigger if exists set_enquiries_updated_at on public.enquiries;
create trigger set_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.touch_updated_at();

-- -----------------------------------------------------------------------------
--  6. Row Level Security
--     public / anon  : read the active price list + services + settings,
--                      insert an enquiry. Nothing else.
--     authenticated  : the same, plus full access once profiles.role = 'admin'.
-- -----------------------------------------------------------------------------
alter table public.profiles      enable row level security;
alter table public.site_settings enable row level security;
alter table public.pricing       enable row level security;
alter table public.services      enable row level security;
alter table public.enquiries     enable row level security;

-- profiles --------------------------------------------------------------------
drop policy if exists "profiles: read own row" on public.profiles;
create policy "profiles: read own row"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: admin manage" on public.profiles;
create policy "profiles: admin manage"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- site_settings ---------------------------------------------------------------
drop policy if exists "site_settings: public read" on public.site_settings;
create policy "site_settings: public read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings: admin manage" on public.site_settings;
create policy "site_settings: admin manage"
  on public.site_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- pricing ---------------------------------------------------------------------
drop policy if exists "pricing: public read active" on public.pricing;
create policy "pricing: public read active"
  on public.pricing for select
  to anon, authenticated
  using (is_active);

drop policy if exists "pricing: admin manage" on public.pricing;
create policy "pricing: admin manage"
  on public.pricing for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- services --------------------------------------------------------------------
drop policy if exists "services: public read active" on public.services;
create policy "services: public read active"
  on public.services for select
  to anon, authenticated
  using (is_active);

drop policy if exists "services: admin manage" on public.services;
create policy "services: admin manage"
  on public.services for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- enquiries -------------------------------------------------------------------
drop policy if exists "enquiries: public insert" on public.enquiries;
create policy "enquiries: public insert"
  on public.enquiries for insert
  to anon, authenticated
  with check (true);

drop policy if exists "enquiries: admin read" on public.enquiries;
create policy "enquiries: admin read"
  on public.enquiries for select
  to authenticated
  using (public.is_admin());

drop policy if exists "enquiries: admin update" on public.enquiries;
create policy "enquiries: admin update"
  on public.enquiries for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "enquiries: admin delete" on public.enquiries;
create policy "enquiries: admin delete"
  on public.enquiries for delete
  to authenticated
  using (public.is_admin());

-- Explicit grants (Supabase already grants these to anon/authenticated; being
-- explicit keeps the intent readable and survives future project settings).
grant usage on schema public to anon, authenticated;
grant select on public.pricing, public.services, public.site_settings to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update on public.enquiries to authenticated;
grant select on public.profiles to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
--  7. Seed data — only inserted when the table is still empty, so re-running
--     this file never duplicates rows or overwrites real content.
-- -----------------------------------------------------------------------------
insert into public.pricing (service_name, capacity, price_pence, sort_order)
select *
from (
  values
    ('Self-Service Wash',   '8 kg',             null::integer, 1),
    ('Self-Service Wash',   '12 kg',            null::integer, 2),
    ('Large-Load Wash',     '18 kg',            null::integer, 3),
    ('Self-Service Drying', '10 kg',            null::integer, 4),
    ('Self-Service Drying', '15 kg',            null::integer, 5),
    ('Duvet & Bedding',     'Single / Double',  null::integer, 6)
) as seed (service_name, capacity, price_pence, sort_order)
where not exists (select 1 from public.pricing);

insert into public.services (title, description, icon_name, sort_order)
select *
from (
  values
    ('Self-Service Washing',
     'Take control with our easy-to-use washing machines — perfect for a quick, affordable wash.',
     'droplets', 1),
    ('Self-Service Drying',
     'High-efficiency dryers that leave your clothes warm, dry and ready to go in no time.',
     'wind', 2),
    ('Large-Load Washing',
     'Extra-large drums built for bigger loads, busy families and bulky everyday items.',
     'layers', 3),
    ('Duvet & Bedding Washing',
     'Give duvets, blankets and bedding a deep, refreshing clean in our oversized machines.',
     'bed', 4)
) as seed (title, description, icon_name, sort_order)
where not exists (select 1 from public.services);

insert into public.site_settings (key, value)
values
  ('business_name',   'Fresh Fold'),
  ('phone',           '07541 907685'),
  ('email',           'freshfoldstoke@gmail.com'),
  ('address',         '27 Ford Green Road, Stoke on Trent, ST6 1NT'),
  ('parking',         'Free customer parking is available on site.'),
  ('opening_hours',   'Mon–Fri 7:00am – 8:00pm · Sat 7:00am – 7:00pm · Sun 9:00am – 5:00pm'),
  ('directions_url',  'https://goo.gl/maps/hUUrjSD6GTsS5b2f8'),
  ('whatsapp',        '+44 7541 907685'),
  -- Top bar (rendered above the navbar on every website page).
  ('top_bar_address', '27 Ford Green Road, Stoke on Trent, ST6 1NT'),
  ('top_bar_phone',   '07541 907685'),
  -- Social profiles. Empty = the icon links to "#" until the real URL is set.
  ('social_facebook',  ''),
  ('social_instagram', ''),
  ('social_twitter',   ''),
  ('social_youtube',   ''),
  -- Website colour theme (Admin → Settings → "Website Appearance"): one of
  -- classic | emerald | sunset | royal. Palettes: src/app/globals.css.
  ('theme',            'classic'),
  -- Website look (Admin → Web Decoration): white | current | modern.
  -- `src/lib/decoration.ts` maps legacy `on`/`off` rows from the old switch,
  -- and `src/app/globals.css` holds the `.ff-deco` / `.ff-deco-modern` skins.
  ('decoration',       'white'),
  -- Items + rates on the public /order form (Admin → Settings → "Order Items &
  -- Pricing" rewrites this JSON row). Each item carries a General and a
  -- Commercial rate; `isActive: false` hides it from /order. `src/lib/order-items.ts`
  -- is the fallback, and legacy rows that only have `pricePence` still parse.
  ('order_items',     '[{"name":"Pillow","priceGeneralPence":500,"priceCommercialPence":500,"isActive":true},{"name":"Bed Sheets","priceGeneralPence":500,"priceCommercialPence":500,"isActive":true},{"name":"Pants","priceGeneralPence":500,"priceCommercialPence":500,"isActive":true},{"name":"Shirts","priceGeneralPence":500,"priceCommercialPence":500,"isActive":true},{"name":"Trousers","priceGeneralPence":500,"priceCommercialPence":500,"isActive":true},{"name":"Duvet","priceGeneralPence":500,"priceCommercialPence":500,"isActive":true}]')
on conflict (key) do nothing;

-- -----------------------------------------------------------------------------
--  8. Give the admin account its profile (run after the user exists in
--     Authentication → Users; the trigger covers users created later).
-- -----------------------------------------------------------------------------
insert into public.profiles (id, email, role)
select u.id, u.email, 'admin'
from auth.users u
where lower(u.email) = lower('admin@freshfoldstoke.co.uk')
on conflict (id) do update
  set email = excluded.email,
      role  = 'admin';

-- -----------------------------------------------------------------------------
--  9. Sanity check — should return one row per table with a non-zero count.
-- -----------------------------------------------------------------------------
select 'profiles'      as table_name, count(*) as rows from public.profiles
union all select 'site_settings', count(*) from public.site_settings
union all select 'pricing',       count(*) from public.pricing
union all select 'services',      count(*) from public.services
union all select 'enquiries',     count(*) from public.enquiries;
