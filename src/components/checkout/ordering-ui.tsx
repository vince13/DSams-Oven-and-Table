import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, FlaskConical, ShoppingBag } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Address, CartItem, Customer } from "@/types";

export function DemoWarning() {
  return (
    <aside aria-label="Demonstration and privacy warning" className="flex items-start gap-3 rounded-2xl border border-honey/50 bg-honey-light/30 p-4 text-sm leading-6 sm:p-5">
      <FlaskConical aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" />
      <div><p className="font-bold text-cocoa">A little taste of the experience. Not a real order.</p><p className="mt-1 text-cocoa/80">Use fictitious details only — never enter real personal information. This demo saves an order in this browser only. Nothing is sent to D Sams, no payment is taken, and no collection or delivery is booked.</p></div>
    </aside>
  );
}

export function OrderingHeader({ step, title, description, confirmationLabel = "Demo confirmation" }: { step: 1 | 2 | 3; title: string; description: string; confirmationLabel?: string }) {
  return (
    <header className="mb-8 sm:mb-10">
      <Link href={step === 1 ? "/restaurant" : "/cart"} className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ember focus-visible:outline-2 focus-visible:outline-ember"><ArrowLeft aria-hidden="true" className="h-4 w-4" />{step === 1 ? "Back to the menu" : "Back to your cart"}</Link>
      <ol aria-label="Ordering progress" className="mb-7 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold sm:gap-x-10">
        {["Your cart", "Guest checkout", confirmationLabel].map((label, index) => <li key={label} aria-current={step === index + 1 ? "step" : undefined} className={`flex items-center gap-2 ${step === index + 1 ? "text-ember" : "text-muted"}`}><span className={`flex h-7 w-7 items-center justify-center rounded-full ${step === index + 1 ? "bg-ember text-white" : "border border-line bg-paper"}`}>{String(index + 1).padStart(2, "0")}</span>{label}</li>)}
      </ol>
      <p className="eyebrow text-ember">From our oven to your everyday</p>
      <h1 className="display-title mt-4 text-4xl sm:text-6xl">{title}</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted">{description}</p>
    </header>
  );
}

export function OrderingLoading({ message = "Loading your cart from this browser…" }: { message?: string }) {
  return <div role="status" className="rounded-3xl border border-line bg-paper p-8 sm:p-12"><div aria-hidden="true" className="mb-5 h-10 w-10 animate-pulse rounded-full bg-shell" /><p className="font-semibold">{message}</p><p className="mt-2 text-sm text-muted">Just a moment while we bring everything together.</p></div>;
}

export function EmptyCart({ connected = false }: { connected?: boolean }) {
  return <section className="rounded-3xl border border-line bg-paper px-5 py-14 text-center sm:py-20"><ShoppingBag aria-hidden="true" className="mx-auto h-12 w-12 text-ember" /><p className="eyebrow mt-6 text-muted">A fresh start</p><h2 id="empty-cart-heading" tabIndex={-1} className="mt-3 font-display text-3xl sm:text-4xl">Something delicious belongs here.</h2><p className="mx-auto mt-4 max-w-md leading-7 text-muted">{connected ? "Meals, fresh bread and everyday treats share one cart. Online ordering opens when the approved catalogue is published." : "Meals, fresh bread and everyday treats share one cart. Find your favourites, then come back to try the demo checkout."}</p><div className="mt-7 flex flex-wrap justify-center gap-3"><ButtonLink href="/restaurant">Explore the menu</ButtonLink><ButtonLink href="/bakery" variant="secondary">Visit the bakery</ButtonLink></div></section>;
}

export function ItemSummary({ items }: { items: CartItem[] }) {
  return <ul className="divide-y divide-line">{items.map((item) => <li key={item.lineId} className="flex gap-3 py-4 first:pt-0"><div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-shell"><Image src={item.image.src} alt={item.image.alt} fill sizes="64px" className="object-cover" /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold leading-6">{item.name}</p>{item.selectedVariations.length > 0 && <p className="mt-1 break-words text-xs leading-5 text-muted">{item.selectedVariations.map((v) => `${v.variationName}: ${v.optionName}`).join(" · ")}</p>}<p className="mt-1 text-xs text-muted">{item.quantity} × {formatPrice(item.unitPrice)}</p></div><p className="shrink-0 text-sm font-semibold tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</p></li>)}</ul>;
}

export function Totals({ subtotal, charge, label = "Collection / delivery", total, totalLabel }: { subtotal: number; charge?: number; label?: string; total?: number; totalLabel?: string }) {
  return <dl className="space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-muted">Subtotal</dt><dd className="font-semibold tabular-nums">{formatPrice(subtotal)}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">{label}</dt><dd className="text-right font-semibold tabular-nums">{charge === undefined ? "Choose at checkout" : charge === 0 ? "Free" : formatPrice(charge)}</dd></div><div className="flex items-center justify-between gap-4 border-t border-line pt-5"><dt className="font-semibold">{totalLabel ?? (charge === undefined ? "Items total" : "Demo total")}</dt><dd className="font-display text-3xl tabular-nums">{formatPrice(total ?? subtotal + (charge ?? 0))}</dd></div></dl>;
}

export function CustomerSummary({ customer, address }: { customer: Customer; address?: Address }) {
  return <div className="space-y-4 break-words text-sm leading-7"><div><h3 className="mb-1 font-semibold">Guest details</h3><p>{customer.name}</p><p>{customer.phone}</p><p>{customer.email}</p></div>{address && <div><h3 className="mb-1 font-semibold">Demo delivery address</h3><p>{address.line1}</p>{address.line2 && <p>{address.line2}</p>}<p>{[address.area, address.city, address.state].filter(Boolean).join(", ")}</p>{address.landmark && <p>Landmark: {address.landmark}</p>}</div>}</div>;
}
