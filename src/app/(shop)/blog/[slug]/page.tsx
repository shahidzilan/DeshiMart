import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { POSTS, formatPostDate, getPost, readingMinutes } from "@/features/blog/posts";
import { PhotoCredit, PostCard } from "@/features/blog/post-card";
import { siteConfig } from "@/config/site";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, images: [post.photo.src], publishedTime: post.date },
  };
}

export default function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="wrap py-16"><Skeleton className="mx-auto h-[480px] max-w-5xl" /></div>}>
      <Post params={props.params} />
    </Suspense>
  );
}

async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article className="wrap py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
          <Link href="/blog" className="hover:underline">Blog</Link>
        </nav>
        <h1 className="mt-3 text-4xl leading-tight text-balance md:text-5xl">{post.title}</h1>
        <p className="mt-4 text-sm text-ink-soft">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time> &middot; {readingMinutes(post)} min read &middot; By the {siteConfig.name} team
        </p>
      </div>

      <figure className="mx-auto mt-8 max-w-5xl">
        <div className="relative aspect-[3/2] overflow-hidden rounded-md md:aspect-[16/9]">
          <Image src={post.photo.src} alt={post.photo.alt} fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
        </div>
        <PhotoCredit photo={post.photo} />
      </figure>

      <div className="mx-auto mt-10 max-w-3xl text-lg leading-relaxed">
        <p className="text-lead text-ink-soft">{post.excerpt}</p>
        {post.body.map((b, i) =>
          b.type === "h2" ? (
            <h2 key={i} className="mt-10 text-2xl md:text-3xl">{b.text}</h2>
          ) : b.type === "image" ? (
            <figure key={i} className="my-8">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                <Image src={b.photo.src} alt={b.photo.alt} fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
              </div>
              <PhotoCredit photo={b.photo} caption={b.caption} />
            </figure>
          ) : (
            <p key={i} className="mt-5">{b.text}</p>
          )
        )}

        <aside className="surface-forest mt-12 rounded-md bg-forest p-6 text-paper md:p-8">
          <h2 className="text-2xl md:text-3xl">Do you make or grow something?</h2>
          <p className="mt-2 text-paper/85">
            Open your own store on {siteConfig.name}, set your own prices and sell to customers across Bangladesh.
          </p>
          <Button asChild size="lg" variant="inverse" className="mt-5">
            <Link href="/signup?role=vendor">
              Join as a vendor
              <ArrowRight className="nudge-right" aria-hidden />
            </Link>
          </Button>
        </aside>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more-h" className="mt-16 border-t border-line pt-12">
          <h2 id="more-h" className="text-2xl md:text-3xl">More stories</h2>
          <div className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2">
            {others.map((p) => (
              <PostCard key={p.slug} post={p} heading="h3" />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
