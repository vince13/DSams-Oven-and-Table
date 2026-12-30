"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, Clock3, ShoppingBag } from "lucide-react";
import type { Product, SelectedVariation } from "@/types";
import { defaultSelections } from "@/lib/cart-helpers";
import { formatPrice, unitPriceFor } from "@/lib/format";
import { useCart } from "@/components/cart/cart-provider";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { productEnquiryHref, requiresEnquiry } from "@/components/product/product-options";
import { cn } from "@/lib/utils";

const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember";

export function ProductPurchase({ product, connected = false }: { product: Product; connected?: boolean }) {
  const { addToCart, hydrated } = useCart();
  const [selections, setSelections] = useState<SelectedVariation[]>(() => defaultSelections(product));
  const [quantity, setQuantity] = useState(1);
  const unitPrice = unitPriceFor(product.price, selections);
  const soldOut = product.availability === "sold-out";
  const enquiryOnly = requiresEnquiry(product);
  const complete = (product.variations ?? []).every((variation) => !variation.required || selections.some((selection) => selection.variationId === variation.id && variation.options.some((option) => option.id === selection.optionId)));
  const status = soldOut ? "Sold out" : enquiryOnly ? "By enquiry" : product.availability === "limited" ? "Limited availability" : connected ? "Available" : "Available in demo";

  function selectOption(variationId: string, optionId: string) {
    const variation = product.variations?.find((item) => item.id === variationId);
    const option = variation?.options.find((item) => item.id === optionId);
    setSelections((current) => {
      const others = current.filter((item) => item.variationId !== variationId);
      if (!variation || !option) return others;
      return [...others, { variationId: variation.id, variationName: variation.name, optionId: option.id, optionName: option.name, priceDelta: option.priceDelta }];
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-semibold", soldOut ? "bg-shell text-muted" : enquiryOnly ? "bg-shell text-ember" : "bg-success/10 text-success")}>
          {!soldOut && <Check aria-hidden className="h-3.5 w-3.5" />}{status}
        </span>
        {product.availabilityNote && <span className="inline-flex items-center gap-1.5 text-muted"><Clock3 aria-hidden className="h-3.5 w-3.5" />{product.availabilityNote}</span>}
      </div>

      {enquiryOnly ? (
        <div className="mt-6 rounded-3xl border border-line bg-shell/60 p-6">
          <p className="eyebrow text-ember">Made around your occasion</p>
          <h2 className="mt-3 font-display text-3xl tracking-tight">Price on enquiry</h2>
          <p className="mt-3 text-sm leading-7 text-muted">Design, size, servings and finishing affect the final price. Share your date and ideas in {connected ? "an enquiry" : "a demonstration enquiry"}; this product cannot be added to the cart.</p>
          <Link href={productEnquiryHref(product, selections)} className={cn(action, "mt-6 w-full bg-ember text-white hover:bg-ember-dark")}>Enquire about this {product.kind === "cake" ? "cake" : "product"}<ArrowUpRight aria-hidden className="h-4 w-4" /></Link>
        </div>
      ) : (
        <form onSubmit={(event) => { event.preventDefault(); if (complete && !soldOut && hydrated) addToCart(product, selections, quantity); }} className="mt-6">
          <div aria-live="polite" aria-atomic="true" className="border-y border-line py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Selected price · per item</p>
            <p className="mt-2 font-display text-4xl tracking-tight text-cocoa">{complete ? formatPrice(unitPrice) : "Choose your options"}</p>
            <p className="mt-2 text-xs leading-5 text-muted">{selections.length > 0 ? selections.map((selection) => `${selection.variationName}: ${selection.optionName}`).join(" · ") : "Standard item"}{complete ? " · All selected options included" : " · Required selections are missing"}</p>
          </div>

          <div className="space-y-6 py-6">
            {(product.variations ?? []).map((variation) => {
              const selected = selections.find((item) => item.variationId === variation.id)?.optionId ?? "";
              return (
                <fieldset key={variation.id} disabled={soldOut}>
                  <legend className="mb-3 text-sm font-semibold text-cocoa">{variation.name}<span className="ml-2 text-xs font-normal text-muted">{variation.required ? "Required" : "Optional"}</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {!variation.required && (
                      <label className={cn("relative flex min-h-12 cursor-pointer items-center rounded-xl border px-4 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ember", selected === "" ? "border-ember bg-ember/5 text-ember" : "border-line bg-paper hover:border-cocoa/30")}>
                        <input type="radio" name={`variation-${variation.id}`} value="" checked={selected === ""} onChange={() => selectOption(variation.id, "")} className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />None
                      </label>
                    )}
                    {variation.options.map((option) => (
                      <label key={option.id} className={cn("relative flex min-h-12 cursor-pointer flex-col justify-center rounded-xl border px-4 py-3 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ember", selected === option.id ? "border-ember bg-ember/5 text-ember" : "border-line bg-paper text-cocoa hover:border-cocoa/30", soldOut && "cursor-not-allowed opacity-60")}>
                        <input type="radio" name={`variation-${variation.id}`} value={option.id} checked={selected === option.id} required={variation.required} onChange={() => selectOption(variation.id, option.id)} className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
                        <span className="font-semibold">{option.name}</span>
                        <span className="mt-1 text-xs text-muted">{option.priceDelta === 0 ? "No extra charge" : `${option.priceDelta > 0 ? "+" : "−"}${formatPrice(Math.abs(option.priceDelta))} to base`}</span>
                      </label>
                    ))}
                    {variation.options.length === 0 && <p className="text-sm text-error">{connected ? "Options are not available right now. Please enquire instead." : "Options are not available in this sample. Please enquire instead."}</p>}
                  </div>
                </fieldset>
              );
            })}
          </div>

          <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <QuantitySelector value={quantity} onChange={setQuantity} />
              <div className="text-right" aria-live="polite" aria-atomic="true">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Item total · {quantity} {quantity === 1 ? "item" : "items"}</p>
                <p className="mt-2 font-display text-3xl tracking-tight">{complete ? formatPrice(unitPrice * quantity) : "—"}</p>
              </div>
            </div>
            <button type="submit" disabled={soldOut || !complete || !hydrated} className={cn(action, "mt-5 w-full bg-ember text-white hover:bg-ember-dark disabled:cursor-not-allowed disabled:bg-shell disabled:text-muted")}>
              <ShoppingBag aria-hidden className="h-4 w-4" />{soldOut ? "Sold out" : !complete ? "Choose required options" : !hydrated ? (connected ? "Loading your cart…" : "Loading your demo cart…") : `Add to order · ${formatPrice(unitPrice * quantity)}`}
            </button>
            <p className="mt-3 text-center text-xs leading-5 text-muted">{connected ? "Payment is not taken on this website. Delivery, if selected, is calculated at checkout." : "Demonstration only. No payment or real order. Delivery, if selected, is calculated at checkout."}</p>
          </div>
        </form>
      )}
      {!enquiryOnly && <Link href={productEnquiryHref(product, selections)} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember">{product.kind === "cake" ? "Want a different design? Enquire" : "Planning a larger order? Enquire"}<ArrowUpRight aria-hidden className="h-4 w-4" /></Link>}
    </div>
  );
}
