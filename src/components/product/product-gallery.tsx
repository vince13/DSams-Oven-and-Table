"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/types";
import { ProductResponsiveImage } from "@/components/product/product-responsive-image";
import { cn } from "@/lib/utils";

export function ProductGallery({
  image,
  gallery = [],
  name,
  showDemoBadge = true,
}: {
  image: ProductImage;
  gallery?: ProductImage[];
  name: string;
  showDemoBadge?: boolean;
}) {
  const images = [image, ...gallery].filter(
    (item, index, all) => all.findIndex((candidate) => candidate.src === item.src) === index,
  );
  const [active, setActive] = useState(0);
  const selected = images[active] ?? image;

  return (
    <div className="min-w-0">
      <div
        id="product-gallery-image"
        className="relative aspect-square overflow-hidden rounded-[1.8rem] bg-shell sm:aspect-5/4 lg:aspect-square"
      >
        <ProductResponsiveImage
          image={selected}
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 600px"
          className={cn("object-cover", selected.position)}
        />
        {showDemoBadge ? (
          <span className="absolute bottom-4 left-4 rounded-full bg-cocoa/75 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white">
            Demonstration photography
          </span>
        ) : null}
        {images.length > 1 && (
          <div className="absolute bottom-4 right-4 flex gap-2">
            <button
              type="button"
              aria-label="Previous product image"
              onClick={() => setActive((current) => (current - 1 + images.length) % images.length)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-cream text-cocoa hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <ChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next product image"
              onClick={() => setActive((current) => (current + 1) % images.length)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-cream text-cocoa hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <ChevronRight aria-hidden className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto p-1" role="group" aria-label={`${name} gallery thumbnails`}>
          {images.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-label={`View image ${index + 1}: ${item.alt}`}
              aria-pressed={index === active}
              aria-controls="product-gallery-image"
              onClick={() => setActive(index)}
              className={cn(
                "relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
                index === active ? "border-ember" : "border-transparent hover:border-cocoa/30",
              )}
            >
              <ProductResponsiveImage
                image={item}
                alt=""
                fill
                sizes="80px"
                className={cn("object-cover", item.position)}
              />
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" aria-atomic="true" className="mt-3 text-xs text-muted">
        {images.length > 1 ? `Image ${active + 1} of ${images.length} · ` : ""}
        {selected.alt}
      </p>
    </div>
  );
}