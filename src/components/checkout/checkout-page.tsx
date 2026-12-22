"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Clock3, MapPin, Pencil, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { clientServices } from "@/services/client";
import type { BusinessInfo, CreateOrderInput, FulfilmentType } from "@/types";
import { storefrontIsConfigured, type StorefrontStatusPayload } from "@/lib/storefront-status";
import { createOrderInput, emptyFields, validateCheckout, type CheckoutErrors, type CheckoutFields } from "./checkout-validation";
import { CustomerSummary, DemoWarning, EmptyCart, ItemSummary, OrderingHeader, OrderingLoading, Totals } from "./ordering-ui";

const inputClass = "mt-2 block min-h-12 w-full rounded-xl border border-cocoa/20 bg-white px-4 py-3 text-base text-cocoa placeholder:text-muted/70 focus:border-ember focus:outline-2 focus:outline-offset-1 focus:outline-ember aria-invalid:border-error";
const panelClass = "rounded-3xl border border-line bg-paper p-5 sm:p-7";

function Field({ name, label, fields, errors, onChange, optional = false, type = "text", placeholder, maxLength = 200 }: { name: keyof CheckoutFields; label: string; fields: CheckoutFields; errors: CheckoutErrors; onChange: (name: keyof CheckoutFields, value: string) => void; optional?: boolean; type?: string; placeholder?: string; maxLength?: number }) {
  return <div><label htmlFor={name} className="text-sm font-semibold">{label}{optional && <span className="font-normal text-muted"> (optional)</span>}</label><input id={name} name={name} type={type} value={fields[name]} onChange={(event) => onChange(name, event.target.value)} required={!optional} autoComplete="off" inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined} maxLength={maxLength} placeholder={placeholder} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} className={inputClass} />{errors[name] && <p id={`${name}-error`} className="mt-2 text-sm text-error">{errors[name]}</p>}</div>;
}

