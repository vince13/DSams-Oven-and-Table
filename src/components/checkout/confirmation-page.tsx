"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock3, FlaskConical, ShieldCheck, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { clientServices } from "@/services/client";
import type { Order } from "@/types";
import { PAYMENT_ORDER_CONFIRMATION } from "@/lib/customer-messaging";
import { CustomerSummary, DemoWarning, ItemSummary, OrderingHeader, OrderingLoading, Totals } from "./ordering-ui";

function canDisplayOrder(order: Order): boolean {
  if (typeof order.status !== "string" || typeof order.reference !== "string" || !order.customer) return false;
  if (![order.customer.name, order.customer.phone, order.customer.email, order.preferredTime, order.estimatedTime, order.createdAt].every((value) => typeof value === "string")) return false;
  if (order.notes !== undefined && typeof order.notes !== "string") return false;
  if (!["collection", "delivery"].includes(order.fulfilment) || ![order.subtotal, order.deliveryCharge, order.total].every((value) => Number.isFinite(value) && value >= 0)) return false;
  if (order.address && (![order.address.line1, order.address.area, order.address.city].every((value) => typeof value === "string") || ![order.address.line2, order.address.state, order.address.landmark].every((value) => value === undefined || typeof value === "string"))) return false;
  return Array.isArray(order.items) && order.items.length > 0 && order.items.every((item) => item && typeof item.lineId === "string" && typeof item.name === "string" && Number.isFinite(item.unitPrice) && item.unitPrice >= 0 && Number.isInteger(item.quantity) && item.quantity > 0 && typeof item.image?.src === "string" && typeof item.image.alt === "string" && Array.isArray(item.selectedVariations) && item.selectedVariations.every((variation) => variation && typeof variation.variationName === "string" && typeof variation.optionName === "string"));
}

