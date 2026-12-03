"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle, ShieldCheck } from "lucide-react";
import { clientServices } from "@/services/client";
import { DemoStorageControls } from "@/components/ui/demo-storage-controls";
import {
  emptyEnquiryFields, enquiryMessage, enquiryTypes, fieldLabels, localDateToday, validateEnquiry,
  type EnquiryErrors, type EnquiryFields, type EnquiryProduct,
} from "./enquiry-fields";

const controlClass = "mt-2 min-h-12 w-full rounded-xl border border-line bg-paper px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-muted/80 focus:border-ember focus:ring-2 focus:ring-ember/20 aria-invalid:border-error disabled:opacity-60";

const subscribeNoop = () => () => {};

export function EnquiryForm({ initialValues, products, notices = [] }: {
  initialValues: EnquiryFields;
  products: EnquiryProduct[];
  notices?: string[];
}) {
  const [fields, setFields] = useState(initialValues);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [failure, setFailure] = useState("");
  const [reference, setReference] = useState("");
  const [pending, setPending] = useState(false);
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const today = ready ? localDateToday() : "";
  const [attempt, setAttempt] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [expiryNotice, setExpiryNotice] = useState<string | null>(null);
  const submitting = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let active = true;
    async function syncSaved() {
      const count = (await clientServices.enquiries.countDemonstrationEnquiries?.()) ?? 0;
      const notice = clientServices.enquiries.getExpiryNotice?.() ?? null;
      if (active) {
        setSavedCount(count);
        setExpiryNotice(notice);
      }
    }
    void syncSaved();
    return () => { active = false; };
  }, []);
  useEffect(() => { if (attempt) summaryRef.current?.focus(); }, [attempt]);
  useEffect(() => { if (reference) successRef.current?.focus(); }, [reference]);

  function update<K extends keyof EnquiryFields>(key: K, value: EnquiryFields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setFailure("");
  }

  const inputProps = (key: keyof EnquiryFields, hint?: string) => ({
    id: `enquiry-${key}`,
    name: key,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": [hint, errors[key] ? `enquiry-${key}-error` : ""].filter(Boolean).join(" ") || undefined,
    className: controlClass,
  });
  const errorText = (key: keyof EnquiryFields) => errors[key] ? <p id={`enquiry-${key}-error`} className="mt-2 text-sm font-medium text-error">{errors[key]}</p> : null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || submitting.current) return;
    const nextErrors = validateEnquiry(fields);
    if (fields.product && !products.some((product) => product.slug === fields.product)) nextErrors.product = "Choose a product from the catalogue or leave it unselected.";
    setErrors(nextErrors);
    setFailure("");
    if (Object.keys(nextErrors).length) { setAttempt((value) => value + 1); return; }
    submitting.current = true;
    setPending(true);
    try {
      const result = await clientServices.enquiries.submitEnquiry({
        type: fields.type,
        customer: { name: fields.name.trim(), phone: fields.phone.trim(), email: fields.email.trim() },
        eventDate: fields.eventDate || undefined,
        servings: fields.servings || undefined,
        occasion: fields.occasion.trim() || undefined,
        budget: fields.budget.trim() || undefined,
        message: enquiryMessage(fields, products),
      });
      if (!result.reference) throw new Error("Missing demo reference");
      setFields(emptyEnquiryFields());
      setReference(result.reference);
      setExpiryNotice(null);
      setSavedCount((await clientServices.enquiries.countDemonstrationEnquiries?.()) ?? savedCount + 1);
    } catch {
      setFailure("The demo could not save to this browser. Browser storage may be blocked, full or contain an unreadable demo record. Your entries remain in this form. Check your browser’s site-storage settings and try again; nothing was sent to the business.");
      setAttempt((value) => value + 1);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  if (reference) return (
    <div ref={successRef} tabIndex={-1} role="status" className="rounded-[1.75rem] border border-success/25 bg-paper p-6 shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-success sm:p-10">
      <CheckCircle2 aria-hidden="true" className="h-11 w-11 text-success" />
      <p className="eyebrow mt-6 text-success">Local demo complete · not sent</p>
      <h2 className="mt-3 font-display text-3xl sm:text-4xl">A little preview of what’s next.</h2>
      <p className="mt-5 leading-7 text-muted">Your fictitious enquiry was saved only in this browser by the existing demo adapter. The business has not received it. No booking, order, quote or follow-up has been arranged.</p>
      <div className="mt-6 rounded-2xl bg-shell p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Local-only reference</p>
        <p className="mt-2 break-all font-mono text-xl font-semibold text-ember">{reference}</p>
      </div>
      <p className="mt-5 text-sm leading-6 text-muted">Demo entries persist in this browser’s local storage for up to 7 days (up to 30 enquiries). You can remove them anytime below or through your browser’s site-data settings. Please never use real customer information here.</p>
      <button type="button" onClick={() => { setReference(""); setErrors({}); setFailure(""); setAttempt(0); requestAnimationFrame(() => headingRef.current?.focus()); }} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">Start another demo enquiry<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></button>
      <DemoStorageControls
        itemLabel="enquiry"
        pluralLabel="enquiries"
        savedCount={savedCount}
        expiryNotice={expiryNotice}
        onClear={async () => {
          await clientServices.enquiries.clearDemonstrationEnquiries?.();
          setSavedCount(0);
          setExpiryNotice(null);
        }}
      />
    </div>
  );

  return (
    <div className="rounded-[1.75rem] border border-line bg-paper p-5 shadow-soft sm:p-8 lg:p-10">
      <p className="eyebrow text-ember">The details make the difference</p>
      <h2 ref={headingRef} tabIndex={-1} id="enquiry-form-heading" className="mt-3 font-display text-3xl outline-none sm:text-4xl">Tell us what you have in mind.</h2>
      <p className="mt-4 text-sm leading-7 text-muted">Fields marked <span aria-hidden="true">*</span><span className="sr-only">with an asterisk</span> are required. For this preview, use a made-up name and number, and an example.com email if needed.</p>
      <div id="enquiry-demo-warning" className="mt-6 flex gap-3 rounded-2xl border border-honey/40 bg-honey-light/25 p-4 text-sm leading-6 text-cocoa">
        <ShieldCheck aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" />
        <p><strong>Fictitious information only.</strong> This is a local-only demo, not a way to contact the business. Submitting stores your entries in this browser’s local storage using the demo adapter. Nothing is transmitted. Do not enter real names, contact details, addresses, payment details or sensitive information.</p>
      </div>
      {notices.length > 0 && <aside aria-label="Linked enquiry details" className="mt-5 rounded-xl bg-shell p-4 text-sm leading-6 text-muted"><ul className="list-disc space-y-1 pl-5">{notices.map((notice) => <li key={notice}>{notice}</li>)}</ul></aside>}
      <noscript><p className="mt-5 font-semibold text-error">JavaScript is required for this local demo. The submit button is disabled to prevent a normal form submission.</p></noscript>
      <form onSubmit={submit} noValidate autoComplete="off" aria-labelledby="enquiry-form-heading" aria-describedby="enquiry-demo-warning" aria-busy={pending} className="mt-8">
        {(Object.values(errors).some(Boolean) || failure) && (
          <div ref={summaryRef} tabIndex={-1} role="alert" className="mb-7 rounded-2xl border border-error/40 bg-error/5 p-5 outline-none focus:ring-2 focus:ring-error">
            <h3 className="font-semibold text-error">{failure ? "The local demo could not be saved" : "Please check your enquiry"}</h3>
            {failure && <p className="mt-2 text-sm leading-6">{failure}</p>}
            <ul className="mt-2 space-y-2 text-sm">{Object.entries(errors).filter(([, text]) => text).map(([key, text]) => <li key={key}><a className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ember" href={`#enquiry-${key}`} onClick={(event) => { event.preventDefault(); document.getElementById(`enquiry-${key}`)?.focus(); }}>{fieldLabels[key as keyof EnquiryFields]}: {text}</a></li>)}</ul>
          </div>
        )}
        <fieldset disabled={pending} className="min-w-0 space-y-7">
          <legend className="sr-only">Demo enquiry details</legend>
          <div>
            <label htmlFor="enquiry-type" className="text-sm font-semibold">Enquiry type *</label>
            <select {...inputProps("type", "enquiry-type-hint")} required value={fields.type} onChange={(event) => update("type", event.target.value as EnquiryFields["type"])}>{enquiryTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select>
            <p id="enquiry-type-hint" className="mt-2 text-sm text-muted">{enquiryTypes.find((item) => item.value === fields.type)?.hint}</p>{errorText("type")}
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div><label htmlFor="enquiry-product" className="text-sm font-semibold">Product <span className="font-normal text-muted">(optional)</span></label><select {...inputProps("product")} value={fields.product} onChange={(event) => update("product", event.target.value)}><option value="">No specific product / not sure yet</option>{products.map((product) => <option key={product.id} value={product.slug}>{product.name}</option>)}</select>{errorText("product")}</div>
            <div><label htmlFor="enquiry-options" className="text-sm font-semibold">Preferred options <span className="font-normal text-muted">(optional)</span></label><input {...inputProps("options", "enquiry-options-hint")} value={fields.options} onChange={(event) => update("options", event.target.value)} maxLength={500} placeholder="e.g. vanilla, two tiers" /><p id="enquiry-options-hint" className="mt-2 text-xs leading-5 text-muted">Editable preferences only; availability is not confirmed.</p>{errorText("options")}</div>
          </div>
          <div className="border-t border-line pt-7">
            <h3 className="font-display text-2xl">Your demo contact details</h3>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2"><label htmlFor="enquiry-name" className="text-sm font-semibold">Customer name *</label><input {...inputProps("name")} required value={fields.name} onChange={(event) => update("name", event.target.value)} maxLength={100} placeholder="e.g. Sample Guest" />{errorText("name")}</div>
              <div><label htmlFor="enquiry-phone" className="text-sm font-semibold">Phone number *</label><input {...inputProps("phone")} type="tel" inputMode="tel" required value={fields.phone} onChange={(event) => update("phone", event.target.value)} maxLength={40} placeholder="Use a fictitious number" />{errorText("phone")}</div>
              <div><label htmlFor="enquiry-email" className="text-sm font-semibold">Email address <span className="font-normal text-muted">(optional)</span></label><input {...inputProps("email")} type="email" inputMode="email" value={fields.email} onChange={(event) => update("email", event.target.value)} maxLength={254} placeholder="guest@example.com" />{errorText("email")}</div>
            </div>
          </div>
          <div className="border-t border-line pt-7">
            <h3 className="font-display text-2xl">A little about the plan</h3>
            <p className="mt-2 text-sm leading-6 text-muted">These details are optional. A preferred date is not a confirmed booking.</p>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              <div><label htmlFor="enquiry-eventDate" className="text-sm font-semibold">Preferred date</label><input {...inputProps("eventDate")} type="date" min={today || undefined} value={fields.eventDate} onChange={(event) => update("eventDate", event.target.value)} />{errorText("eventDate")}</div>
              <div><label htmlFor="enquiry-servings" className="text-sm font-semibold">Servings / guests</label><input {...inputProps("servings")} type="number" inputMode="numeric" min={1} max={100000} step={1} value={fields.servings} onChange={(event) => update("servings", event.target.value)} placeholder="e.g. 24" />{errorText("servings")}</div>
              <div><label htmlFor="enquiry-occasion" className="text-sm font-semibold">Occasion</label><input {...inputProps("occasion")} value={fields.occasion} onChange={(event) => update("occasion", event.target.value)} maxLength={100} placeholder="e.g. a birthday lunch" />{errorText("occasion")}</div>
              <div><label htmlFor="enquiry-budget" className="text-sm font-semibold">Indicative budget</label><input {...inputProps("budget", "enquiry-budget-hint")} value={fields.budget} onChange={(event) => update("budget", event.target.value)} maxLength={100} placeholder="e.g. ₦50,000–₦75,000" /><p id="enquiry-budget-hint" className="mt-2 text-xs leading-5 text-muted">Include currency; a guide only, not a price or quote.</p>{errorText("budget")}</div>
            </div>
          </div>
          <div><label htmlFor="enquiry-message" className="text-sm font-semibold">Your message *</label><textarea {...inputProps("message", "enquiry-message-hint")} required rows={5} minLength={10} maxLength={3000} value={fields.message} onChange={(event) => update("message", event.target.value)} placeholder="Describe a fictional request: theme, quantities, preferred food or a question…" /><p id="enquiry-message-hint" className="mt-2 text-xs leading-5 text-muted">10–3,000 characters. Keep all details fictional; no real personal or sensitive information.</p>{errorText("message")}</div>
          <div><label htmlFor="enquiry-demoConsent" className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-cream p-4"><input id="enquiry-demoConsent" name="demoConsent" type="checkbox" required checked={fields.demoConsent} onChange={(event) => update("demoConsent", event.target.checked)} aria-invalid={Boolean(errors.demoConsent)} aria-describedby={errors.demoConsent ? "enquiry-demoConsent-error" : undefined} className="mt-1 h-5 w-5 shrink-0 accent-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember" /><span className="text-sm leading-6">I am using fictitious information. I understand this saves a local demo in my browser and does not send an enquiry to D Sams. *</span></label>{errorText("demoConsent")}</div>
          <div className="flex flex-col gap-4 border-t border-line pt-6 sm:items-start">
            <button type="submit" disabled={pending || !ready} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-ember px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember disabled:cursor-not-allowed disabled:opacity-60">{pending ? <><LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />Saving local demo…</> : <>Save demo enquiry<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></>}</button>
            <p role="status" className="text-xs leading-5 text-muted">{pending ? "Saving in this browser only. Nothing is being sent to the business." : "No transmission. No payment. No confirmed order or reservation."}</p>
          </div>
        </fieldset>
      </form>
      <DemoStorageControls
        itemLabel="enquiry"
        pluralLabel="enquiries"
        savedCount={savedCount}
        expiryNotice={expiryNotice}
        onClear={async () => {
          await clientServices.enquiries.clearDemonstrationEnquiries?.();
          setSavedCount(0);
          setExpiryNotice(null);
        }}
      />
    </div>
  );
}