export function CheckoutPage({ business }: { business: BusinessInfo }) {
  const { cart, hydrated, subtotal, clearCart } = useCart();
  const router = useRouter();
  const [fields, setFields] = useState<CheckoutFields>(emptyFields);
  const [fulfilment, setFulfilment] = useState<FulfilmentType>(business.deliveryOptions[0]?.id ?? "collection");
  const [acknowledged, setAcknowledged] = useState(false);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [review, setReview] = useState<{ input: CreateOrderInput; fingerprint: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [savedReference, setSavedReference] = useState("");
  const [connected, setConnected] = useState(false);
  const submitting = useRef(false);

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
  const errorSummary = useRef<HTMLDivElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const options = business.deliveryOptions.filter((option) => Number.isFinite(option.charge) && option.charge >= 0);
  const selectedOption = options.find((option) => option.id === fulfilment);
  const fingerprint = JSON.stringify(cart.items);
  const reviewIsCurrent = review?.fingerprint === fingerprint;
    const displayedSubtotal = review ? review.input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) : subtotal;

  function updateField(name: keyof CheckoutFields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function focusErrors() {
    requestAnimationFrame(() => errorSummary.current?.focus());
  }

  function beginReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCheckout(fields, fulfilment, options, cart.items, true, Date.now(), connected);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { focusErrors(); return; }
    setAcknowledged(false);
    setSubmissionError("");
    setReview({ input: createOrderInput(fields, fulfilment, cart.items, connected), fingerprint });
    requestAnimationFrame(() => reviewHeading.current?.focus());
  }

  function editDetails(target = "name") {
    setReview(null);
    setAcknowledged(false);
    setErrors({});
    setSubmissionError("");
    requestAnimationFrame(() => document.getElementById(target)?.focus());
  }

  async function submitDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !review || !reviewIsCurrent) return;
    const nextErrors = validateCheckout(fields, fulfilment, options, cart.items, acknowledged, Date.now(), connected);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) { focusErrors(); return; }
    submitting.current = true;
    setBusy(true);
    setSubmissionError("");
    let reference: string;
    try {
      const order = await clientServices.orders.createOrder(review.input);
      reference = order.reference;
    } catch {
      submitting.current = false;
      setBusy(false);
      setSubmissionError(
        connected
          ? "Your order could not be placed. Please try again or contact us directly."
          : "We couldn’t save the demo order in this browser. Storage may be full or blocked. Your cart and entered details have not been cleared. Enable browser storage, then try again — no payment or real order was made.",
      );
      focusErrors();
      return;
    }
    // Keep the submission lock after success, including if client-side navigation fails.
    setSavedReference(reference);
    clearCart();
    try { router.push(`/order-confirmation/${encodeURIComponent(reference)}`); }
    catch { setBusy(false); }
  }

  const errorEntries = Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1]));
  const field = (name: keyof CheckoutFields, label: string, props: Partial<Pick<React.ComponentProps<typeof Field>, "optional" | "type" | "placeholder" | "maxLength">> = {}) => <Field name={name} label={label} fields={fields} errors={errors} onChange={updateField} {...props} />;

  return <div className="container-page py-7 sm:py-10 lg:py-12">
    <OrderingHeader
      step={2}
      title={review ? "One last look. All yours?" : "A few details. Then, a little review."}
      description={
        connected
          ? "Guest checkout — no account required. Payment is not taken on this website."
          : "Guest checkout, thoughtfully simple. Try the complete experience with made-up details — there’s no payment step."
      }
      confirmationLabel={connected ? "Confirmation" : "Demo confirmation"}
    />
    {!connected ? <DemoWarning /> : null}
    <div className="mt-8">{savedReference ? <section role="status" className={panelClass}><Check aria-hidden="true" className="h-9 w-9 text-success" /><h2 className="mt-4 font-display text-3xl">Your local demo has been saved.</h2><p className="my-4 leading-7 text-muted">No real order has been placed. Reference: <strong className="break-all text-cocoa">{savedReference}</strong></p><ButtonLink href={`/order-confirmation/${encodeURIComponent(savedReference)}`}>View demo confirmation<ArrowRight aria-hidden="true" className="h-4 w-4" /></ButtonLink></section> : !hydrated ? <OrderingLoading /> : cart.items.length === 0 ? <EmptyCart /> : <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <div className="min-w-0">
        {(errorEntries.length > 0 || submissionError) && <div ref={errorSummary} role="alert" tabIndex={-1} className="mb-6 rounded-2xl border border-error/30 bg-error/5 p-5 focus:outline-2 focus:outline-error"><h2 className="font-semibold text-error">{submissionError ? "Your demo order was not completed" : "A few things need your attention"}</h2>{submissionError && <p className="mt-2 text-sm leading-7">{submissionError}</p>}{errorEntries.length > 0 && <ul className="mt-3 space-y-2 text-sm text-error">{errorEntries.map(([key, message]) => <li key={key}><a href={`#${key}`} className="underline underline-offset-4" onClick={(event) => { event.preventDefault(); if (review && key !== "acknowledgement") { editDetails(key); } else { document.getElementById(key)?.focus(); } }}>{message}</a></li>)}</ul>}</div>}
        {!review ? <form noValidate autoComplete="off" onSubmit={beginReview} className="space-y-6">
          <section className={panelClass} aria-labelledby="guest-heading"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow text-ember">01 / Guest details</p><h2 id="guest-heading" className="mt-3 font-display text-2xl">Who’s joining us?</h2></div>{!connected ? <Button type="button" variant="secondary" className="min-h-10 px-4 text-xs" onClick={() => { setFields({ ...emptyFields, name: "Demo Guest", phone: "00000000000", email: "guest@example.test", line1: "12 Example Lane", area: "Sample Quarter", city: "Fictional City", state: "Example State" }); setErrors({}); }}>Use fictitious sample details</Button> : null}</div><p className="mb-5 text-sm leading-6 text-muted">{connected ? "All fields are required unless marked optional. We will use these details to confirm your order." : "All fields are required unless marked optional. Please use made-up information, not your actual contact details."}</p><div className="grid gap-5 sm:grid-cols-2"><div className="sm:col-span-2">{field("name", connected ? "Your name" : "Fictitious guest name", { placeholder: connected ? undefined : "Demo Guest", maxLength: 100 })}</div>{field("phone", connected ? "Phone number" : "Sample phone number", { type: "tel", placeholder: connected ? undefined : "00000000000", maxLength: 30 })}{field("email", connected ? "Email address" : "Fictitious email address", { type: "email", placeholder: connected ? undefined : "guest@example.test", maxLength: 254 })}</div></section>
          <section id="fulfilment" tabIndex={-1} className={panelClass} aria-labelledby="fulfilment-heading"><p className="eyebrow text-ember">02 / Your way to enjoy</p><h2 id="fulfilment-heading" className="mt-3 font-display text-2xl">Collect or deliver?</h2><fieldset className="mt-6"><legend className="sr-only">Choose fulfilment</legend><div className="grid gap-3 sm:grid-cols-2">{options.map((option) => <label key={option.id} className={`relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors ${fulfilment === option.id ? "border-ember bg-ember/5" : "border-line hover:bg-shell/50"}`}><input type="radio" name="fulfilment" value={option.id} checked={fulfilment === option.id} onChange={() => { setFulfilment(option.id); setErrors((current) => ({ ...current, fulfilment: undefined })); }} className="mt-1 h-4 w-4 shrink-0 accent-ember" /><span className="min-w-0">{option.id === "delivery" ? <Truck aria-hidden="true" className="mb-3 h-5 w-5 text-ember" /> : <MapPin aria-hidden="true" className="mb-3 h-5 w-5 text-ember" />}<span className="block text-sm font-semibold">{option.name}</span><span className="mt-1 block text-sm font-semibold text-ember">{option.charge === 0 ? "Free" : formatPrice(option.charge)}</span><span className="mt-2 block text-xs leading-5 text-muted">{option.description}</span></span></label>)}</div>{options.length === 0 && <p className="text-sm text-error">No demo fulfilment options are configured. Checkout is unavailable.</p>}{errors.fulfilment && <p className="mt-3 text-sm text-error">{errors.fulfilment}</p>}</fieldset>
          {fulfilment === "delivery" ? <div className="mt-7 grid gap-5 border-t border-line pt-6 sm:grid-cols-2"><h3 className="font-semibold sm:col-span-2">{connected ? "Delivery address" : "Fictitious delivery address"}</h3><div className="sm:col-span-2">{field("line1", "Street address", { placeholder: connected ? undefined : "12 Example Lane" })}</div><div className="sm:col-span-2">{field("line2", "Apartment or additional address", { optional: true })}</div>{field("area", "Area", { placeholder: connected ? undefined : "Sample Quarter" })}{field("city", "City", { placeholder: connected ? undefined : "Fictional City" })}{field("state", "State", { optional: true })}{field("landmark", "Landmark", { optional: true })}</div> : <div className="mt-5 rounded-xl bg-shell/60 p-4 text-sm leading-7"><p className="font-semibold">{business.name}</p><p className="text-muted">{business.locationDisplay}</p>{!connected ? <p className="mt-1 text-xs text-muted">Demo only. Do not travel to collect an order.</p> : null}</div>}
          </section>
          <section className={panelClass} aria-labelledby="timing-heading"><p className="eyebrow text-ember">03 / The finishing touches</p><h2 id="timing-heading" className="mt-3 font-display text-2xl">Make a little room for good food.</h2><div className="mt-6"><label htmlFor="timing" className="text-sm font-semibold">Preferred {fulfilment === "delivery" ? "delivery" : "collection"} time</label><select id="timing" value={fields.timing} onChange={(event) => updateField("timing", event.target.value)} className={inputClass}><option value="soon">{connected ? "As soon as possible" : "As soon as possible — sample estimate"}</option><option value="scheduled">Choose a preferred date & time</option></select><p className="mt-2 text-xs leading-6 text-muted">A preference only, not an available or reserved slot. Times use your browser’s local timezone.</p></div>{fields.timing === "scheduled" && <div className="mt-5">{field("scheduledTime", "Preferred date and time", { type: "datetime-local" })}</div>}<p className="mt-4 flex items-start gap-2 text-sm leading-6 text-muted"><Clock3 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />{selectedOption?.estimatedTime ?? "Select a fulfilment option to see a sample time."}</p><div className="mt-6"><label htmlFor="notes" className="text-sm font-semibold">Order notes <span className="font-normal text-muted">(optional)</span></label><textarea id="notes" name="notes" value={fields.notes} onChange={(event) => updateField("notes", event.target.value)} maxLength={1000} rows={4} aria-invalid={Boolean(errors.notes)} aria-describedby="notes-help" className={`${inputClass} resize-y`} placeholder={connected ? "Allergies, timing notes or delivery instructions…" : "Add a fictitious note to try the experience."} /><p id="notes-help" className="mt-2 text-xs leading-6 text-muted">No real personal, medical or payment details. Notes are not monitored. {fields.notes.length}/1,000</p>{errors.notes && <p className="mt-2 text-sm text-error">{errors.notes}</p>}</div></section>
          <div className="flex flex-wrap items-center justify-between gap-4"><Link href="/cart" className="inline-flex min-h-12 items-center text-sm font-semibold text-muted hover:text-ember">Return to cart</Link><Button type="submit" disabled={!selectedOption}>{connected ? "Review order" : "Review demo order"}<ArrowRight aria-hidden="true" className="h-4 w-4" /></Button></div>
        </form> : <form noValidate onSubmit={submitDemo} className="space-y-6" aria-busy={busy}>
          <section className={panelClass} aria-labelledby="review-heading"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="eyebrow text-ember">{connected ? "Review your order" : "Review / Nothing sent yet"}</p><h2 ref={reviewHeading} tabIndex={-1} id="review-heading" className="mt-3 font-display text-3xl focus:outline-none">{connected ? "Check everything looks right." : "Your demo, at a glance."}</h2></div><Button type="button" variant="secondary" disabled={busy} onClick={() => editDetails()} className="min-h-10 px-4 text-xs"><Pencil aria-hidden="true" className="h-3.5 w-3.5" />Edit details</Button></div><div className="mt-6"><CustomerSummary customer={review.input.customer} address={review.input.address} /></div><dl className="mt-6 space-y-4 border-t border-line pt-6 text-sm leading-7"><div><dt className="font-semibold">{fulfilment === "delivery" ? "Delivery" : "Collection"}</dt><dd>{selectedOption?.name}</dd>{fulfilment === "collection" && <dd>{business.locationDisplay}</dd>}<dd className="text-muted">{selectedOption?.estimatedTime}</dd></div><div><dt className="font-semibold">Preferred timing</dt><dd>{review.input.preferredTime}</dd></div><div><dt className="font-semibold">Order notes</dt><dd className="whitespace-pre-wrap break-words">{review.input.notes || "No notes added."}</dd></div></dl><div className="mt-6 border-t border-line pt-6"><h3 className="mb-5 font-semibold">{connected ? "Your items" : "Every item in your demo"}</h3><ItemSummary items={review.input.items} /></div></section>
          {!reviewIsCurrent && <div role="alert" className="rounded-2xl border border-error/30 bg-error/5 p-5 text-sm leading-7">Your cart has changed since this review. Please <button type="button" onClick={() => editDetails()} className="font-semibold underline">return to details and review again</button> before creating the demo.</div>}
          {connected ? <section className={panelClass} aria-labelledby="place-order-heading"><ShieldCheck aria-hidden="true" className="h-7 w-7 text-ember" /><h2 id="place-order-heading" className="mt-3 font-display text-2xl">Place your guest order</h2><p className="mt-3 text-sm leading-7 text-muted">Submitting sends your order to D Sams for confirmation. Payment is not taken on this website.</p><Button type="submit" className="mt-6 w-full" disabled={busy || !reviewIsCurrent || !selectedOption}>{busy ? "Placing order…" : "Place order"}{!busy && <ArrowRight aria-hidden="true" className="h-4 w-4" />}</Button></section> : <section className={panelClass} aria-labelledby="demo-ack-heading"><ShieldCheck aria-hidden="true" className="h-7 w-7 text-ember" /><h2 id="demo-ack-heading" className="mt-3 font-display text-2xl">For demonstration. For your eyes only.</h2><p className="mt-3 text-sm leading-7 text-muted">Creating this demo saves the details and items on this device. Anyone with access to this browser may be able to see them. It does not contact the business, send email or SMS, reserve food, or take payment.</p><label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4"><input id="acknowledgement" type="checkbox" required checked={acknowledged} disabled={busy} onChange={(event) => { setAcknowledged(event.target.checked); setErrors((current) => ({ ...current, acknowledgement: undefined })); }} aria-invalid={Boolean(errors.acknowledgement)} aria-describedby={errors.acknowledgement ? "acknowledgement-error" : undefined} className="mt-1 h-5 w-5 shrink-0 accent-ember" /><span className="text-sm font-semibold leading-6">I have used fictitious details only and understand this creates a local demo, not a real order or payment.</span></label>{errors.acknowledgement && <p id="acknowledgement-error" className="mt-3 text-sm text-error">{errors.acknowledgement}</p>}<Button type="submit" className="mt-6 w-full" disabled={busy || !reviewIsCurrent || !selectedOption}>{busy ? "Saving local demo…" : "Create local demo order"}{!busy && <ArrowRight aria-hidden="true" className="h-4 w-4" />}</Button><p className="mt-3 text-center text-xs text-muted">No payment details are requested or accepted.</p></section>}
        </form>}
      </div>
      <aside aria-labelledby="checkout-summary-heading" className={`${panelClass} shadow-card lg:sticky lg:top-28`}><p className="eyebrow text-ember">A little anticipation</p><h2 id="checkout-summary-heading" className="mb-6 mt-3 font-display text-3xl">On your table</h2><ItemSummary items={review?.input.items ?? cart.items} /><div aria-live="polite" aria-atomic="true" className="mt-3 border-t border-line pt-5"><Totals subtotal={displayedSubtotal} charge={selectedOption?.charge} label={selectedOption?.name} /></div><p className="mt-4 text-xs leading-6 text-muted">{connected ? "Prices come from the published catalogue. Payment is not taken on this website." : "All amounts and timings are illustrative. No tax or payment is collected. This total is not a real quotation."}</p><Link href="/cart" aria-disabled={busy} tabIndex={busy ? -1 : undefined} onClick={(event) => { if (busy) event.preventDefault(); }} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-ember underline underline-offset-4">Edit items in cart</Link></aside>
    </div>}</div>
  </div>;
}
