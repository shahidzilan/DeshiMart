import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatPostDate, readingMinutes, type BlogPhoto, type BlogPost } from "./posts";

/** A post in the blog list; `featured` makes it the wide one at the top. */
export function PostCard({ post, featured, heading: Heading = "h2" }: { post: BlogPost; featured?: boolean; heading?: "h2" | "h3" }) {
  return (
    <Link href={`/blog/${post.slug}`} className={cn("card-link group grid gap-4", featured && "md:grid-cols-2 md:items-center md:gap-10")}>
      <div className="card-frame zoom relative aspect-[3/2] overflow-hidden rounded-md border border-line-strong">
        <Image src={post.photo.src} alt={post.photo.alt} fill priority={featured} sizes={featured ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 33vw, 100vw"} className="object-cover" />
      </div>
      <div>
        <p className="text-sm text-ink-soft">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time> &middot; {readingMinutes(post)} min read
        </p>
        <Heading className={cn("mt-2 font-heading leading-tight text-balance", featured ? "text-3xl md:text-4xl" : "text-2xl")}>
          <span className="draw-line">{post.title}</span>
        </Heading>
        <p className="mt-3 text-ink-soft">{post.excerpt}</p>
      </div>
    </Link>
  );
}

/** The licence credit under a blog photograph. */
export function PhotoCredit({ photo, caption }: { photo: BlogPhoto; caption?: string }) {
  return (
    <figcaption className="mt-2 text-sm text-ink-soft">
      {caption ? `${caption} ` : null}
      Photo:{" "}
      <a href={photo.source} className="underline underline-offset-2 hover:text-ink">
        {photo.credit}
      </a>
      ,{" "}
      <a href={photo.licenceUrl} className="underline underline-offset-2 hover:text-ink">
        {photo.licence}
      </a>
      , via Wikimedia Commons.
    </figcaption>
  );
}
