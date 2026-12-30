"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { GENERIC_PRODUCT_IMAGE } from "@/services/bomi/images";
import type { ProductImage } from "@/types";
import { cn } from "@/lib/utils";

export function ProductResponsiveImage({
  image,
  alt,
  fill,
  priority,
  sizes,
  className,
  wrapperClassName,
}: {
  image: ProductImage;
  alt?: string;
  fill?: boolean;
  priority?: boolean;
  sizes: string;
  className?: string;
  wrapperClassName?: string;
}) {
  const [src, setSrc] = useState(image.src);
  const [broken, setBroken] = useState(false);
  const resolvedAlt = alt ?? image.alt;

  if (broken) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 bg-shell text-muted",
          fill && "absolute inset-0",
          wrapperClassName,
        )}
        role="img"
        aria-label={`${resolvedAlt} (image unavailable)`}
      >
        <ImageOff aria-hidden className="h-8 w-8 opacity-60" />
        <span className="px-4 text-center text-xs">Photo temporarily unavailable</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={resolvedAlt}
      fill={fill}
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => {
        if (src !== GENERIC_PRODUCT_IMAGE.src) {
          setSrc(GENERIC_PRODUCT_IMAGE.src);
          return;
        }
        setBroken(true);
      }}
    />
  );
}