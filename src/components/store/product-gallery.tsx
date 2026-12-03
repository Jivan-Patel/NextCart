"use client";

import Image from "next/image";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  badge,
}: {
  images: string[];
  name: string;
  badge?: string;
}) {
  const [active, setActive] = useState(0);
  const safeIndex = images.length ? Math.min(active, images.length - 1) : 0;
  const current = images[safeIndex];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3.5] overflow-hidden rounded-3xl border border-white/75 bg-surface shadow-subtle backdrop-blur-md">
        {current ? (
          <Image
            key={current}
            src={current}
            alt={name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">Image unavailable</div>
        )}
        {badge && <Badge tone="brand" className="absolute left-4 top-4">{badge}</Badge>}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-pressed={safeIndex === index}
              className={cn(
                "relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-surface transition",
                safeIndex === index ? "border-brand ring-2 ring-brand/20" : "border-line hover:border-brand",
              )}
            >
              <Image src={image} alt={`${name} thumbnail ${index + 1}`} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
