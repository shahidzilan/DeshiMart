/** Server-side check that a URL points at our own public bucket (and the user's folder, when given). */
export function isOwnPublicUrl(url: string, bucket: string, folder?: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  const prefix = `${base.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${folder ? `${folder}/` : ""}`;
  return url.startsWith(prefix) && !url.includes("..");
}
