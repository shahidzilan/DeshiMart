"use client";

import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";

export type PublicBucket = "product-images" | "store-logos" | "category-banners";

const MAX_INPUT_BYTES = 15 * 1024 * 1024;

const PRESETS: Record<PublicBucket, { maxWidthOrHeight: number; maxSizeMB: number }> = {
  "product-images": { maxWidthOrHeight: 1600, maxSizeMB: 0.35 },
  "store-logos": { maxWidthOrHeight: 600, maxSizeMB: 0.15 },
  "category-banners": { maxWidthOrHeight: 2000, maxSizeMB: 0.5 },
};

async function currentUserId() {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Your session expired. Please log in again.");
  return data.user.id;
}

/** Resize + convert to WebP in the browser, then upload to a public bucket. Returns the public URL. */
export async function uploadImage(file: File, bucket: PublicBucket): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG or WebP).");
  if (file.size > MAX_INPUT_BYTES) throw new Error("That image is larger than 15 MB. Please choose a smaller one.");

  const uid = await currentUserId();
  const compressed = await imageCompression(file, {
    ...PRESETS[bucket],
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.82,
  });

  const folder = bucket === "category-banners" ? "banners" : uid;
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(bucket).upload(path, compressed, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Upload a verification document to the private bucket. Returns the storage path (not a URL). */
export async function uploadDocument(file: File): Promise<string> {
  const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) throw new Error("Upload a PDF or a photo (JPG, PNG, WebP).");

  const uid = await currentUserId();
  let body: Blob = file;
  let ext = "pdf";
  if (file.type.startsWith("image/")) {
    body = await imageCompression(file, { maxWidthOrHeight: 2000, maxSizeMB: 1, useWebWorker: true, fileType: "image/webp" });
    ext = "webp";
  } else if (file.size > 5 * 1024 * 1024) {
    throw new Error("PDF must be 5 MB or smaller.");
  }

  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const { error } = await createClient()
    .storage.from("vendor-documents")
    .upload(path, body, { contentType: ext === "pdf" ? "application/pdf" : "image/webp", upsert: false });
  if (error) throw new Error(error.message);
  return path;
}
