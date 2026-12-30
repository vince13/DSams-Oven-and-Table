"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { clientServices } from "@/services/client";
import type { FulfilmentType } from "@/types";
import { PAYMENT_AT_CHECKOUT, PAYMENT_INTEGRATION_SHORT } from "@/lib/customer-messaging";
import { EmptyCart, ItemSummary, OrderingHeader, OrderingLoading, Totals } from "./ordering-ui";

interface CheckoutContext {
  delivery: {
    capabilities: { delivery: boolean; collection: boolean };
    collection: { available: boolean; points: Array<{ id: string; name: string; addressLine: string }> };
    zones: Array<{ id: string; name: string; deliveryAvailable: boolean; deliveryFeeMinor: number }>;
  };
  geography: {
    states: Array<{ id: string; name: string }>;
    lgas: Array<{ id: string; name: string; stateId: string }>;
  };
  policies: Array<{ id: string; policyType: string; version: string; documentUrl?: string }>;
}

const inputClass =
  "mt-2 block min-h-12 w-full rounded-xl border border-cocoa/20 bg-white px-4 py-3 text-base text-cocoa";

export function ConnectedCheckoutPage() {
  const { cart, hydrated, subtotal, clearCart } = useCart();
  const router = useRouter();
  const [context, setContext] = useState<CheckoutContext | null>(null);
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [fulfilment, setFulfilment] = useState<FulfilmentType>("collection");
  const [collectionPointId, setCollectionPointId] = useState("");
  const [line1, setLine1] = useState("");
  const [stateId, setStateId] = useState("");
  const [lgaId, setLgaId] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/storefront/checkout-context", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message ?? "Checkout is unavailable.");
        if (!active) return;
        setContext(payload as CheckoutContext);
        const firstPoint = payload.delivery?.collection?.points?.[0]?.id ?? "";
        setCollectionPointId(firstPoint);
        if (!payload.delivery?.collection?.available && payload.delivery?.delivery?.available) {
          setFulfilment("delivery");
        }
      })
      .catch((reason: unknown) => {
        if (active) setLoadError(reason instanceof Error ? reason.message : "Checkout is unavailable.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if ((cart.unresolvedItems ?? []).length > 0) {
      setError("Some saved cart items could not be restored. Return to the cart to remove or reselect them.");
      return;
    }
    if (!consent) {
      setError("Please confirm that you have read the privacy notice before placing the order.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const order = await clientServices.orders.createOrder({
        customer: { name, phone, email },
        fulfilment,
        address:
          fulfilment === "delivery"
            ? { line1, area: "", city: "", state: stateId }
            : undefined,
        preferredTime: "As soon as possible",
        notes,
        items: cart.items,
        collectionPointId: fulfilment === "collection" ? collectionPointId : undefined,
        stateId: fulfilment === "delivery" ? stateId : undefined,
        lgaId: fulfilment === "delivery" ? lgaId || undefined : undefined,
      });
      clearCart();
      router.push(`/order-confirmation/${encodeURIComponent(order.reference)}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The order could not be placed.");
      setBusy(false);
    }
  }

  const deliveryFee =
    fulfilment === "delivery"
      ? (context?.delivery.zones.find((zone) => zone.deliveryAvailable)?.deliveryFeeMinor ?? 0)
      : 0;
  const lgas = context?.geography.lgas.filter((lga) => !stateId || lga.stateId === stateId) ?? [];

  return (
    <div className="container-page py-7 sm:py-10 lg:py-12">
      <OrderingHeader
        step={2}
        title="Guest checkout"
        description={PAYMENT_AT_CHECKOUT}
        confirmationLabel="Confirmation"
      />
      {!hydrated || (!context && !loadError) ? (
        <OrderingLoading />
      ) : loadError ? (
        <p role="alert" className="rounded-2xl border border-error/30 bg-error/5 p-5 text-sm text-error">
          {loadError}
        </p>
      ) : (cart.unresolvedItems ?? []).length > 0 ? (
        <p role="alert" className="rounded-2xl border border-error/30 bg-error/5 p-5 text-sm text-error">
          Some saved cart items could not be restored. Return to the cart to remove or reselect them before checkout.
        </p>
      ) : cart.items.length === 0 ? (
        <EmptyCart connected />
      ) : (
        <form onSubmit={submit} className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6 rounded-3xl border border-line bg-paper p-5 sm:p-7">
            <label className="block text-sm font-semibold">
              Full name
              <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="block text-sm font-semibold">
              Phone
              <input className={inputClass} value={phone} onChange={(event) => setPhone(event.target.value)} required minLength={5} />
            </label>
            <label className="block text-sm font-semibold">
              Email
              <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">Collection or delivery</legend>
              {context?.delivery.collection.available ? (
                <label className="flex gap-2 text-sm">
                  <input type="radio" checked={fulfilment === "collection"} onChange={() => setFulfilment("collection")} />
                  Collection
                </label>
              ) : null}
              {context?.delivery.capabilities.delivery ? (
                <label className="flex gap-2 text-sm">
                  <input type="radio" checked={fulfilment === "delivery"} onChange={() => setFulfilment("delivery")} />
                  Delivery
                </label>
              ) : null}
            </fieldset>
            {fulfilment === "collection" ? (
              <label className="block text-sm font-semibold">
                Collection point
                <select className={inputClass} value={collectionPointId} onChange={(event) => setCollectionPointId(event.target.value)} required>
                  {(context?.delivery.collection.points ?? []).map((point) => (
                    <option key={point.id} value={point.id}>
                      {point.name} — {point.addressLine}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <>
                <label className="block text-sm font-semibold">
                  Street address
                  <input className={inputClass} value={line1} onChange={(event) => setLine1(event.target.value)} required minLength={3} />
                </label>
                <label className="block text-sm font-semibold">
                  State
                  <select className={inputClass} value={stateId} onChange={(event) => { setStateId(event.target.value); setLgaId(""); }} required>
                    <option value="">Choose a state</option>
                    {(context?.geography.states ?? []).map((state) => (
                      <option key={state.id} value={state.id}>{state.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-semibold">
                  Local government area
                  <select className={inputClass} value={lgaId} onChange={(event) => setLgaId(event.target.value)}>
                    <option value="">Optional</option>
                    {lgas.map((lga) => (
                      <option key={lga.id} value={lga.id}>{lga.name}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label className="block text-sm font-semibold">
              Order notes
              <textarea className={inputClass} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} />
            </label>
            <label className="flex items-start gap-3 text-sm leading-6">
              <input type="checkbox" className="mt-1" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
              <span>
                I have read the{" "}
                {(context?.policies ?? [])
                  .filter((policy) => policy.policyType === "privacy" || policy.policyType === "terms")
                  .map((policy, index, list) => (
                    <span key={policy.id}>
                      {policy.documentUrl ? (
                        <a className="underline" href={policy.documentUrl} target="_blank" rel="noreferrer">
                          {policy.policyType} policy
                        </a>
                      ) : (
                        `${policy.policyType} policy`
                      )}
                      {index < list.length - 1 ? " and " : ""}
                    </span>
                  ))}
                {!(context?.policies ?? []).some((policy) => policy.policyType === "privacy" || policy.policyType === "terms")
                  ? "privacy notice"
                  : ""}{" "}
                and agree to place this order.
              </span>
            </label>
            {error ? <p role="alert" className="text-sm text-error">{error}</p> : null}
            <Button type="submit" disabled={busy}>{busy ? "Placing order…" : "Place order"}</Button>
            <p className="text-xs text-muted">{PAYMENT_INTEGRATION_SHORT} We will confirm your order and contact you about payment.</p>
          </div>
          <aside className="rounded-3xl border border-line bg-paper p-5">
            <ItemSummary items={cart.items} />
            <div className="mt-4 border-t border-line pt-4">
              <Totals subtotal={subtotal} charge={deliveryFee} label={fulfilment === "delivery" ? "Delivery" : "Collection"} totalLabel="Order total" />
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
