"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";

const MAX_IMAGES = 8;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function GalleryUpload({ initialUrls = [] }: { initialUrls?: string[] }) {
  const [urls, setUrls] = useState(initialUrls.slice(0, MAX_IMAGES));
  const [uploading, setUploading] = useState(false);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const queue = Array.from(files).slice(0, MAX_IMAGES - urls.length);
    if (!queue.length) {
      toast.error(`A product can have up to ${MAX_IMAGES} images.`);
      return;
    }
    setUploading(true);
    const added: string[] = [];
    try {
      for (const file of queue) {
        if (!ACCEPTED_TYPES.has(file.type) || file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name}: choose JPEG, PNG, WebP, or GIF under 5 MB.`);
          continue;
        }
        const body = new FormData();
        body.set("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body });
        const result = await response.json() as { url?: string; error?: string };
        if (!response.ok || !result.url) throw new Error(result.error ?? "Image upload failed.");
        added.push(result.url);
      }
      if (added.length) {
        setUrls((current) => [...current, ...added].slice(0, MAX_IMAGES));
        toast.success(`${added.length} image${added.length === 1 ? "" : "s"} uploaded`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return <div className="space-y-3">
    <input type="hidden" name="imageUrl" value={urls[0] ?? ""} />
    <input type="hidden" name="galleryUrls" value={JSON.stringify(urls)} />
    {urls.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{urls.map((url, index) => <div key={url} className="relative aspect-square overflow-hidden rounded-xl bg-stone-100"><Image src={url} alt={`Product image ${index + 1}`} fill unoptimized className="object-cover" />{index === 0 && <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold">Primary</span>}<button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setUrls((current) => current.filter((entry) => entry !== url))} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/90 text-stone-700 hover:text-red-700"><X size={15} /></button></div>)}</div>}
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-4 text-sm font-medium text-stone-600 hover:border-green-800 hover:text-green-900"><ImagePlus size={18} />{uploading ? "Uploading…" : `Upload gallery images (${urls.length}/${MAX_IMAGES})`}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={uploading || urls.length >= MAX_IMAGES} onChange={(event) => { void upload(event.target.files); event.currentTarget.value = ""; }} className="sr-only" /></label>
    <p className="text-xs text-stone-500">JPEG, PNG, WebP, or GIF · up to 5 MB each. The first image is the storefront thumbnail.</p>
  </div>;
}
