import type { Metadata } from "next";
import { POSTS } from "@/features/blog/posts";
import { PostCard } from "@/features/blog/post-card";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Blog",
  description: `Stories about the farmers, artisans and GI producers who sell on ${siteConfig.name}, and why they sell directly.`,
};

export default function BlogPage() {
  const [featured, ...rest] = POSTS;
  return (
    <div className="wrap py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">Stories from the field</h1>
      <p className="mt-4 max-w-2xl text-lead text-ink-soft">
        The struggles of the farmers, artisans and GI producers behind what you buy, and why more of them now sell directly to you.
      </p>
      <div className="mt-10">
        <PostCard post={featured} featured />
      </div>
      {rest.length > 0 && (
        <div className="mt-14 grid gap-x-6 gap-y-12 border-t border-line pt-12 md:grid-cols-2">
          {rest.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      )}
    </div>
  );
}
