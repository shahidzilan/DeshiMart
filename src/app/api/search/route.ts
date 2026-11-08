import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { cleanSearchTerm, type SearchHit } from "@/features/catalog/search";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { listProducts } from "@/features/catalog/queries";

// Instant search for the header. RLS ensures only publicly visible products are returned.
export async function GET(request: NextRequest) {
  const q = cleanSearchTerm(request.nextUrl.searchParams.get("q"));
  if (q.length < 2) return NextResponse.json({ results: [] });

  if (!hasSupabaseEnv()) {
    // Preview mode: search the sample catalog.
    const items = await listProducts({ q, limit: 8 });
    const results: SearchHit[] = items.map((i) => ({
      id: i.id, name: i.name, slug: i.href.replace("/product/", ""), price: i.price, unit: i.unit,
      image: i.imageUrl ?? null, storeName: i.storeName, category: i.category,
    }));
    return NextResponse.json({ results });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, price, unit, images, stores!inner(name, status), categories(slug)")
    .eq("status", "approved")
    .eq("is_active", true)
    .eq("is_hidden_by_admin", false)
    .eq("stores.status", "approved")
    .or(`name.ilike.%${q}%,origin_district.ilike.%${q}%`)
    .order("name")
    .limit(8);

  if (error) return NextResponse.json({ results: [] }, { status: 200 });

  type Row = {
    id: string;
    name: string;
    slug: string;
    price: number;
    unit: string;
    images: string[];
    stores: { name: string } | null;
    categories: { slug: string } | null;
  };
  const results: SearchHit[] = ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    price: Number(r.price),
    unit: r.unit,
    image: r.images?.[0] ?? null,
    storeName: r.stores?.name ?? "",
    category: r.categories?.slug ?? "",
  }));

  return NextResponse.json({ results }, { headers: { "Cache-Control": "private, max-age=30" } });
}
