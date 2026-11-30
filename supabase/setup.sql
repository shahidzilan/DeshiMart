-- GENERATED FILE: run `npm run db:setup-sql` to rebuild. Do not edit by hand.
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Run it once on a fresh project.

-- >>> 20261108000001_init.sql
-- =============================================================================
-- Haat marketplace: core schema, helpers, triggers, RLS and business functions
-- =============================================================================

-- ---------- Types ------------------------------------------------------------
create type public.user_role      as enum ('customer', 'vendor', 'admin');
create type public.store_status   as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.product_status as enum ('pending', 'approved', 'rejected');
create type public.product_unit   as enum ('piece', 'kg', 'gram', 'litre', 'dozen');
-- Order matters: enum comparison is used to enforce forward-only status moves.
create type public.order_status   as enum ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
create type public.payment_method as enum ('cod');
create type public.category_slug  as enum ('handicraft', 'gi_product', 'fresh_farm');

-- ---------- Tables -----------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  full_name    text not null default '',
  phone        text,
  role         public.user_role not null default 'customer',
  is_suspended boolean not null default false,
  created_at   timestamptz not null default now()
);

create table public.stores (
  id                uuid primary key default gen_random_uuid(),
  owner_id          uuid not null unique references public.profiles (id) on delete cascade,
  name              text not null check (char_length(name) between 2 and 80),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  owner_name        text not null check (char_length(owner_name) between 2 and 80),
  description       text not null default '' check (char_length(description) <= 600),
  phone             text not null,
  district          text not null,
  address           text not null,
  logo_url          text,
  document_url      text, -- path inside the private vendor-documents bucket
  status            public.store_status not null default 'pending',
  rejection_reason  text,
  suspension_reason text,
  approved_by       uuid references public.profiles (id) on delete set null,
  approved_at       timestamptz,
  commission_rate   numeric(5, 2) not null default 0 check (commission_rate between 0 and 100),
  resubmitted_at    timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index stores_status_idx on public.stores (status);

create table public.categories (
  id               smallint generated always as identity primary key,
  slug             public.category_slug not null unique,
  name             text not null,
  description      text not null default '',
  banner_image_url text,
  sort_order       smallint not null default 0
);

create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  store_id           uuid not null references public.stores (id) on delete cascade,
  category_id        smallint not null references public.categories (id),
  name               text not null check (char_length(name) between 2 and 120),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description        text not null default '' check (char_length(description) <= 4000),
  price              numeric(12, 2) not null check (price > 0),
  unit               public.product_unit not null default 'piece',
  stock              integer not null default 0 check (stock >= 0),
  min_quantity       integer not null default 1 check (min_quantity >= 1),
  origin_district    text,
  harvest_date       date,
  images             text[] not null default '{}' check (cardinality(images) <= 6),
  status             public.product_status not null default 'pending',
  rejection_reason   text,
  is_active          boolean not null default true,
  is_hidden_by_admin boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index products_store_idx on public.products (store_id);
create index products_category_idx on public.products (category_id);
create index products_public_idx on public.products (status, is_active, is_hidden_by_admin);

create table public.cart_items (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  quantity    integer not null check (quantity between 1 and 999),
  created_at  timestamptz not null default now(),
  unique (customer_id, product_id)
);

create sequence public.order_number_seq start 1001;

create table public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_number      text not null unique
                    default ('HT-' || lpad(nextval('public.order_number_seq')::text, 6, '0')),
  customer_id       uuid not null references public.profiles (id) on delete restrict,
  total_amount      numeric(12, 2) not null check (total_amount >= 0),
  delivery_name     text not null,
  delivery_phone    text not null,
  delivery_address  text not null,
  delivery_district text not null,
  delivery_note     text,
  payment_method    public.payment_method not null default 'cod',
  status            public.order_status not null default 'pending',
  confirmed_at      timestamptz,
  shipped_at        timestamptz,
  delivered_at      timestamptz,
  cancelled_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index orders_customer_idx on public.orders (customer_id, created_at desc);

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  product_id   uuid references public.products (id) on delete set null,
  store_id     uuid references public.stores (id) on delete set null,
  product_name text not null,
  product_slug text,
  product_image text,
  unit         public.product_unit not null,
  unit_price   numeric(12, 2) not null,
  quantity     integer not null check (quantity > 0),
  subtotal     numeric(12, 2) not null,
  status       public.order_status not null default 'pending',
  updated_at   timestamptz not null default now()
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_store_idx on public.order_items (store_id, status);

create table public.admin_logs (
  id          bigint generated always as identity primary key,
  admin_id    uuid references public.profiles (id) on delete set null,
  action      text not null,
  target_type text not null,
  target_id   text not null,
  note        text,
  created_at  timestamptz not null default now()
);
create index admin_logs_created_idx on public.admin_logs (created_at desc);

create table public.site_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- Helper functions -------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin' and not is_suspended
  );
$$;

create or replace function public.is_active_user()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and not is_suspended);
$$;

create or replace function public.owns_store(p_store uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.stores where id = p_store and owner_id = (select auth.uid()));
$$;

