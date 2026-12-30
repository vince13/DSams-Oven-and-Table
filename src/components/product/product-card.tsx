"use client";

import Link from "next/link";
import { ProductResponsiveImage } from "@/components/product/product-responsive-image";
import { Plus, ArrowRight, Clock3 } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/format";

import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";
import { productEnquiryHref, productPriceRange, requiresEnquiry } from "@/components/product/product-options";

const kindLabels: Record<Product["kind"], string> = {
  restaurant: "Restaurant",
  bread: "Bakery",
  cake: "Cake",
  pastry: "Pastry",
  drink: "Drink",
  bundle: "Bundle",
};

function AvailabilityBadge({ product }: { product: Product }) {
  if (product.availability === "sold-out") {
    return (
      <span className="rounded-full bg-cocoa px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
        Sold out
      </span>
    );
  }
  if (requiresEnquiry(product)) {
    return (
      <span className="rounded-full bg-shell px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cocoa">
        By enquiry
      </span>
    );
  }
  if (product.availability === "limited") {
    return (
      <span className="rounded-full bg-honey-light/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5d4317]">
        Limited
      </span>
    );
  }
  return (
    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-success shadow-sm">
      Available
    </span>
  );
}

export function ProductCard({
  product,
  categoryName,
  priority = false,
  compact = false,
}: {
  product: Product;
  categoryName?: string;
  priority?: boolean;
  compact?: boolean;
}) {
  const { addToCart, hydrated } = useCart();

  const soldOut = product.availability === "sold-out";
  const { minimum, maximum } = productPriceRange(product);
  const showFrom = minimum !== maximum;
  const enquiryOnly = requiresEnquiry(product);
  const hasOptions = Boolean(product.variations?.length);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-line bg-paper shadow-[0_1px_0_rgba(40,35,30,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-cocoa/15 hover:shadow-card">
      <div className="relative aspect-4/3 overflow-hidden bg-shell">
        <Link
          href={`/products/${product.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0"
        >
          <ProductResponsiveImage
            image={product.image}
            fill
            priority={priority}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 300px"
            className={cn(
              "object-cover transition-transform duration-500 group-hover:scale-[1.045]",
              product.image.position,
            )}
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.bestseller && (
            <span className="rounded-full bg-cocoa px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Bestseller
            </span>
          )}
          <AvailabilityBadge product={product} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ember">
          <span>{kindLabels[product.kind]}</span>
          {categoryName && (
            <>
              <span aria-hidden className="h-px w-4 bg-line" />
              <span className="truncate text-muted">{categoryName}</span>
            </>
          )}
        </div>

        <h3 className="mt-2.5">
          <Link
            href={`/products/${product.slug}`}
            className="font-display text-xl leading-tight tracking-tight text-cocoa underline-offset-4 transition-colors hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
          >
            {product.name}
          </Link>
        </h3>

        {!compact && (
          <p className="line-clamp-2-safe mt-2 text-sm leading-6 text-muted">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-line/80 pt-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                {enquiryOnly ? "Made for you" : showFrom ? "From" : "Price"}
              </p>
              <p className="mt-0.5 font-display text-xl font-semibold tracking-tight text-cocoa">
                {enquiryOnly ? "Price on enquiry" : formatPrice(minimum)}
              </p>
            </div>

            {enquiryOnly ? (
              <Link
                href={productEnquiryHref(product)}
                aria-label={`Enquire about ${product.name}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-cocoa px-4 text-xs font-semibold text-white transition-colors hover:bg-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Enquire
                <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            ) : soldOut ? (
              <button
                type="button"
                disabled
                className="inline-flex min-h-11 cursor-not-allowed items-center gap-1.5 rounded-full bg-shell px-4 text-xs font-semibold text-muted"
              >
                Sold out
              </button>
            ) : hasOptions ? (
              <Link
                href={`/products/${product.slug}`}
                aria-label={`Choose options for ${product.name}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ember px-4 text-xs font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                Choose <ArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <button
                type="button"
                disabled={!hydrated}
                onClick={() => addToCart(product, [], 1)}
                aria-label={`Add ${product.name} to order`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ember px-4 text-xs font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember active:scale-95 disabled:cursor-wait disabled:opacity-50"
              >
                <Plus aria-hidden className="h-4 w-4" />
                Add
              </button>
            )}
          </div>
          {product.availabilityNote && (
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted">
              <Clock3 aria-hidden className="h-3.5 w-3.5" />
              {product.availabilityNote}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
