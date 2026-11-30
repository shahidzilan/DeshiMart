/** A plain reading page (About, Contact, Terms, Privacy): one column, headings and paragraphs styled from here. */
export function ProsePage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="wrap py-12 md:py-16">
      <div className="max-w-3xl">
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-4 text-lead text-ink-soft">{intro}</p>}
        <div className="mt-10 leading-relaxed [&_a]:font-medium [&_a]:text-forest [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </div>
      </div>
    </div>
  );
}
