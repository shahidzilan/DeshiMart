"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, FileText, ImagePlus, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { uploadDocument, uploadImage, type PublicBucket } from "@/lib/upload";
import { cn } from "@/lib/utils";

/** Multiple images, first one is the cover. Submits as repeated hidden inputs. */
export function ImageListUploader({
  name,
  defaultValue = [],
  max = 6,
  bucket = "product-images",
  invalid,
}: {
  name: string;
  defaultValue?: string[];
  max?: number;
  bucket?: PublicBucket;
  invalid?: boolean;
}) {
  const [urls, setUrls] = useState<string[]>(defaultValue);
  const [busy, setBusy] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = max - urls.length;
    const list = Array.from(files).slice(0, room);
    if (files.length > room) toast.error(`You can add up to ${max} photos.`);
    setBusy((b) => b + list.length);
    for (const f of list) {
      try {
        const url = await uploadImage(f, bucket);
        setUrls((u) => [...u, url]);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  const move = (i: number, d: -1 | 1) =>
    setUrls((u) => {
      const n = [...u];
      const j = i + d;
      if (j < 0 || j >= n.length) return n;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <div className="space-y-3">
      {urls.map((u) => (
        <input key={u} type="hidden" name={name} value={u} />
      ))}
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {urls.map((u, i) => (
          <li key={u} className="relative aspect-square overflow-hidden rounded-md border border-line-strong">
            <Image src={u} alt={`Photo ${i + 1}`} fill sizes="160px" className="object-cover" />
            {i === 0 && (
              <span className="absolute top-1 left-1 rounded-sm bg-ink px-1.5 py-0.5 text-[11px] text-paper">Cover</span>
            )}
            <div className="absolute inset-x-1 bottom-1 flex justify-between">
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} left`}
                  className="flex size-7 items-center justify-center rounded-sm bg-paper text-ink disabled:opacity-40">
                  <ArrowLeft className="size-3.5" aria-hidden />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1} aria-label={`Move photo ${i + 1} right`}
                  className="flex size-7 items-center justify-center rounded-sm bg-paper text-ink disabled:opacity-40">
                  <ArrowRight className="size-3.5" aria-hidden />
                </button>
              </span>
              <button type="button" onClick={() => setUrls((x) => x.filter((v) => v !== u))} aria-label={`Remove photo ${i + 1}`}
                className="flex size-7 items-center justify-center rounded-sm bg-ink text-paper">
                <X className="size-3.5" aria-hidden />
              </button>
            </div>
          </li>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <li key={`busy-${i}`} className="flex aspect-square items-center justify-center rounded-md border border-line-strong">
            <Loader2 className="size-5 animate-spin" aria-label="Uploading" />
          </li>
        ))}
        {urls.length + busy < max && (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={cn(
                "flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed text-sm transition-colors duration-150 hover:border-forest hover:text-forest",
                invalid ? "border-ink" : "border-line-strong"
              )}
            >
              <ImagePlus className="size-5" aria-hidden />
              Add photo
            </button>
          </li>
        )}
      </ul>
      <input ref={inputRef} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1}
        onChange={(e) => onFiles(e.target.files)} aria-label="Choose photos" />
      <p className="text-sm text-ink-soft">
        Up to {max} photos. The first is the cover. Photos are resized automatically to load fast on mobile data.
      </p>
    </div>
  );
}

/** One image (logo, banner). */
export function SingleImageUploader({
  name,
  defaultValue,
  bucket,
  label = "Upload image",
  aspect = "aspect-square",
}: {
  name: string;
  defaultValue?: string | null;
  bucket: PublicBucket;
  label?: string;
  aspect?: string;
}) {
  const [url, setUrl] = useState<string | null>(defaultValue ?? null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      setUrl(await uploadImage(file, bucket));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <input type="hidden" name={name} value={url ?? ""} />
      <div className={cn("relative w-24 shrink-0 overflow-hidden rounded-md border border-line-strong", aspect)}>
        {url ? (
          <Image src={url} alt="" fill sizes="96px" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-ink/30">
            <ImagePlus className="size-5" aria-hidden />
          </span>
        )}
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-paper">
            <Loader2 className="size-5 animate-spin" aria-label="Uploading" />
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={busy}>
          <Upload aria-hidden /> {url ? "Replace" : label}
        </Button>
        {url && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setUrl(null)}>
            Remove
          </Button>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="sr-only" tabIndex={-1}
        onChange={(e) => onFile(e.target.files?.[0])} aria-label={label} />
    </div>
  );
}

/** Private verification document (PDF or photo). Submits the storage path. */
export function DocumentUploader({ name, defaultValue }: { name: string; defaultValue?: string | null }) {
  const [path, setPath] = useState<string | null>(defaultValue ?? null);
  const [fileName, setFileName] = useState<string | null>(defaultValue ? "Document on file" : null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      setPath(await uploadDocument(file));
      setFileName(file.name);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input type="hidden" name={name} value={path ?? ""} />
      <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
        {path ? "Replace document" : "Upload document"}
      </Button>
      {fileName && (
        <span className="flex items-center gap-1.5 text-sm">
          <FileText className="size-4" aria-hidden /> {fileName}
          <button type="button" className="ml-1 underline" onClick={() => { setPath(null); setFileName(null); }}>
            Remove
          </button>
        </span>
      )}
      <input ref={inputRef} type="file" accept="application/pdf,image/*" className="sr-only" tabIndex={-1}
        onChange={(e) => onFile(e.target.files?.[0])} aria-label="Choose document" />
    </div>
  );
}
