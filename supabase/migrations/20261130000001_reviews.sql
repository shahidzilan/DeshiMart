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
