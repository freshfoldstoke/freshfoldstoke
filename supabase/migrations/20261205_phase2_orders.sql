-- =============================================================================
--  Phase 2 (part 1) — online orders, top bar + social links
--
--  HOW TO RUN
--    Supabase dashboard → SQL Editor → New query → paste → Run.
--    Every statement is idempotent, so it is safe to run more than once.
--
--  What this does
--    1. Lets `enquiries` store an order (`type = 'order'`) — the form on
--       /order writes these rows, and `email` becomes optional because the
--       order form only insists on a phone number.
--    2. Adds the order-only columns the form fills in.
--    3. Seeds the top bar / social settings read by `TopBar` and the floating
--       WhatsApp widget, and corrects the address + directions link.
-- =============================================================================

-- 1. Orders -------------------------------------------------------------------
-- Reach of the old constraint: ('contact', 'commercial').
alter table public.enquiries drop constraint if exists enquiries_type_check;
alter table public.enquiries add constraint enquiries_type_check
  check (type in ('contact', 'commercial', 'order'));

-- Orders can arrive with a phone number only, so the email is no longer
-- mandatory. Contact and commercial submissions still always send one.
alter table public.enquiries alter column email drop not null;

-- 2. Order-only columns -------------------------------------------------------
alter table public.enquiries add column if not exists address text;
alter table public.enquiries add column if not exists location_url text;
alter table public.enquiries add column if not exists client_type text;
-- `items` = [{ "name": "Shirts", "pricePence": 500 }, ...] — priced server-side.
alter table public.enquiries add column if not exists items jsonb;
alter table public.enquiries add column if not exists total_pence integer;
alter table public.enquiries add column if not exists order_ref text;

alter table public.enquiries drop constraint if exists enquiries_client_type_check;
alter table public.enquiries add constraint enquiries_client_type_check
  check (client_type is null or client_type in ('general', 'commercial'));

alter table public.enquiries drop constraint if exists enquiries_total_pence_check;
alter table public.enquiries add constraint enquiries_total_pence_check
  check (total_pence is null or total_pence >= 0);

-- The customer quotes this reference back to us ("Track Your Order").
create unique index if not exists enquiries_order_ref_key
  on public.enquiries (order_ref)
  where order_ref is not null;

comment on column public.enquiries.address is
  'Collection address typed into the /order form (orders only).';
comment on column public.enquiries.location_url is
  'Google Maps / share link the customer pasted in (orders only).';
comment on column public.enquiries.items is
  'Server-priced snapshot of the order: [{ name, pricePence }].';
comment on column public.enquiries.total_pence is
  'Order total in integer pence, recalculated by the API route.';

-- 3. Business details ---------------------------------------------------------
-- Top bar, social links and WhatsApp widget (Admin → Settings edits the same
-- keys). Empty social value = the icon links to "#" until the profile is sent.
insert into public.site_settings (key, value)
values
  ('top_bar_address', '27 Ford Green Road, Stoke on Trent, ST6 1NT'),
  ('top_bar_phone', '07541 907685'),
  ('whatsapp', '+44 7541 907685'),
  ('social_facebook', ''),
  ('social_instagram', ''),
  ('social_twitter', ''),
  ('social_youtube', '')
on conflict (key) do nothing;

-- Correct the details that were placeholders in the first release.
update public.site_settings
set value = '27 Ford Green Road, Stoke on Trent, ST6 1NT'
where key = 'address';

update public.site_settings
set value = 'https://goo.gl/maps/hUUrjSD6GTsS5b2f8'
where key = 'directions_url';

-- Only replace the phone when it is still the original placeholder.
update public.site_settings
set value = '07541 907685'
where key = 'phone' and value = '01782 000000';

-- 4. Order stages -------------------------------------------------------------
-- Admin → Orders moves an order through four stages, but they are stored in the
-- existing `status` column — no new column and no new constraint, so nothing to
-- run here. The mapping lives in `src/lib/order-status.ts`:
--
--   Message Received (new)           Order Received   (quoted)
--   Order Approved   (in-progress)   Order Dispatched (closed)
--
-- Keeping the original values means the pre-existing enquiries list, filters and
-- counts keep working exactly as they did.

-- 5. Order catalogue ----------------------------------------------------------
-- Items + prices on the public /order form. Admin → Settings → "Order items"
-- rewrites this single JSON row, so the shop can add an item or change a price
-- without a schema change. `src/lib/order-items.ts` holds the same list as the
-- fallback used when this row is missing.
insert into public.site_settings (key, value)
values (
  'order_items',
  '[{"name":"Pillow","pricePence":500},{"name":"Bed Sheets","pricePence":500},{"name":"Pants","pricePence":500},{"name":"Shirts","pricePence":500},{"name":"Trousers","pricePence":500},{"name":"Duvet","pricePence":500}]'
)
on conflict (key) do nothing;

