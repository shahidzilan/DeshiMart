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
