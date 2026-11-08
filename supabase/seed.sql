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
