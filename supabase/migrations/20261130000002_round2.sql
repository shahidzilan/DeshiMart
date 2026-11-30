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
