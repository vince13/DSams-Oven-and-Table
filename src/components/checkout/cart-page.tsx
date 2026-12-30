"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import { formatPrice } from "@/lib/format";
import { storefrontIsConfigured, type StorefrontStatusPayload } from "@/lib/storefront-status";
import { PAYMENT_INTEGRATION_SHORT } from "@/lib/customer-messaging";
import { DemoWarning, EmptyCart, OrderingHeader, OrderingLoading, Totals } from "./ordering-ui";

export function CartPage({ initialConnected = false }: { initialConnected?: boolean }) {
  const { cart, hydrated, itemCount, subtotal, updateQuantity, removeItem, removeUnresolvedItem, clearCart } = useCart();
  const [announcement, setAnnouncement] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [connected, setConnected] = useState(initialConnected);
  const unresolved = cart.unresolvedItems ?? [];

  useEffect(() => {
    let active = true;
    fetch("/api/storefront/status", { cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json().catch(() => ({}))) as StorefrontStatusPayload;
        if (active) setConnected(response.ok && storefrontIsConfigured(payload));
      })
      .catch(() => {
        if (active) setConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);
    const removeButtons = useRef(new Map<string, HTMLButtonElement>());

    function removeLine(lineId: string, name: string) {
      const index = cart.items.findIndex((item) => item.lineId === lineId);
      const nextItem = cart.items[index + 1] ?? cart.items[index - 1];
      removeItem(lineId);
      setAnnouncement(`${name} removed from your cart.`);
      requestAnimationFrame(() => {
        const target = nextItem ? removeButtons.current.get(nextItem.lineId) : document.getElementById("empty-cart-heading");
        target?.focus();
      });
    }

  return <div className="container-page py-7 sm:py-10 lg:py-12">
    <OrderingHeader step={1} title="Your good-food line-up." description="A fresh loaf, a favourite meal, a little something sweet. All together in one basket." confirmationLabel={connected ? "Confirmation" : "Demo confirmation"} />
    {!connected ? <DemoWarning /> : null}
    <p className="sr-only" role="status">{announcement}</p>
    <div className="mt-8">{!hydrated ? <OrderingLoading /> : cart.items.length === 0 && unresolved.length === 0 ? <EmptyCart connected={connected} /> : <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <section aria-labelledby="cart-items-heading" className="min-w-0">
        <div className="mb-5 flex items-center justify-between gap-3"><h2 id="cart-items-heading" className="font-display text-2xl">On the table</h2><span className="rounded-full bg-shell px-3 py-1.5 text-xs font-semibold">{itemCount} {itemCount === 1 ? "item" : "items"}</span></div>
        {unresolved.length > 0 ? <div role="status" className="mb-5 rounded-2xl border border-honey/50 bg-honey-light/25 p-4 text-sm leading-6 text-cocoa"><p className="font-semibold">Some saved items need your attention.</p><ul className="mt-3 space-y-3">{unresolved.map((item) => <li key={item.key} className="flex flex-wrap items-start justify-between gap-3"><span>{item.name}: {item.reason} Quantity {item.quantity} was kept, but this item was not substituted.</span><span className="flex gap-3">{item.slug ? <Link href={`/products/${item.slug}`} className="font-semibold text-ember underline-offset-4 hover:underline">Choose again</Link> : null}<button type="button" className="font-semibold text-muted underline-offset-4 hover:underline" onClick={() => { removeUnresolvedItem(item.key); setAnnouncement(`${item.name} removed from your cart.`); }}>Remove</button></span></li>)}</ul></div> : null}
        <ul className="divide-y divide-line rounded-3xl border border-line bg-paper px-4 sm:px-6">{cart.items.map((item) => <li key={item.lineId} className="py-6"><article aria-label={item.name} className="flex gap-4 sm:gap-5">
          <Link href={`/products/${item.slug}`} aria-label={`View ${item.name}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-shell focus-visible:outline-2 focus-visible:outline-ember sm:h-32 sm:w-28"><Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 640px) 112px, 80px" className="object-cover" /></Link>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1"><h3 className="font-display text-xl sm:text-2xl"><Link className="hover:text-ember focus-visible:outline-2 focus-visible:outline-ember" href={`/products/${item.slug}`}>{item.name}</Link></h3><p className="font-semibold tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</p></div>
          {item.selectedVariations.length > 0 && <p className="mt-2 text-xs leading-6 text-muted">{item.selectedVariations.map((v) => `${v.variationName}: ${v.optionName}`).join(" · ")}</p>}
          <p className="mt-1 text-xs leading-6 text-muted">{formatPrice(item.unitPrice)} each</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3"><QuantitySelector label={`Quantity for ${item.name}`} value={item.quantity} onChange={(quantity) => { updateQuantity(item.lineId, quantity); setAnnouncement(`${item.name}: quantity ${quantity}.`); }} /><button type="button" ref={(button) => { if (button) removeButtons.current.set(item.lineId, button); else removeButtons.current.delete(item.lineId); }} aria-label={`Remove ${item.name}`} onClick={() => removeLine(item.lineId, item.name)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted hover:bg-shell hover:text-error focus-visible:outline-2 focus-visible:outline-ember"><Trash2 aria-hidden="true" className="h-4 w-4" />Remove</button></div></div>
        </article></li>)}</ul>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/bakery" className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-ember hover:underline"><ShoppingBag aria-hidden="true" className="h-4 w-4" />Add a little more</Link>
          {!confirmClear ? (
            <Button
              type="button"
              variant="secondary"
              className="min-h-10 px-4 text-xs"
              onClick={() => {
                setConfirmClear(true);
                requestAnimationFrame(() => document.getElementById("confirm-clear-cart")?.focus());
              }}
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              Clear cart
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper p-3 text-xs">
              <span className="font-semibold text-cocoa">{connected ? "Clear all items in your cart?" : "Clear all items in your demo cart?"}</span>
              <Button
                id="confirm-clear-cart"
                type="button"
                className="min-h-9 px-4 text-xs"
                onClick={() => {
                  clearCart();
                  setConfirmClear(false);
                  setAnnouncement(connected ? "Your cart has been cleared." : "Your demo cart has been cleared.");
                  requestAnimationFrame(() => document.getElementById("empty-cart-heading")?.focus());
                }}
              >
                Yes, clear cart
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="min-h-9 px-4 text-xs"
                onClick={() => setConfirmClear(false)}
              >
                Keep items
              </Button>
            </div>
          )}
        </div>
      </section>
      <aside aria-labelledby="cart-summary-heading" className="rounded-3xl border border-line bg-paper p-6 shadow-card sm:p-7 lg:sticky lg:top-28"><p className="eyebrow text-ember">Made for your moment</p><h2 id="cart-summary-heading" className="mb-6 mt-3 font-display text-3xl">Your order summary</h2><Totals subtotal={subtotal} /><p className="mt-4 text-xs leading-6 text-muted">{connected ? "Prices come from our live menu. Collection or delivery is confirmed at checkout." : "Preview prices. Select collection or delivery at checkout."}</p>{unresolved.length > 0 ? <p className="mt-6 text-sm leading-6 text-error">Remove or reselect the unmatched items before checkout.</p> : <ButtonLink href="/checkout" className="mt-6 w-full">Continue to guest checkout<ArrowRight aria-hidden="true" className="h-4 w-4" /></ButtonLink>}<p className="mt-4 text-center text-xs leading-5 text-muted">{connected ? `No account required. ${PAYMENT_INTEGRATION_SHORT}` : "No account. Preview checkout only."}</p></aside>
    </div>}</div>
  </div>;
}