create or replace function public.owns_approved_store(p_store uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.stores s
    join public.profiles p on p.id = s.owner_id
    where s.id = p_store and s.owner_id = (select auth.uid())
      and s.status = 'approved' and not p.is_suspended
  );
$$;

create or replace function public.is_my_order(p_order uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.orders where id = p_order and customer_id = (select auth.uid()));
$$;

create or replace function public.vendor_in_order(p_order uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.order_items oi
    join public.stores s on s.id = oi.store_id
    where oi.order_id = p_order and s.owner_id = (select auth.uid())
  );
$$;

create or replace function public.store_is_public(p_store uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.stores where id = p_store and status = 'approved');
$$;

create or replace function public.setting_bool(p_key text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select coalesce((select (value #>> '{}')::boolean from public.site_settings where key = p_key), false);
$$;

create or replace function public.log_admin_action(p_action text, p_type text, p_target text, p_note text)
returns void language sql security definer set search_path = ''
as $$
  insert into public.admin_logs (admin_id, action, target_type, target_id, note)
  values ((select auth.uid()), p_action, p_type, p_target, nullif(trim(p_note), ''));
$$;

-- ---------- Triggers ---------------------------------------------------------

-- New auth user -> profile. Only 'customer' or 'vendor' can come from sign-up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  requested text := new.raw_user_meta_data ->> 'role';
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    case when requested = 'vendor' then 'vendor'::public.user_role else 'customer'::public.user_role end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nobody can change a role from the app (admin is promoted in the SQL editor,
-- where auth.uid() is null). Only admins can change suspension.
create or replace function public.protect_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  if new.role is distinct from old.role then
    raise exception 'Roles cannot be changed from the app' using errcode = '42501';
  end if;
  if new.is_suspended is distinct from old.is_suspended and not public.is_admin() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  new.id := old.id;
  new.created_at := old.created_at;
  return new;
end;
$$;

create trigger profiles_protect
  before update on public.profiles
  for each row execute function public.protect_profile();

-- Vendors can never approve themselves. They may only resubmit a rejected store.
create or replace function public.stores_guard()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.updated_at := now();
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.rejection_reason := null;
    new.suspension_reason := null;
    new.approved_by := null;
    new.approved_at := null;
    new.commission_rate := 0;
    return new;
  end if;

  new.id := old.id;
  new.owner_id := old.owner_id;
  new.slug := old.slug;
  new.approved_by := old.approved_by;
  new.approved_at := old.approved_at;
  new.commission_rate := old.commission_rate;
  new.suspension_reason := old.suspension_reason;
  new.created_at := old.created_at;

  if old.status = 'rejected' and new.status = 'pending' then
    new.resubmitted_at := now();
    new.rejection_reason := null;
  elsif new.status is distinct from old.status then
    raise exception 'Only an admin can change store status' using errcode = '42501';
  else
    new.rejection_reason := old.rejection_reason;
  end if;
  return new;
end;
$$;

create trigger stores_guard
  before insert or update on public.stores
  for each row execute function public.stores_guard();

-- Product approval rules (see site setting require_product_approval).
create or replace function public.products_guard()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  needs_approval boolean := public.setting_bool('require_product_approval');
begin
  new.updated_at := now();
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := case when needs_approval then 'pending'::public.product_status else 'approved'::public.product_status end;
    new.is_hidden_by_admin := false;
    new.rejection_reason := null;
    return new;
  end if;

  -- vendors cannot touch moderation fields
  new.id := old.id;
  new.store_id := old.store_id;
  new.slug := old.slug;
  new.status := old.status;
  new.rejection_reason := old.rejection_reason;
  new.is_hidden_by_admin := old.is_hidden_by_admin;
  new.created_at := old.created_at;

  if (new.price, new.images, new.description) is distinct from (old.price, old.images, old.description) then
    if needs_approval or old.status = 'rejected' then
      new.status := 'pending';
      new.rejection_reason := null;
    end if;
  elsif old.status = 'rejected'
    and (new.name, new.category_id, new.unit, new.origin_district, new.harvest_date)
        is distinct from (old.name, old.category_id, old.unit, old.origin_district, old.harvest_date) then
    new.status := 'pending';
    new.rejection_reason := null;
  end if;
  return new;
end;
$$;

create trigger products_guard
  before insert or update on public.products
  for each row execute function public.products_guard();

-- Order status = roll-up of its items. Timestamps record when each stage was reached.
create or replace function public.orders_stamp()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    case new.status
      when 'confirmed' then new.confirmed_at := coalesce(new.confirmed_at, now());
      when 'shipped'   then new.shipped_at   := coalesce(new.shipped_at, now());
                            new.confirmed_at := coalesce(new.confirmed_at, now());
      when 'delivered' then new.delivered_at := coalesce(new.delivered_at, now());
                            new.shipped_at   := coalesce(new.shipped_at, now());
                            new.confirmed_at := coalesce(new.confirmed_at, now());
      when 'cancelled' then new.cancelled_at := coalesce(new.cancelled_at, now());
      else null;
    end case;
  end if;
  return new;
end;
$$;

create trigger orders_stamp
  before update on public.orders
  for each row execute function public.orders_stamp();

create or replace function public.rollup_order_status()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  rolled public.order_status;
begin
  select case
    when bool_and(status = 'cancelled') then 'cancelled'
    when bool_and(status in ('delivered', 'cancelled')) then 'delivered'
    when bool_and(status in ('shipped', 'delivered', 'cancelled')) then 'shipped'
    when bool_and(status in ('confirmed', 'shipped', 'delivered', 'cancelled')) then 'confirmed'
    else 'pending'
  end::public.order_status
  into rolled
  from public.order_items where order_id = new.order_id;

  update public.orders set status = rolled where id = new.order_id and status is distinct from rolled;
  return null;
end;
$$;

create trigger order_items_rollup
  after update of status on public.order_items
  for each row execute function public.rollup_order_status();

-- ---------- Row Level Security -----------------------------------------------
alter table public.profiles      enable row level security;
alter table public.stores        enable row level security;
alter table public.categories    enable row level security;
alter table public.products      enable row level security;
alter table public.cart_items    enable row level security;
alter table public.orders        enable row level security;
alter table public.order_items   enable row level security;
alter table public.admin_logs    enable row level security;
alter table public.site_settings enable row level security;

-- profiles
create policy profiles_select on public.profiles for select
  using (id = (select auth.uid()) or public.is_admin());
create policy profiles_update_own on public.profiles for update
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- stores
create policy stores_select on public.stores for select
  using (status = 'approved' or owner_id = (select auth.uid()) or public.is_admin());
create policy stores_insert_vendor on public.stores for insert
  with check (
    owner_id = (select auth.uid())
    and exists (select 1 from public.profiles p
                where p.id = (select auth.uid()) and p.role = 'vendor' and not p.is_suspended)
  );
create policy stores_update_own on public.stores for update
  using (owner_id = (select auth.uid()) and public.is_active_user())
  with check (owner_id = (select auth.uid()));

-- categories
create policy categories_select on public.categories for select using (true);

-- products: public only when store approved + product approved + active + not hidden
create policy products_select on public.products for select
  using (
    (status = 'approved' and is_active and not is_hidden_by_admin and public.store_is_public(store_id))
    or public.owns_store(store_id)
    or public.is_admin()
  );
create policy products_insert_vendor on public.products for insert
  with check (public.owns_approved_store(store_id));
create policy products_update_vendor on public.products for update
  using (public.owns_approved_store(store_id))
  with check (public.owns_approved_store(store_id));
create policy products_delete_vendor on public.products for delete
  using (public.owns_approved_store(store_id));

-- cart
create policy cart_select on public.cart_items for select
  using (customer_id = (select auth.uid()));
create policy cart_insert on public.cart_items for insert
  with check (customer_id = (select auth.uid()) and public.is_active_user());
create policy cart_update on public.cart_items for update
  using (customer_id = (select auth.uid())) with check (customer_id = (select auth.uid()));
create policy cart_delete on public.cart_items for delete
  using (customer_id = (select auth.uid()));

-- orders: customer, admin, and vendors who have items in the order
create policy orders_select on public.orders for select
  using (
    customer_id = (select auth.uid())
    or public.is_admin()
    or public.vendor_in_order(id)
  );

-- order items: customer of the order, the vendor of the item, admin
create policy order_items_select on public.order_items for select
  using (
    public.is_admin()
    or public.owns_store(store_id)
    or public.is_my_order(order_id)
  );

-- admin logs and settings
create policy admin_logs_select on public.admin_logs for select using (public.is_admin());
create policy site_settings_select on public.site_settings for select using (true);

-- ---------- Business functions (all writes that need atomicity) -------------

-- Checkout: validates stock, creates one order with items per store, decrements stock, clears cart.
create or replace function public.place_order(
  p_name text, p_phone text, p_address text, p_district text, p_note text default null
)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_order uuid;
  v_total numeric(12, 2) := 0;
  r record;
  v_count int := 0;
begin
  if v_uid is null then
    raise exception 'Please log in to place an order' using errcode = '42501';
  end if;
  if not public.is_active_user() then
    raise exception 'Your account is suspended' using errcode = '42501';
  end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_phone), '') = ''
     or coalesce(trim(p_address), '') = '' or coalesce(trim(p_district), '') = '' then
    raise exception 'Delivery details are incomplete' using errcode = '22023';
  end if;

  -- lock products in a stable order to avoid deadlocks between concurrent checkouts
  for r in
    select c.quantity, p.id, p.name, p.stock, p.min_quantity, p.price,
           p.status, p.is_active, p.is_hidden_by_admin, s.status as store_status
    from public.cart_items c
    join public.products p on p.id = c.product_id
    join public.stores s on s.id = p.store_id
    where c.customer_id = v_uid
    order by p.id
    for update of p
  loop
    v_count := v_count + 1;
    if r.status <> 'approved' or not r.is_active or r.is_hidden_by_admin or r.store_status <> 'approved' then
      raise exception '"%" is no longer available. Remove it from your cart to continue.', r.name using errcode = 'P0001';
    end if;
    if r.quantity > r.stock then
      raise exception 'Only % left of "%". Please lower the quantity.', r.stock, r.name using errcode = 'P0001';
    end if;
    if r.quantity < r.min_quantity then
      raise exception 'The minimum order for "%" is %.', r.name, r.min_quantity using errcode = 'P0001';
    end if;
    v_total := v_total + r.price * r.quantity;
  end loop;

  if v_count = 0 then
    raise exception 'Your cart is empty' using errcode = 'P0001';
  end if;

  insert into public.orders (customer_id, total_amount, delivery_name, delivery_phone,
                             delivery_address, delivery_district, delivery_note)
  values (v_uid, v_total, trim(p_name), trim(p_phone), trim(p_address), trim(p_district), nullif(trim(p_note), ''))
  returning id into v_order;

  insert into public.order_items (order_id, product_id, store_id, product_name, product_slug, product_image,
                                  unit, unit_price, quantity, subtotal)
  select v_order, p.id, p.store_id, p.name, p.slug, p.images[1], p.unit, p.price, c.quantity, p.price * c.quantity
  from public.cart_items c join public.products p on p.id = c.product_id
  where c.customer_id = v_uid;

  update public.products p
  set stock = p.stock - c.quantity
  from public.cart_items c
  where c.customer_id = v_uid and c.product_id = p.id;

  delete from public.cart_items where customer_id = v_uid;

  return v_order;
end;
$$;

-- Vendor (or admin) moves one order item forward, or cancels it (restocks).
create or replace function public.set_order_item_status(p_item uuid, p_status public.order_status)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  it record;
begin
  select oi.*, s.owner_id into it
  from public.order_items oi
  left join public.stores s on s.id = oi.store_id
  where oi.id = p_item
  for update of oi;

  if not found then
    raise exception 'Order item not found' using errcode = 'P0002';
  end if;
  if not (it.owner_id = (select auth.uid()) and public.is_active_user()) and not public.is_admin() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  if it.status in ('delivered', 'cancelled') then
    raise exception 'This item is already closed' using errcode = 'P0001';
  end if;

  if p_status = 'cancelled' then
    if it.status not in ('pending', 'confirmed') then
      raise exception 'Shipped items cannot be cancelled' using errcode = 'P0001';
    end if;
    update public.products set stock = stock + it.quantity where id = it.product_id;
  elsif p_status <= it.status then
    raise exception 'Status can only move forward' using errcode = 'P0001';
  end if;

  update public.order_items set status = p_status, updated_at = now() where id = p_item;

  if public.is_admin() and it.owner_id is distinct from (select auth.uid()) then
    perform public.log_admin_action('order_item.' || p_status::text, 'order_item', p_item::text, null);
  end if;
end;
$$;

-- Customer cancels their whole order while every item is still pending.
create or replace function public.cancel_my_order(p_order uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  o record;
begin
  select * into o from public.orders where id = p_order for update;
  if not found or o.customer_id <> (select auth.uid()) then
    raise exception 'Order not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.order_items where order_id = p_order and status <> 'pending') then
    raise exception 'This order is already being processed and can no longer be cancelled' using errcode = 'P0001';
  end if;

  update public.products p set stock = p.stock + oi.quantity
  from public.order_items oi where oi.order_id = p_order and oi.product_id = p.id;

  update public.order_items set status = 'cancelled', updated_at = now() where order_id = p_order;
end;
$$;

-- ----- Admin actions (each one writes to admin_logs in the same transaction) --

create or replace function public.admin_review_store(p_store uuid, p_action text, p_reason text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  s record;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  select * into s from public.stores where id = p_store for update;
  if not found then
    raise exception 'Store not found' using errcode = 'P0002';
  end if;

  case p_action
    when 'approve' then
      if s.status not in ('pending', 'rejected') then
        raise exception 'Only pending or rejected stores can be approved' using errcode = 'P0001';
      end if;
      update public.stores set status = 'approved', rejection_reason = null,
        approved_by = (select auth.uid()), approved_at = now() where id = p_store;
    when 'reject' then
      if coalesce(trim(p_reason), '') = '' then
        raise exception 'A reason is required to reject a store' using errcode = '22023';
      end if;
      if s.status <> 'pending' then
        raise exception 'Only pending stores can be rejected' using errcode = 'P0001';
      end if;
      update public.stores set status = 'rejected', rejection_reason = trim(p_reason) where id = p_store;
    when 'suspend' then
      if s.status <> 'approved' then
        raise exception 'Only approved stores can be suspended' using errcode = 'P0001';
      end if;
      update public.stores set status = 'suspended', suspension_reason = nullif(trim(p_reason), '') where id = p_store;
    when 'restore' then
      if s.status <> 'suspended' then
        raise exception 'Only suspended stores can be restored' using errcode = 'P0001';
      end if;
      update public.stores set status = 'approved', suspension_reason = null where id = p_store;
    else
      raise exception 'Unknown action %', p_action using errcode = '22023';
  end case;

  perform public.log_admin_action('store.' || p_action, 'store', p_store::text,
    coalesce(s.name, '') || coalesce(': ' || nullif(trim(p_reason), ''), ''));
end;
$$;

create or replace function public.admin_moderate_product(p_product uuid, p_action text, p_reason text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  p record;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  select * into p from public.products where id = p_product for update;
  if not found then
    raise exception 'Product not found' using errcode = 'P0002';
  end if;

  case p_action
    when 'approve' then update public.products set status = 'approved', rejection_reason = null where id = p_product;
    when 'reject' then
      if coalesce(trim(p_reason), '') = '' then
        raise exception 'A reason is required to reject a product' using errcode = '22023';
      end if;
      update public.products set status = 'rejected', rejection_reason = trim(p_reason) where id = p_product;
    when 'hide'   then update public.products set is_hidden_by_admin = true where id = p_product;
    when 'unhide' then update public.products set is_hidden_by_admin = false where id = p_product;
    when 'delete' then delete from public.products where id = p_product;
    else raise exception 'Unknown action %', p_action using errcode = '22023';
  end case;

  perform public.log_admin_action('product.' || p_action, 'product', p_product::text,
    p.name || coalesce(': ' || nullif(trim(p_reason), ''), ''));
end;
$$;

create or replace function public.admin_set_user_suspended(p_user uuid, p_suspended boolean, p_note text default null)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  target record;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  select * into target from public.profiles where id = p_user;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if target.role = 'admin' then
    raise exception 'Admins cannot be suspended from the app' using errcode = 'P0001';
  end if;
  update public.profiles set is_suspended = p_suspended where id = p_user;
  perform public.log_admin_action(case when p_suspended then 'user.suspend' else 'user.restore' end,
    'user', p_user::text, coalesce(nullif(target.full_name, ''), 'user') || coalesce(': ' || nullif(trim(p_note), ''), ''));
end;
$$;

create or replace function public.admin_set_setting(p_key text, p_value jsonb)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  if p_key not in ('require_product_approval') then
    raise exception 'Unknown setting %', p_key using errcode = '22023';
  end if;
  insert into public.site_settings (key, value, updated_at) values (p_key, p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  perform public.log_admin_action('setting.update', 'setting', p_key, p_value::text);
end;
$$;

create or replace function public.admin_update_category(
  p_id smallint, p_name text, p_description text, p_banner text
)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  if coalesce(trim(p_name), '') = '' then
    raise exception 'Name is required' using errcode = '22023';
  end if;
  update public.categories
  set name = trim(p_name), description = coalesce(trim(p_description), ''), banner_image_url = nullif(trim(p_banner), '')
  where id = p_id;
  if not found then
    raise exception 'Category not found' using errcode = 'P0002';
  end if;
  perform public.log_admin_action('category.update', 'category', p_id::text, trim(p_name));
end;
$$;

-- ---------- Grants -----------------------------------------------------------
grant usage on schema public to anon, authenticated;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.categories, public.stores, public.products, public.site_settings to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant insert, update on public.stores to authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders, public.order_items, public.admin_logs to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin(), public.is_active_user(), public.owns_store(uuid),
  public.owns_approved_store(uuid), public.store_is_public(uuid), public.setting_bool(text),
  public.is_my_order(uuid), public.vendor_in_order(uuid) to anon, authenticated;
grant execute on function
  public.place_order(text, text, text, text, text),
  public.set_order_item_status(uuid, public.order_status),
  public.cancel_my_order(uuid),
  public.admin_review_store(uuid, text, text),
  public.admin_moderate_product(uuid, text, text),
  public.admin_set_user_suspended(uuid, boolean, text),
  public.admin_set_setting(text, jsonb),
  public.admin_update_category(smallint, text, text, text)
to authenticated;


-- >>> 20261108000002_storage.sql
-- =============================================================================
-- Storage buckets and policies
-- Files are always stored under "<user id>/..." so ownership is the first folder.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images',   'product-images',   true,  2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('store-logos',      'store-logos',      true,  1048576, array['image/jpeg', 'image/png', 'image/webp']),
  ('category-banners', 'category-banners', true,  2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('vendor-documents', 'vendor-documents', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Vendors upload into their own folder in the three vendor buckets.
create policy "own folder insert" on storage.objects for insert to authenticated
  with check (
    bucket_id in ('product-images', 'store-logos', 'vendor-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_active_user()
  );

create policy "own folder update" on storage.objects for update to authenticated
  using (
    bucket_id in ('product-images', 'store-logos', 'vendor-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "own folder delete" on storage.objects for delete to authenticated
  using (
    bucket_id in ('product-images', 'store-logos', 'vendor-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Private documents: only the owner and admins can read them.
create policy "vendor documents read" on storage.objects for select to authenticated
  using (
    bucket_id = 'vendor-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin())
  );

-- Category banners: admin only.
create policy "category banners admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'category-banners' and public.is_admin());
create policy "category banners admin update" on storage.objects for update to authenticated
  using (bucket_id = 'category-banners' and public.is_admin());
create policy "category banners admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'category-banners' and public.is_admin());


-- >>> 20261112000001_vendor_details.sql
-- Extra details a seller gives when they sign up, so the admin can review them properly.
create type public.business_type as enum ('individual', 'small_business', 'registered_company', 'cooperative');

alter table public.stores
  add column business_type   public.business_type not null default 'individual',
  add column categories      public.category_slug[] not null default '{}',
  add column trade_licence   text check (trade_licence is null or char_length(trade_licence) between 3 and 40),
  add column social_url      text check (social_url is null or (char_length(social_url) <= 200 and social_url ~ '^https://')),
  add column years_active    smallint check (years_active is null or years_active between 0 and 80);


-- >>> 20261117000001_admin_products.sql
-- Admins can add a product to any store, or edit any product, from the admin panel.
-- Like every other admin action this goes through one SECURITY DEFINER function that re-checks
-- is_admin() and writes to admin_logs in the same transaction. Vendors' own RLS is unchanged.
-- A product an admin adds is approved at once; an admin edit keeps its moderation state.

create or replace function public.admin_save_product(p_product uuid, p_store uuid, p_data jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
  v_name text;
  v_images text[] := array(select jsonb_array_elements_text(coalesce(p_data -> 'images', '[]'::jsonb)));
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if p_product is null then
    if not exists (select 1 from public.stores where id = p_store) then
      raise exception 'Store not found' using errcode = 'P0002';
    end if;
    insert into public.products (store_id, category_id, name, slug, description, price, unit, stock,
      min_quantity, origin_district, harvest_date, images, is_active, status)
    values (
      p_store,
      (p_data ->> 'category_id')::smallint,
      p_data ->> 'name',
      p_data ->> 'slug',
      coalesce(p_data ->> 'description', ''),
      (p_data ->> 'price')::numeric,
      (p_data ->> 'unit')::public.product_unit,
      (p_data ->> 'stock')::integer,
      (p_data ->> 'min_quantity')::integer,
      nullif(p_data ->> 'origin_district', ''),
      (p_data ->> 'harvest_date')::date,
      v_images,
      coalesce((p_data ->> 'is_active')::boolean, true),
      'approved'
    )
    returning id, name into v_id, v_name;
    perform public.log_admin_action('product.create', 'product', v_id::text, v_name);
  else
    update public.products set
      category_id     = (p_data ->> 'category_id')::smallint,
      name            = p_data ->> 'name',
      description     = coalesce(p_data ->> 'description', ''),
      price           = (p_data ->> 'price')::numeric,
      unit            = (p_data ->> 'unit')::public.product_unit,
      stock           = (p_data ->> 'stock')::integer,
      min_quantity    = (p_data ->> 'min_quantity')::integer,
      origin_district = nullif(p_data ->> 'origin_district', ''),
      harvest_date    = (p_data ->> 'harvest_date')::date,
      images          = v_images,
      is_active       = coalesce((p_data ->> 'is_active')::boolean, true)
    where id = p_product
    returning id, name into v_id, v_name;
    if v_id is null then
      raise exception 'Product not found' using errcode = 'P0002';
    end if;
    perform public.log_admin_action('product.edit', 'product', v_id::text, v_name);
  end if;
  return v_id;
end;
$$;

revoke execute on function public.admin_save_product(uuid, uuid, jsonb) from public, anon;
grant execute on function public.admin_save_product(uuid, uuid, jsonb) to authenticated;


-- >>> 20261130000001_reviews.sql
-- Reviews and star ratings (the client's FR-C4 and FR-C8): a customer rates a product 1 to 5 stars,
-- with an optional comment, only once it has been delivered to them; one review per product, which
-- they can edit or delete. product_ratings keeps each product's average and count (maintained by a
-- trigger) so product cards show stars without counting reviews on every page view.
-- Also: new order numbers start with DM- (Deshi Mart); older HT- numbers stay as they are.

alter table public.orders
  alter column order_number set default ('DM-' || lpad(nextval('public.order_number_seq')::text, 6, '0'));

create table public.reviews (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  customer_id   uuid not null references public.profiles (id) on delete cascade,
  reviewer_name text not null default '',
  rating        smallint not null check (rating between 1 and 5),
  comment       text not null default '' check (char_length(comment) <= 1000),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (product_id, customer_id)
);
create index reviews_product_idx on public.reviews (product_id, created_at desc);

create table public.product_ratings (
  product_id   uuid primary key references public.products (id) on delete cascade,
  rating_avg   numeric(2, 1) not null default 0,
  rating_count integer not null default 0
);

-- Has the signed-in customer received this product (an item of theirs marked delivered)?
create or replace function public.has_received(p_product uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.customer_id = (select auth.uid())
      and oi.product_id = p_product
      and oi.status = 'delivered'
  );
$$;

-- The shown name ("Rina A.") comes from the reviewer's profile, never from the request,
-- and a review cannot be moved to another product or person.
create or replace function public.reviews_guard()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  n text;
begin
  if tg_op = 'UPDATE' then
    new.product_id := old.product_id;
    new.customer_id := old.customer_id;
    new.created_at := old.created_at;
  end if;
  select trim(p.full_name) into n from public.profiles p where p.id = new.customer_id;
  new.reviewer_name := case
    when coalesce(n, '') = '' then 'Customer'
    when position(' ' in n) > 0 then split_part(n, ' ', 1) || ' ' || left(regexp_replace(n, '^.*\s', ''), 1) || '.'
    else n
  end;
  new.comment := trim(new.comment);
  new.updated_at := now();
  return new;
end;
$$;

create trigger reviews_guard
  before insert or update on public.reviews
  for each row execute function public.reviews_guard();

create or replace function public.refresh_product_rating()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  pid uuid := coalesce(new.product_id, old.product_id);
begin
  -- skipped while the product itself is being deleted (its reviews go with it)
  insert into public.product_ratings (product_id, rating_avg, rating_count)
  select pid, coalesce(round(avg(r.rating), 1), 0), count(r.id)
  from public.reviews r
  where r.product_id = pid
  having exists (select 1 from public.products where id = pid)
  on conflict (product_id) do update
    set rating_avg = excluded.rating_avg, rating_count = excluded.rating_count;
  return null;
end;
$$;

create trigger reviews_rating
  after insert or update or delete on public.reviews
  for each row execute function public.refresh_product_rating();

alter table public.reviews enable row level security;
alter table public.product_ratings enable row level security;

create policy reviews_select on public.reviews for select using (true);
create policy reviews_insert on public.reviews for insert
  with check (customer_id = (select auth.uid()) and public.is_active_user() and public.has_received(product_id));
create policy reviews_update on public.reviews for update
  using (customer_id = (select auth.uid()) and public.is_active_user())
  with check (customer_id = (select auth.uid()));
create policy reviews_delete on public.reviews for delete
  using (customer_id = (select auth.uid()) or public.is_admin());
create policy product_ratings_select on public.product_ratings for select using (true);

grant select on public.reviews, public.product_ratings to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

revoke execute on function public.has_received(uuid), public.reviews_guard(), public.refresh_product_rating() from public, anon;
grant execute on function public.has_received(uuid) to authenticated;


-- >>> 20261130000002_round2.sql
-- Round 2 of the client's Deshimart requirements:
--   1. Homepage promotional banners the admin manages (FR-A6), seeded with the three current slides.
--   2. The admin can remove a customer account (FR-A3), but never one with orders (sellers need them).
--   3. GI products can show their GI certificate or registration number.
-- Admin writes go through SECURITY DEFINER functions that re-check is_admin() and log to admin_logs.

-- 1. Banners --------------------------------------------------------------------------------------
create table public.banners (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (char_length(title) between 2 and 80),
  body       text not null default '' check (char_length(body) <= 200),
  cta_label  text not null check (char_length(cta_label) between 2 and 30),
  cta_href   text not null check (cta_href ~ '^/' and char_length(cta_href) <= 200),
  image_url  text not null check (image_url ~ '^https://' and char_length(image_url) <= 500),
  tone       text not null default 'ink' check (tone in ('ink', 'forest')),
  sort_order smallint not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.banners enable row level security;
create policy banners_select on public.banners for select using (is_active or public.is_admin());
grant select on public.banners to anon, authenticated;

insert into public.banners (title, body, cta_label, cta_href, image_url, tone, sort_order) values
  ('Handicraft, GI products and farm food from Bangladesh',
   'Sold by the people who make and grow them. Cash on delivery anywhere in Bangladesh.',
   'Start shopping', '/#featured',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Hands_and_threads.jpg/1920px-Hands_and_threads.jpg', 'ink', 1),
  ('Fresh from the farm',
   'Mangoes, honey, eggs and vegetables, each listed with the day it was picked.',
   'Shop fresh farm', '/category/fresh-farm',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/A_%27Himsagar%27_mango.jpg/1280px-A_%27Himsagar%27_mango.jpg', 'forest', 2),
  ('Sell on Deshi Mart',
   'Farmers, artisans and GI producers: open your own store and take orders from across Bangladesh.',
   'Join as a vendor', '/signup?role=vendor',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Sheetal_Pati_Sunamganj.jpg/1280px-Sheetal_Pati_Sunamganj.jpg', 'ink', 3);

create or replace function public.admin_save_banner(p_id uuid, p_data jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
  v_title text;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  if p_id is null then
    insert into public.banners (title, body, cta_label, cta_href, image_url, tone, sort_order, is_active)
    values (p_data ->> 'title', coalesce(p_data ->> 'body', ''), p_data ->> 'cta_label', p_data ->> 'cta_href',
      p_data ->> 'image_url', coalesce(p_data ->> 'tone', 'ink'), coalesce((p_data ->> 'sort_order')::smallint, 0),
      coalesce((p_data ->> 'is_active')::boolean, true))
    returning id, title into v_id, v_title;
    perform public.log_admin_action('banner.create', 'banner', v_id::text, v_title);
  else
    update public.banners set
      title = p_data ->> 'title',
      body = coalesce(p_data ->> 'body', ''),
      cta_label = p_data ->> 'cta_label',
      cta_href = p_data ->> 'cta_href',
      image_url = p_data ->> 'image_url',
      tone = coalesce(p_data ->> 'tone', 'ink'),
      sort_order = coalesce((p_data ->> 'sort_order')::smallint, 0),
      is_active = coalesce((p_data ->> 'is_active')::boolean, true),
      updated_at = now()
    where id = p_id
    returning id, title into v_id, v_title;
    if v_id is null then
      raise exception 'Banner not found' using errcode = 'P0002';
    end if;
    perform public.log_admin_action('banner.edit', 'banner', v_id::text, v_title);
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_delete_banner(p_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_title text;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  delete from public.banners where id = p_id returning title into v_title;
  if v_title is null then
    raise exception 'Banner not found' using errcode = 'P0002';
  end if;
  perform public.log_admin_action('banner.delete', 'banner', p_id::text, v_title);
end;
$$;

-- 2. Removing a customer account -----------------------------------------------------------------
create or replace function public.admin_remove_user(p_user uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  target record;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  select * into target from public.profiles where id = p_user;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if target.role <> 'customer' then
    raise exception 'Only customer accounts can be removed; suspend sellers and their stores instead' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.orders where customer_id = p_user) then
    raise exception 'This customer has orders, which sellers need to keep; suspend them instead' using errcode = 'P0001';
  end if;
  perform public.log_admin_action('user.remove', 'user', p_user::text, coalesce(nullif(target.full_name, ''), 'customer'));
  delete from auth.users where id = p_user; -- the profile, cart and reviews go with it
end;
$$;

-- 3. GI certificate ----------------------------------------------------------------------------------
alter table public.products
  add column gi_certificate text check (gi_certificate is null or char_length(gi_certificate) between 2 and 60);

-- the admin's add/edit product function now saves the GI certificate too
create or replace function public.admin_save_product(p_product uuid, p_store uuid, p_data jsonb)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
  v_name text;
  v_images text[] := array(select jsonb_array_elements_text(coalesce(p_data -> 'images', '[]'::jsonb)));
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode = '42501';
  end if;

  if p_product is null then
    if not exists (select 1 from public.stores where id = p_store) then
      raise exception 'Store not found' using errcode = 'P0002';
    end if;
    insert into public.products (store_id, category_id, name, slug, description, price, unit, stock,
      min_quantity, origin_district, harvest_date, gi_certificate, images, is_active, status)
    values (
      p_store,
      (p_data ->> 'category_id')::smallint,
      p_data ->> 'name',
      p_data ->> 'slug',
      coalesce(p_data ->> 'description', ''),
      (p_data ->> 'price')::numeric,
      (p_data ->> 'unit')::public.product_unit,
      (p_data ->> 'stock')::integer,
      (p_data ->> 'min_quantity')::integer,
      nullif(p_data ->> 'origin_district', ''),
      (p_data ->> 'harvest_date')::date,
      nullif(p_data ->> 'gi_certificate', ''),
      v_images,
      coalesce((p_data ->> 'is_active')::boolean, true),
      'approved'
    )
    returning id, name into v_id, v_name;
    perform public.log_admin_action('product.create', 'product', v_id::text, v_name);
  else
    update public.products set
      category_id     = (p_data ->> 'category_id')::smallint,
      name            = p_data ->> 'name',
      description     = coalesce(p_data ->> 'description', ''),
      price           = (p_data ->> 'price')::numeric,
      unit            = (p_data ->> 'unit')::public.product_unit,
      stock           = (p_data ->> 'stock')::integer,
      min_quantity    = (p_data ->> 'min_quantity')::integer,
      origin_district = nullif(p_data ->> 'origin_district', ''),
      harvest_date    = (p_data ->> 'harvest_date')::date,
      gi_certificate  = nullif(p_data ->> 'gi_certificate', ''),
      images          = v_images,
      is_active       = coalesce((p_data ->> 'is_active')::boolean, true)
    where id = p_product
    returning id, name into v_id, v_name;
    if v_id is null then
      raise exception 'Product not found' using errcode = 'P0002';
    end if;
    perform public.log_admin_action('product.edit', 'product', v_id::text, v_name);
  end if;
  return v_id;
end;
$$;

revoke execute on function public.admin_save_banner(uuid, jsonb), public.admin_delete_banner(uuid),
  public.admin_remove_user(uuid) from public, anon;
grant execute on function public.admin_save_banner(uuid, jsonb), public.admin_delete_banner(uuid),
  public.admin_remove_user(uuid) to authenticated;


-- >>> 20261202000001_one_word_name.sql
-- The brand is written as one word, "DeshiMart". Fix the starting banner seeded in round 2
-- (only if the admin has not already changed it).
update public.banners set title = 'Sell on DeshiMart' where title = 'Sell on Deshi Mart';


-- >>> seed.sql
-- Base data: the three fixed categories and default settings.
insert into public.categories (slug, name, description, sort_order) values
  ('handicraft', 'Handicraft',
   'Nakshi kantha, shital pati, terracotta, jute and brass, made by hand by artisans across Bangladesh.', 1),
  ('gi_product', 'GI Product',
   'Geographical Indication products of Bangladesh: goods whose quality comes from the place they are made.', 2),
  ('fresh_farm', 'Fresh Farm',
   'Seasonal fruit, vegetables, eggs, honey and oils, sent straight from the farm.', 3)
on conflict (slug) do nothing;

insert into public.site_settings (key, value) values ('require_product_approval', 'false'::jsonb)
on conflict (key) do nothing;