export function ConfirmationPage({ reference }: { reference?: string }) {
  const [order, setOrder] = useState<Order>();
  const [loading, setLoading] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetError, setResetError] = useState("");
  const [deleted, setDeleted] = useState(false);
  const [expiryNotice, setExpiryNotice] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

    const deletedHeading = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
      if (deleted) deletedHeading.current?.focus();
      else if (confirmReset) document.getElementById("confirm-delete-orders")?.focus();
    }, [confirmReset, deleted]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setOrder(undefined);
      setDeleted(false);
      setConfirmReset(false);
      setResetError("");
      try {
        // Local orders are deliberately looked up after mount, never during server rendering.
        const saved = reference ? await clientServices.orders.getOrder(reference) : undefined;
        const statusResponse = await fetch("/api/storefront/status", { cache: "no-store" });
        const statusPayload = (await statusResponse.json().catch(() => ({}))) as { configured?: boolean; connected?: boolean; state?: string };
        if (active) {
          setConnected(statusResponse.ok && (statusPayload.configured === true || (typeof statusPayload.state === "string" && statusPayload.state !== "not_configured") || statusPayload.connected === true));
          setExpiryNotice(clientServices.orders.getExpiryNotice?.() ?? null);
          if (saved && canDisplayOrder(saved)) setOrder(saved);
        }
      } catch {
        // Missing, blocked or malformed browser storage all use the recoverable empty state.
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [reference]);

  async function resetOrders() {
    try {
      await clientServices.orders.clearDemonstrationOrders();
      setOrder(undefined);
      setDeleted(true);
      setConfirmReset(false);
      setResetError("");
      setExpiryNotice(null);
    } catch {
      setResetError("This browser blocked deletion. No cart items were changed. Use your browser’s site-data settings to remove locally saved demo details.");
    }
  }

  const privacyReset = <section aria-labelledby="privacy-heading" className="mt-7 rounded-2xl border border-line bg-shell/50 p-5 sm:p-6"><div className="flex items-start gap-3"><ShieldCheck aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" /><div className="min-w-0"><h2 id="privacy-heading" className="font-semibold">Keep the demo private.</h2><p className="mt-2 text-sm leading-7 text-muted">Saved orders contain the fictitious details entered at checkout and stay in this browser for up to 7 days before expiring automatically. Delete all saved demo orders anytime when you finish on a shared device. Your current shopping cart will not be changed.</p>{expiryNotice && <p role="status" className="mt-3 rounded-xl border border-honey/50 bg-honey-light/25 px-4 py-2.5 text-xs leading-6 text-cocoa">{expiryNotice}</p>}{!deleted && (!confirmReset ? <Button id="delete-demo-orders" type="button" variant="secondary" className="mt-4 text-xs" onClick={() => setConfirmReset(true)}><Trash2 aria-hidden="true" className="h-4 w-4" />Delete saved demo orders</Button> : <div className="mt-4 rounded-xl border border-line bg-paper p-4"><p className="text-sm font-semibold">Delete every saved demo order in this browser?</p><p className="mt-1 text-xs leading-6 text-muted">This removes local order details and cannot be undone. It does not cancel any real transaction — none was made.</p><div className="mt-3 flex flex-wrap gap-3"><Button id="confirm-delete-orders" type="button" onClick={resetOrders}>Yes, delete demo orders</Button><Button type="button" variant="secondary" onClick={() => { setConfirmReset(false); setResetError(""); requestAnimationFrame(() => document.getElementById("delete-demo-orders")?.focus()); }}>Keep them</Button></div></div>)}{resetError && <p role="alert" className="mt-3 text-sm leading-6 text-error">{resetError}</p>}</div></div></section>;

  if (connected) {
    return <div className="container-page py-7 sm:py-10 lg:py-12">
      <OrderingHeader step={3} title={order ? "Your order has been received." : "Order confirmation"} description={PAYMENT_ORDER_CONFIRMATION} confirmationLabel="Confirmation" />
      <div className="mt-8">{loading ? <OrderingLoading message="Looking up your order…" /> : !order ? <section role="status" className="rounded-3xl border border-line bg-paper p-6 sm:p-10"><h2 className="font-display text-3xl">We couldn’t find that order.</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Open the confirmation from the same browser used at checkout. If you still need help, contact the business with your order reference.</p><div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/cart">Return to your cart</ButtonLink><ButtonLink href="/restaurant" variant="secondary">Explore the menu</ButtonLink></div></section> : <>
        <section className="mb-7 flex flex-col gap-5 rounded-3xl border border-sage/25 bg-sage/10 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"><div className="flex items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage text-white"><Check aria-hidden="true" className="h-6 w-6" /></span><div><p className="eyebrow text-sage">Order received</p><h2 className="mt-2 font-display text-2xl sm:text-3xl">Thank you. The kitchen has your order.</h2><p className="mt-2 text-sm leading-6 text-muted">Status: {order.status}. {PAYMENT_ORDER_CONFIRMATION}</p></div></div><div className="shrink-0 rounded-2xl bg-paper/80 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-muted">Order reference</p><p className="mt-2 break-all font-mono text-lg font-semibold">{order.reference}</p></div></section>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_380px]"><div className="space-y-7"><section aria-labelledby="confirmed-details-heading" className="rounded-3xl border border-line bg-paper p-6 sm:p-7"><p className="eyebrow text-ember">Your details</p><h2 id="confirmed-details-heading" className="mb-6 mt-3 font-display text-3xl">The who, where & when.</h2><CustomerSummary customer={order.customer} address={order.address} /><dl className="mt-6 space-y-4 border-t border-line pt-6 text-sm leading-7"><div><dt className="font-semibold">Fulfilment</dt><dd>{order.fulfilment === "delivery" ? "Delivery" : "Collection"}</dd></div><div><dt className="flex items-center gap-2 font-semibold"><Clock3 aria-hidden="true" className="h-4 w-4 text-ember" />Timing</dt><dd>{order.estimatedTime}</dd></div><div><dt className="font-semibold">Order notes</dt><dd className="whitespace-pre-wrap break-words">{order.notes || "No notes added."}</dd></div></dl></section></div>
        <aside aria-labelledby="confirmed-items-heading" className="rounded-3xl border border-line bg-paper p-6 shadow-card sm:p-7"><p className="eyebrow text-ember">Your selection</p><h2 id="confirmed-items-heading" className="mb-6 mt-3 font-display text-3xl">The delicious details.</h2><ItemSummary items={order.items} /><div className="mt-3 border-t border-line pt-5"><Totals subtotal={order.subtotal} charge={order.deliveryCharge} label={order.fulfilment === "delivery" ? "Delivery" : "Collection"} total={order.total} totalLabel="Order total" /></div><ButtonLink href="/bakery" variant="secondary" className="mt-6 w-full">Keep exploring</ButtonLink></aside></div>
      </>}</div>
    </div>;
  }

  return <div className="container-page py-7 sm:py-10 lg:py-12">
    <OrderingHeader step={3} title={order ? "A good-food moment. Demonstrated." : deleted ? "A fresh page. Details removed." : "Your local demo confirmation."} description="The final chapter of a sample ordering journey — no real order, payment, reservation or delivery." />
    <DemoWarning />
    <div className="mt-8">{loading ? <OrderingLoading message="Looking for the demo in this browser…" /> : !order ? <><section role="status" className="rounded-3xl border border-line bg-paper p-6 sm:p-10"><FlaskConical aria-hidden="true" className="h-10 w-10 text-ember" /><h2 ref={deletedHeading} tabIndex={-1} className="mt-5 font-display text-3xl">{deleted ? "Saved demo orders deleted." : reference ? "We couldn’t find that local demo." : "No demo reference was supplied."}</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{deleted ? "The saved demo order details have been removed from this browser. Your shopping cart is unchanged. There is no real order to cancel." : "Demo orders can only be opened in the same browser and site where they were created. The reference may be incorrect, the record may have been deleted, or browser storage may be blocked or unreadable. Nothing has been charged or sent to the business."}</p><div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/cart">Return to your cart</ButtonLink><ButtonLink href="/restaurant" variant="secondary">Explore the menu</ButtonLink></div></section>{privacyReset}</> : <>
      <section className="mb-7 flex flex-col gap-5 rounded-3xl border border-sage/25 bg-sage/10 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8"><div className="flex items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage text-white"><Check aria-hidden="true" className="h-6 w-6" /></span><div><p className="eyebrow text-sage">Local demo saved</p><h2 className="mt-2 font-display text-2xl sm:text-3xl">Thanks for trying a seat at our table.</h2><p className="mt-2 text-sm leading-6 text-muted">No real order has been placed. No email or SMS will be sent.</p></div></div><div className="shrink-0 rounded-2xl bg-paper/80 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-muted">Demo reference</p><p className="mt-2 break-all font-mono text-lg font-semibold">{order.reference}</p></div></section>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_380px]"><div className="space-y-7"><section aria-labelledby="confirmed-details-heading" className="rounded-3xl border border-line bg-paper p-6 sm:p-7"><p className="eyebrow text-ember">Your fictitious details</p><h2 id="confirmed-details-heading" className="mb-6 mt-3 font-display text-3xl">The who, where & when.</h2><CustomerSummary customer={order.customer} address={order.address} /><dl className="mt-6 space-y-4 border-t border-line pt-6 text-sm leading-7"><div><dt className="font-semibold">Fulfilment</dt><dd>{order.fulfilment === "delivery" ? "Demo delivery — not booked" : "Demo collection — do not travel to collect"}</dd></div><div><dt className="flex items-center gap-2 font-semibold"><Clock3 aria-hidden="true" className="h-4 w-4 text-ember" />Sample timing</dt><dd>{order.estimatedTime}</dd><dd className="text-xs text-muted">Illustrative only. Preparation has not started.</dd></div><div><dt className="font-semibold">Preferred timing</dt><dd>{order.preferredTime}</dd></div><div><dt className="font-semibold">Order notes</dt><dd className="whitespace-pre-wrap break-words">{order.notes || "No notes added."}</dd></div>{Number.isFinite(new Date(order.createdAt).getTime()) && <div><dt className="font-semibold">Demo created</dt><dd>{new Date(order.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })} (browser local time)</dd></div>}</dl></section>
      <section aria-labelledby="next-heading" className="rounded-3xl bg-cocoa p-6 text-cream sm:p-7"><p className="eyebrow text-honey">The next little moment</p><h2 id="next-heading" className="mt-3 font-display text-3xl">What happens next?</h2><ol className="mt-5 space-y-4 text-sm leading-7 text-cream/80"><li><strong className="text-cream">01 / Review the experience.</strong> Your sample order is saved only on this device. The business has not received it.</li><li><strong className="text-cream">02 / No action is needed.</strong> Don’t pay, wait for delivery or travel for collection. No food or time slot is reserved.</li><li><strong className="text-cream">03 / Finish with a clean slate.</strong> Delete the saved demo details below, or keep exploring the menu.</li></ol></section></div>
      <aside aria-labelledby="confirmed-items-heading" className="rounded-3xl border border-line bg-paper p-6 shadow-card sm:p-7"><p className="eyebrow text-ember">Your sample selection</p><h2 id="confirmed-items-heading" className="mb-6 mt-3 font-display text-3xl">The delicious details.</h2><ItemSummary items={order.items} /><div className="mt-3 border-t border-line pt-5"><Totals subtotal={order.subtotal} charge={order.deliveryCharge} label={order.fulfilment === "delivery" ? "Demo delivery" : "Demo collection"} total={order.total} /></div><p className="mt-4 text-xs leading-6 text-muted">Illustrative amounts. This is not a receipt, invoice or proof of payment.</p><ButtonLink href="/bakery" variant="secondary" className="mt-6 w-full">Keep exploring</ButtonLink></aside></div>
      {privacyReset}
    </>}</div>
  </div>;
}
