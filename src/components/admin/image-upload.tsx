"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";

export function ImageUpload({ name = "imageUrl", initialValue = "" }: { name?: string; initialValue?: string }) {
  const [url, setUrl] = useState(initialValue);
  const [uploading, setUploading] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error("Choose an image under 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error ?? "Upload failed");
      setUrl(result.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }
  return <div className="space-y-3">
    {url && <div className="relative aspect-[2/1] max-w-sm overflow-hidden rounded-xl bg-stone-100"><Image src={url} alt="Selected upload preview" fill unoptimized className="object-cover" /></div>}
    <input type="hidden" name={name} value={url} />
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-4 text-sm font-medium text-stone-600 hover:border-green-800 hover:text-green-900"><ImagePlus size={18} />{uploading ? "Uploading…" : "Choose image (max 5 MB)"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(event) => upload(event.target.files?.[0])} className="sr-only" /></label>
    <input aria-label="Or paste image URL" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Or paste an image URL" className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm" />
  </div>;
}
