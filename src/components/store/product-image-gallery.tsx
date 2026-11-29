"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "lucide-react";

export function ProductImageGallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const current = images[selected];
  return <div>
    <div className="relative aspect-square overflow-hidden rounded-3xl bg-stone-100">{current ? <Image src={current} alt={name} fill unoptimized priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /> : <div className="grid h-full place-items-center text-stone-300"><ImageIcon size={42} /></div>}</div>
    {images.length > 1 && <div className="mt-3 grid grid-cols-5 gap-2">{images.map((image, index) => <button key={`${image}-${index}`} type="button" aria-label={`View image ${index + 1}`} onClick={() => setSelected(index)} className={`relative aspect-square overflow-hidden rounded-xl border-2 ${selected === index ? "border-green-900" : "border-transparent"}`}><Image src={image} alt={`${name}, image ${index + 1}`} fill unoptimized sizes="80px" className="object-cover" /></button>)}</div>}
  </div>;
}
