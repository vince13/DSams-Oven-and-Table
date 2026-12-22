"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { clientServices } from "@/services/client";
import {
  emptyEnquiryFields,
  enquiryTypes,
  fieldLabels,
  localDateToday,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryFields,
  type EnquiryProduct,
} from "./enquiry-fields";

const controlClass =
  "mt-2 min-h-12 w-full rounded-xl border border-line bg-paper px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-muted/80 focus:border-ember focus:ring-2 focus:ring-ember/20 aria-invalid:border-error disabled:opacity-60";

const subscribeNoop = () => () => {};

export function EnquiryForm({
  initialValues,
  products,
  notices = [],
  privacyNoticeVersion,
}: {
  initialValues: EnquiryFields;
  products: EnquiryProduct[];
  notices?: string[];
  privacyNoticeVersion: string;
}) {
  const [fields, setFields] = useState(initialValues);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [failure, setFailure] = useState("");
  const [reference, setReference] = useState("");
  const [pending, setPending] = useState(false);
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const today = ready ? localDateToday() : "";
  const [attempt, setAttempt] = useState(0);
  const submitting = useRef(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (attempt) summaryRef.current?.focus();
  }, [attempt]);
  useEffect(() => {
    if (reference) successRef.current?.focus();
  }, [reference]);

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
  const errorText = (key: keyof EnquiryFields) =>
    errors[key] ? (
      <p id={`enquiry-${key}-error`} className="mt-2 text-sm font-medium text-error">
        {errors[key]}
      </p>
    ) : null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || submitting.current) return;
    const nextErrors = validateEnquiry(fields);
    if (fields.product && !products.some((product) => product.slug === fields.product)) {
      nextErrors.product = "Choose a product from the catalogue or leave it unselected.";
    }
    setErrors(nextErrors);
    setFailure("");
    if (Object.keys(nextErrors).length) {
      setAttempt((value) => value + 1);
      return;
    }
    submitting.current = true;
    setPending(true);
    try {
      const result = await clientServices.enquiries.submitEnquiry(
        {
          type: fields.type,
          customer: {
            name: fields.name.trim(),
            phone: fields.phone.trim(),
            email: fields.email.trim() || undefined,
          },
          productSlug: fields.product || undefined,
          optionsText: fields.options.trim() || undefined,
          eventDate: fields.eventDate || undefined,
          servings: fields.servings || undefined,
          occasion: fields.occasion.trim() || undefined,
          budget: fields.budget.trim() || undefined,
          message: fields.message.trim(),
        },
        { idempotencyKey: crypto.randomUUID(), privacyNoticeVersion },
      );
      if (!result.reference) throw new Error("Missing reference");
      setFields(emptyEnquiryFields());
      setReference(result.reference);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Your enquiry could not be sent. Please try again or call us directly.";
      setFailure(message);
      setAttempt((value) => value + 1);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  if (reference) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-[1.75rem] border border-success/25 bg-paper p-6 shadow-soft outline-none focus-visible:ring-2 focus-visible:ring-success sm:p-10"
      >
        <CheckCircle2 aria-hidden="true" className="h-11 w-11 text-success" />
        <p className="eyebrow mt-6 text-success">Enquiry received</p>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl">Thank you — we have your message.</h2>
        <p className="mt-5 leading-7 text-muted">
          Our team will review your enquiry and contact you using the phone number or email you provided. This is a
          request for discussion, not a confirmed booking or quote.
        </p>
        <div className="mt-6 rounded-2xl bg-shell p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Your reference</p>
          <p className="mt-2 break-all font-mono text-xl font-semibold text-ember">{reference}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setReference("");
            setErrors({});
            setFailure("");
            setAttempt(0);
            requestAnimationFrame(() => headingRef.current?.focus());
          }}
          className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
        >
          Send another enquiry
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-[1.75rem] border border-line bg-paper p-5 shadow-soft sm:p-8 lg:p-10">
      <p className="eyebrow text-ember">Your enquiry</p>
      <h2
        ref={headingRef}
        tabIndex={-1}
        id="enquiry-form-heading"
        className="mt-3 font-display text-3xl outline-none sm:text-4xl"
      >
        Tell us what you have in mind.
      </h2>
      <p className="mt-4 text-sm leading-7 text-muted">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required. A preferred date is not a reservation.
      </p>
      {notices.length > 0 ? (
        <aside aria-label="Linked enquiry details" className="mt-5 rounded-xl bg-shell p-4 text-sm leading-6 text-muted">
          <ul className="list-disc space-y-1 pl-5">
            {notices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </aside>
      ) : null}
      <form onSubmit={submit} noValidate aria-labelledby="enquiry-form-heading" aria-busy={pending} className="mt-8">
        {(Object.values(errors).some(Boolean) || failure) && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            className="mb-7 rounded-2xl border border-error/40 bg-error/5 p-5 outline-none focus:ring-2 focus:ring-error"
          >
            <h3 className="font-semibold text-error">
              {failure ? "Your enquiry could not be sent" : "Please check your enquiry"}
            </h3>
            {failure ? <p className="mt-2 text-sm leading-6">{failure}</p> : null}
            <ul className="mt-2 space-y-2 text-sm">
              {Object.entries(errors)
                .filter(([, text]) => text)
                .map(([key, text]) => (
                  <li key={key}>
                    <a
                      className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ember"
                      href={`#enquiry-${key}`}
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(`enquiry-${key}`)?.focus();
                      }}
                    >
                      {fieldLabels[key as keyof EnquiryFields]}: {text}
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        )}
        <fieldset disabled={pending} className="min-w-0 space-y-7">
          <legend className="sr-only">Enquiry details</legend>
          {enquiryFieldGroups()}
        </fieldset>
      </form>
    </div>
  );

  function enquiryFieldGroups() {
    return (
      <>
        <div>
          <label htmlFor="enquiry-type" className="text-sm font-semibold">
            Enquiry type *
          </label>
          <select
            {...inputProps("type", "enquiry-type-hint")}
            required
            value={fields.type}
            onChange={(event) => update("type", event.target.value as EnquiryFields["type"])}
          >
            {enquiryTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <p id="enquiry-type-hint" className="mt-2 text-sm text-muted">
            {enquiryTypes.find((item) => item.value === fields.type)?.hint}
          </p>
          {errorText("type")}
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="enquiry-product" className="text-sm font-semibold">
              Product <span className="font-normal text-muted">(optional)</span>
            </label>
            <select {...inputProps("product")} value={fields.product} onChange={(event) => update("product", event.target.value)}>
              <option value="">No specific product / not sure yet</option>
              {products.map((product) => (
                <option key={product.id} value={product.slug}>
                  {product.name}
                </option>
              ))}
            </select>
            {errorText("product")}
          </div>
          <div>
            <label htmlFor="enquiry-options" className="text-sm font-semibold">
              Preferred options <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              {...inputProps("options", "enquiry-options-hint")}
              value={fields.options}
              onChange={(event) => update("options", event.target.value)}
              maxLength={500}
              placeholder="e.g. vanilla, two tiers"
            />
            <p id="enquiry-options-hint" className="mt-2 text-xs leading-5 text-muted">
              Flavours, sizes or preferences — not a confirmed specification.
            </p>
            {errorText("options")}
          </div>
        </div>
        <div className="border-t border-line pt-7">
          <h3 className="font-display text-2xl">Contact details</h3>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="enquiry-name" className="text-sm font-semibold">
                Your name *
              </label>
              <input
                {...inputProps("name")}
                required
                autoComplete="name"
                value={fields.name}
                onChange={(event) => update("name", event.target.value)}
                maxLength={100}
              />
              {errorText("name")}
            </div>
            <div>
              <label htmlFor="enquiry-phone" className="text-sm font-semibold">
                Phone number *
              </label>
              <input
                {...inputProps("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={fields.phone}
                onChange={(event) => update("phone", event.target.value)}
                maxLength={40}
              />
              {errorText("phone")}
            </div>
            <div>
              <label htmlFor="enquiry-email" className="text-sm font-semibold">
                Email address <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                {...inputProps("email")}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={fields.email}
                onChange={(event) => update("email", event.target.value)}
                maxLength={254}
              />
              {errorText("email")}
            </div>
          </div>
        </div>
        <div className="border-t border-line pt-7">
          <h3 className="font-display text-2xl">About your plan</h3>
          <p className="mt-2 text-sm leading-6 text-muted">Optional details help us prepare before we call you back.</p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="enquiry-eventDate" className="text-sm font-semibold">
                Preferred date
              </label>
              <input
                {...inputProps("eventDate")}
                type="date"
                min={today || undefined}
                value={fields.eventDate}
                onChange={(event) => update("eventDate", event.target.value)}
              />
              {errorText("eventDate")}
            </div>
            <div>
              <label htmlFor="enquiry-servings" className="text-sm font-semibold">
                Servings / guests
              </label>
              <input
                {...inputProps("servings")}
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                step={1}
                value={fields.servings}
                onChange={(event) => update("servings", event.target.value)}
                placeholder="e.g. 24"
              />
              {errorText("servings")}
            </div>
            <div>
              <label htmlFor="enquiry-occasion" className="text-sm font-semibold">
                Occasion
              </label>
              <input
                {...inputProps("occasion")}
                value={fields.occasion}
                onChange={(event) => update("occasion", event.target.value)}
                maxLength={100}
                placeholder="e.g. birthday lunch"
              />
              {errorText("occasion")}
            </div>
            <div>
              <label htmlFor="enquiry-budget" className="text-sm font-semibold">
                Indicative budget
              </label>
              <input
                {...inputProps("budget", "enquiry-budget-hint")}
                value={fields.budget}
                onChange={(event) => update("budget", event.target.value)}
                maxLength={100}
                placeholder="e.g. ₦50,000–₦75,000"
              />
              <p id="enquiry-budget-hint" className="mt-2 text-xs leading-5 text-muted">
                A guide only — not a quoted price.
              </p>
              {errorText("budget")}
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="enquiry-message" className="text-sm font-semibold">
            Your message *
          </label>
          <textarea
            {...inputProps("message", "enquiry-message-hint")}
            required
            rows={5}
            minLength={10}
            maxLength={3000}
            value={fields.message}
            onChange={(event) => update("message", event.target.value)}
            placeholder="Tell us about the cake, meal, catering need or question you have in mind…"
          />
          <p id="enquiry-message-hint" className="mt-2 text-xs leading-5 text-muted">
            10–3,000 characters.
          </p>
          {errorText("message")}
        </div>
        <div>
          <label
            htmlFor="enquiry-privacyConsent"
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-cream p-4"
          >
            <input
              id="enquiry-privacyConsent"
              name="privacyConsent"
              type="checkbox"
              required
              checked={fields.privacyConsent}
              onChange={(event) => update("privacyConsent", event.target.checked)}
              aria-invalid={Boolean(errors.privacyConsent)}
              aria-describedby={errors.privacyConsent ? "enquiry-privacyConsent-error" : undefined}
              className="mt-1 h-5 w-5 shrink-0 accent-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            />
            <span className="text-sm leading-6">
              I have read the{" "}
              <Link href="/privacy" className="font-semibold text-ember underline underline-offset-4">
                privacy notice
              </Link>{" "}
              and agree that D Sams may use my details to respond to this enquiry. *
            </span>
          </label>
          {errorText("privacyConsent")}
          <input type="hidden" name="privacyNoticeVersion" value={privacyNoticeVersion} readOnly />
        </div>
        <div className="flex flex-col gap-4 border-t border-line pt-6 sm:items-start">
          <button
            type="submit"
            disabled={pending || !ready}
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-ember px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              <>
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                Sending enquiry…
              </>
            ) : (
              <>
                Send enquiry
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </>
    );
  }
}