/** Keep only characters that are safe inside a PostgREST or() filter. */
export function cleanSearchTerm(raw: string | null | undefined): string {
  return (raw ?? "")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export type SearchHit = {
  id: string;
  name: string;
  slug: string;
  price: number;
  unit: string;
  image: string | null;
  storeName: string;
  category: string;
};
