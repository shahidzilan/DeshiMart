import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { POSTS } from "@/features/blog/posts";

// Public pages only. Uses the anon key without cookies, so RLS returns public rows only.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const fixed: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/shop`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/category/handicraft`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/category/gi-product`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/category/fresh-farm`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/blog`, changeFrequency: "weekly", priority: 0.6 },
    ...POSTS.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date, priority: 0.5 })),
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fixed;

  try {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const [{ data: products }, { data: stores }] = await Promise.all([
      supabase
        .from("products")
        .select("slug, updated_at, stores!inner(status)")
        .eq("status", "approved")
        .eq("is_active", true)
        .eq("is_hidden_by_admin", false)
        .eq("stores.status", "approved")
        .limit(5000),
      supabase.from("stores").select("slug, updated_at").eq("status", "approved").limit(2000),
    ]);
    return [
      ...fixed,
      ...(stores ?? []).map((s) => ({ url: `${base}/store/${s.slug}`, lastModified: s.updated_at, priority: 0.6 })),
      ...(products ?? []).map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updated_at, priority: 0.7 })),
    ];
  } catch {
    return fixed;
  }
}
