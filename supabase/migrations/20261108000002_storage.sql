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
