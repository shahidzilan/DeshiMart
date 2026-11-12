-- Extra details a seller gives when they sign up, so the admin can review them properly.
create type public.business_type as enum ('individual', 'small_business', 'registered_company', 'cooperative');

alter table public.stores
  add column business_type   public.business_type not null default 'individual',
  add column categories      public.category_slug[] not null default '{}',
  add column trade_licence   text check (trade_licence is null or char_length(trade_licence) between 3 and 40),
  add column social_url      text check (social_url is null or (char_length(social_url) <= 200 and social_url ~ '^https://')),
  add column years_active    smallint check (years_active is null or years_active between 0 and 80);
