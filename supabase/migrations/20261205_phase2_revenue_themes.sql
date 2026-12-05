-- =============================================================================
--  Phase 2 (part 4) — revenue reporting + website themes
--
--  HOW TO RUN
--    Supabase dashboard → SQL Editor → New query → paste → Run.
--    Every statement is idempotent, so it is safe to run more than once.
--
--  What this does
--    1. Adds `enquiries.dispatched_at` — the day an order was marked
--       "Order Dispatched" (delivered). Admin → Orders stamps it automatically
--       and Admin → Revenue files the money under that date.
--    2. Backfills the orders that are already closed, so the first revenue
--       report is not empty (`updated_at` is the closest date the table kept).
--    3. Seeds the `theme` setting read by the root layout
--       (Admin → Settings → "Website Appearance" rewrites it).
-- =============================================================================

-- 1. Delivery date ------------------------------------------------------------
alter table public.enquiries add column if not exists dispatched_at timestamptz;

comment on column public.enquiries.dispatched_at is
  'When the order was marked Order Dispatched (delivered). Admin → Revenue files the total under this date.';

-- Revenue reads the delivered rows; a partial index keeps that cheap as the
-- table grows.
create index if not exists enquiries_dispatched_at_idx
  on public.enquiries (dispatched_at desc)
  where dispatched_at is not null;

-- 2. Backfill -----------------------------------------------------------------
-- An order that is already 'closed' was delivered at some point and the only
-- record of that change is `updated_at`.
update public.enquiries
set dispatched_at = updated_at
where status = 'closed'
  and dispatched_at is null;

-- 3. Website theme ------------------------------------------------------------
-- One of: classic | emerald | sunset | royal. The palettes are CSS variables in
-- `src/app/globals.css`, so switching a theme needs no further SQL.
insert into public.site_settings (key, value)
values ('theme', 'classic')
on conflict (key) do nothing;
