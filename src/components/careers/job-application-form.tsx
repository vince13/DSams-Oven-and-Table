"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  LockKeyhole,
  Send,
  ShieldCheck,
} from "lucide-react";
import { clientServices } from "@/services/client";
import { CAREERS_PRIVACY_NOTICE_VERSION } from "@/lib/careers-privacy";
import type { JobPosition } from "@/types/careers";
import { cn } from "@/lib/utils";

type FormFields = {
  roleSlug: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  availability: string;
  currentRole: string;
  portfolioUrl: string;
  message: string;
  consent: boolean;
};

type FieldName = keyof FormFields | "cv";
type FieldErrors = Partial<Record<FieldName, string>>;

const inputClass =
  "mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-sm text-cocoa placeholder:text-muted/60 transition-colors focus:border-ember focus:outline-none focus:ring-2 focus:ring-ember/15";
const labelClass = "text-xs font-bold uppercase tracking-[0.12em] text-cocoa/70";
const errorClass = "mt-1.5 text-xs font-medium text-error";

const experienceOptions = [
  "No formal experience yet",
  "Less than 1 year",
  "1–2 years",
  "3–5 years",
  "More than 5 years",
];

const availabilityOptions = [
  "Immediately",
  "Within 2 weeks",
  "Within 1 month",
  "To be discussed",
];

const fieldIds: Record<FieldName, string> = {
  roleSlug: "application-role",
  fullName: "application-name",
  email: "application-email",
  phone: "application-phone",
  location: "application-location",
  experience: "application-experience",
  availability: "application-availability",
  currentRole: "application-current-role",
  portfolioUrl: "application-portfolio",
  message: "application-message",
  consent: "application-consent",
  cv: "application-cv",
};

const fieldLabels: Record<FieldName, string> = {
  roleSlug: "Role applying for",
  fullName: "Full name",
  email: "Email address",
  phone: "Phone number",
  location: "Where are you based?",
  experience: "Relevant experience",
  availability: "When can you start?",
  currentRole: "Current or most recent role",
  portfolioUrl: "CV or portfolio link",
  message: "Why would you like to join?",
  consent: "Applicant consent",
  cv: "CV upload",
};

const CV_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function readInitialRole(roles: JobPosition[], initialRole?: string) {
  return roles.some((role) => role.slug === initialRole)
    ? (initialRole as string)
    : "";
}

function getFieldErrors(
  fields: FormFields,
  roles: JobPosition[],
  cv: File | undefined,
  testMode: boolean,
): FieldErrors {
  const next: FieldErrors = {};
  const selectedRole = roles.find((role) => role.slug === fields.roleSlug);
  if (!fields.roleSlug || !selectedRole) next.roleSlug = "Choose the role you are applying for.";
  if (fields.fullName.trim().length < 2 || fields.fullName.trim().length > 100)
    next.fullName = "Enter your full name.";
  if (
    fields.email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())
  )
    next.email = "Enter a valid email address.";
  const phoneDigits = fields.phone.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(fields.phone.trim()) || phoneDigits.length < 7 || phoneDigits.length > 15)
    next.phone = "Enter a phone number with 7–15 digits.";
  if (fields.location.trim().length < 2 || fields.location.trim().length > 120)
    next.location = "Tell us where you are based.";
  if (!fields.experience) next.experience = "Select your relevant experience.";
  if (!fields.availability) next.availability = "Select your availability.";
  if (fields.portfolioUrl.trim()) {
    try {
      const url = new URL(fields.portfolioUrl.trim());
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
    } catch {
      next.portfolioUrl = "Enter a full link beginning with https://";
    }
  }
  if (testMode && !cv) {
    next.cv = "Upload a harmless test CV as a PDF, DOC or DOCX file.";
  } else if (cv) {
    if (!CV_TYPES.includes(cv.type) || cv.size > 5 * 1024 * 1024) {
      next.cv = "Upload a PDF, DOC or DOCX CV of 5 MB or smaller.";
    }
  }
  if (fields.message.trim().length < 30 || fields.message.trim().length > 3000)
    next.message = "Write 30–3,000 characters about why you would like to join.";
  if (!fields.consent)
    next.consent =
      "Please confirm that you have read the applicant privacy notice and consent to this application being processed.";
  return next;
}

export function JobApplicationForm({
  roles,
  initialRole,
  compact = false,
  unavailable = false,
  intakeUnavailable = false,
  testMode = false,
}: {
  roles: JobPosition[];
  initialRole?: string;
  compact?: boolean;
  unavailable?: boolean;
  intakeUnavailable?: boolean;
  testMode?: boolean;
}) {
  const [fields, setFields] = useState<FormFields>({
    roleSlug: readInitialRole(roles, initialRole),
    fullName: "",
    email: "",
    phone: "",
    location: "",
    experience: "",
    availability: "",
    currentRole: "",
    portfolioUrl: "",
    message: "",
    consent: false,
  });
  const [cv, setCv] = useState<File | undefined>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{
    reference: string;
    roleTitle: string;
    cvStored: boolean;
  } | null>(null);
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());
  const successRef = useRef<HTMLDivElement>(null);
  const submitErrorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (success) successRef.current?.focus();
  }, [success]);

  useEffect(() => {
    if (submitError) submitErrorRef.current?.focus();
  }, [submitError]);

  const selectedRole = roles.find((role) => role.slug === fields.roleSlug);
  const canSubmit = useMemo(
    () => Object.keys(getFieldErrors(fields, roles, cv, testMode)).length === 0,
    [fields, roles, cv, testMode],
  );

  function updateField<K extends keyof FormFields>(name: K, value: FormFields[K]) {
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || !canSubmit) return;
    setSubmitError("");
    const validation = getFieldErrors(fields, roles, cv, testMode);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      const firstInvalid = Object.keys(validation)[0] as FieldName;
      window.requestAnimationFrame(() => {
        document.getElementById(fieldIds[firstInvalid])?.focus();
      });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await clientServices.careers.submitApplication(
        {
          roleSlug: fields.roleSlug,
          roleTitle: selectedRole?.title ?? fields.roleSlug,
          fullName: fields.fullName.trim(),
          email: fields.email.trim(),
          phone: fields.phone.trim(),
          location: fields.location.trim(),
          experience: fields.experience,
          availability: fields.availability,
          currentRole: fields.currentRole.trim() || undefined,
          portfolioUrl: fields.portfolioUrl.trim() || undefined,
          message: fields.message.trim(),
          consent: fields.consent,
          privacyNoticeVersion: CAREERS_PRIVACY_NOTICE_VERSION,
          testIntake: testMode,
          cv,
        },
        { idempotencyKey: idempotencyKeyRef.current },
      );
      setSuccess({
        reference: result.reference,
        roleTitle: selectedRole?.title ?? fields.roleSlug,
        cvStored: result.cvStored,
      });
      setFields((current) => ({ ...current, consent: false }));
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "The application could not be submitted. Your details are still on this form so you can try again.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  if (roles.length === 0 || intakeUnavailable) {
    return (
      <div className="rounded-[1.75rem] border border-line bg-paper p-6 sm:p-9">
        <h2 className="font-display text-3xl tracking-tight text-cocoa">Applications</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          {unavailable
            ? "Published vacancies could not be loaded, so applications cannot be submitted."
            : intakeUnavailable
              ? "These are published vacancies on the careers site. Online applications are temporarily unavailable — no application will be recorded until intake is enabled."
              : "There are currently no published vacancies, so applications cannot be submitted."}
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        className="animate-gentle-rise overflow-hidden rounded-[1.75rem] border border-line bg-paper outline-none focus-visible:ring-2 focus-visible:ring-sage"
        role="status"
        aria-live="polite"
      >
        <div className="bg-sage px-6 py-8 text-white sm:px-10 sm:py-10">
          <CheckCircle2 aria-hidden className="h-10 w-10 text-white/80" />
          <p className="eyebrow mt-5 text-white/65">Application received</p>
          <h2 className="display-title mt-2 text-3xl sm:text-4xl">
            Thank you, {fields.fullName.split(" ")[0] || "there"}.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">
            Your application for <strong className="text-white">{success.roleTitle}</strong>{" "}
            has been received by D Sams Oven &amp; Table.
          </p>
        </div>
        <div className="p-6 sm:p-10">
          <div className="rounded-2xl border border-line bg-cream px-5 py-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              Application reference
            </p>
            <p className="mt-1 font-display text-2xl tracking-tight text-cocoa">
              {success.reference}
            </p>
          </div>
          <div className="mt-6 flex gap-3 rounded-xl bg-honey-light/30 p-4 text-sm leading-6 text-cocoa/75">
            <ShieldCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
            <p>
              Keep this reference for your records. D Sams will use the contact details you
              provided if the application is taken forward.
              {cv && !success.cvStored
                ? " The CV was not stored with this acknowledgement."
                : cv && success.cvStored
                  ? " Your CV was stored privately with the application."
                  : ""}
            </p>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                idempotencyKeyRef.current = crypto.randomUUID();
                setSuccess(null);
              }}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-cocoa px-6 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Start another application
            </button>
            <Link
              href="/careers"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-cocoa/20 px-6 text-sm font-semibold text-cocoa transition-colors hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Browse all roles
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      id="application-form"
      noValidate
      onSubmit={handleSubmit}
      className={cn(
        "overflow-hidden rounded-[1.75rem] border border-line bg-paper",
        !compact && "shadow-[0_22px_70px_rgba(52,37,22,0.06)]",
      )}
    >
      <div className="border-b border-line bg-cream/70 px-6 py-6 sm:px-9 sm:py-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="eyebrow text-ember">Application form</p>
            <h2 className="mt-2 font-display text-3xl tracking-tight text-cocoa">
              Introduce yourself.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              Share your experience, availability and, if you have one, a CV or portfolio link.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-cocoa/15 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
            <LockKeyhole aria-hidden className="h-3.5 w-3.5" />
            Guest application
          </span>
        </div>
      </div>

      <div className="space-y-8 p-6 sm:p-9">
        {Object.keys(errors).length > 0 && (
          <div
            role="alert"
            className="rounded-2xl border border-error/40 bg-error/5 p-5"
          >
            <h3 className="font-semibold text-error">
              Please check your application
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {(Object.keys(errors) as FieldName[]).map((name) => (
                <li key={name}>
                  <a
                    href={`#${fieldIds[name]}`}
                    onClick={(event) => {
                      event.preventDefault();
                      document.getElementById(fieldIds[name])?.focus();
                    }}
                    className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ember"
                  >
                    {fieldLabels[name]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <fieldset>
          <legend className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            01 · The role
          </legend>
          <div>
            <label htmlFor="application-role" className={labelClass}>
              Role applying for <span className="text-ember">*</span>
            </label>
            <select
              id="application-role"
              value={fields.roleSlug}
              onChange={(event) => updateField("roleSlug", event.target.value)}
              aria-invalid={Boolean(errors.roleSlug)}
              aria-describedby={errors.roleSlug ? "role-error" : undefined}
              className={inputClass}
            >
              <option value="">Select an open role</option>
              {roles.map((role) => (
                <option key={role.slug} value={role.slug}>
                  {role.title} · {role.department}
                </option>
              ))}
            </select>
            {errors.roleSlug && (
              <p id="role-error" className={errorClass}>
                {errors.roleSlug}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            02 · Your details
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="application-name" className={labelClass}>
                Full name <span className="text-ember">*</span>
              </label>
              <input
                id="application-name"
                name="name"
                autoComplete="name"
                maxLength={100}
                value={fields.fullName}
                onChange={(event) => updateField("fullName", event.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "name-error" : undefined}
                placeholder="Your full name"
                className={inputClass}
              />
              {errors.fullName && (
                <p id="name-error" className={errorClass}>
                  {errors.fullName}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="application-phone" className={labelClass}>
                Phone number <span className="text-ember">*</span>
              </label>
              <input
                id="application-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={fields.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                placeholder="e.g. 0800 000 0000"
                className={inputClass}
              />
              {errors.phone && (
                <p id="phone-error" className={errorClass}>
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="application-email" className={labelClass}>
                Email address <span className="text-ember">*</span>
              </label>
              <input
                id="application-email"
                name="email"
                type="email"
                autoComplete="email"
                value={fields.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                placeholder="you@example.com"
                className={inputClass}
              />
              {errors.email && (
                <p id="email-error" className={errorClass}>
                  {errors.email}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="application-location" className={labelClass}>
                Where are you based? <span className="text-ember">*</span>
              </label>
              <input
                id="application-location"
                name="location"
                autoComplete="address-level2"
                value={fields.location}
                onChange={(event) => updateField("location", event.target.value)}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? "location-error" : undefined}
                placeholder="Town, area or city"
                className={inputClass}
              />
              {errors.location && (
                <p id="location-error" className={errorClass}>
                  {errors.location}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
            03 · Your experience
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="application-experience" className={labelClass}>
                Relevant experience <span className="text-ember">*</span>
              </label>
              <select
                id="application-experience"
                value={fields.experience}
                onChange={(event) => updateField("experience", event.target.value)}
                aria-invalid={Boolean(errors.experience)}
                aria-describedby={errors.experience ? "experience-error" : undefined}
                className={inputClass}
              >
                <option value="">Select experience</option>
                {experienceOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              {errors.experience && (
                <p id="experience-error" className={errorClass}>
                  {errors.experience}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="application-availability" className={labelClass}>
                When can you start? <span className="text-ember">*</span>
              </label>
              <select
                id="application-availability"
                value={fields.availability}
                onChange={(event) => updateField("availability", event.target.value)}
                aria-invalid={Boolean(errors.availability)}
                aria-describedby={errors.availability ? "availability-error" : undefined}
                className={inputClass}
              >
                <option value="">Select availability</option>
                {availabilityOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              {errors.availability && (
                <p id="availability-error" className={errorClass}>
                  {errors.availability}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="application-current-role" className={labelClass}>
                Current or most recent role
              </label>
              <input
                id="application-current-role"
                value={fields.currentRole}
                onChange={(event) => updateField("currentRole", event.target.value)}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="application-portfolio" className={labelClass}>
                CV or portfolio link
              </label>
              <input
                id="application-portfolio"
                type="url"
                inputMode="url"
                value={fields.portfolioUrl}
                onChange={(event) => updateField("portfolioUrl", event.target.value)}
                aria-invalid={Boolean(errors.portfolioUrl)}
                aria-describedby={
                  errors.portfolioUrl ? "portfolio-error" : "portfolio-help"
                }
                placeholder="https://..."
                className={inputClass}
              />
              <p id="portfolio-help" className="mt-1.5 text-xs text-muted">
                Optional. You can also attach a CV below.
              </p>
              {errors.portfolioUrl && (
                <p id="portfolio-error" className={errorClass}>
                  {errors.portfolioUrl}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="application-cv" className={labelClass}>
                CV upload {testMode ? <span className="text-ember">*</span> : null}
              </label>
              <input
                id="application-cv"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(event) => {
                  setCv(event.target.files?.[0]);
                  setErrors((current) => ({ ...current, cv: undefined }));
                  setSubmitError("");
                }}
                aria-invalid={Boolean(errors.cv)}
                aria-describedby={errors.cv ? "cv-error" : "cv-help"}
                className="mt-2 block w-full text-sm text-cocoa file:mr-4 file:rounded-full file:border-0 file:bg-shell file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cocoa"
              />
              <p id="cv-help" className="mt-1.5 text-xs text-muted">
                {testMode
                  ? "Required for this test path. PDF, DOC or DOCX, up to 5 MB. Files are stored privately with the application."
                  : "Optional. PDF, DOC or DOCX, up to 5 MB. Files are stored privately with the application."}
              </p>
              {errors.cv && (
                <p id="cv-error" className={errorClass}>
                  {errors.cv}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="application-message" className={labelClass}>
              Why would you like to join? <span className="text-ember">*</span>
            </label>
            <textarea
              id="application-message"
              value={fields.message}
              onChange={(event) => updateField("message", event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : "message-help"}
              rows={5}
              maxLength={3000}
              placeholder="Tell us briefly about your experience, your approach to work and why this role interests you."
              className="mt-2 w-full resize-y rounded-xl border border-line bg-white px-4 py-3 text-sm leading-6 text-cocoa placeholder:text-muted/60 transition-colors focus:border-ember focus:outline-none focus:ring-2 focus:ring-ember/15"
            />
            <div className="mt-1.5 flex items-start justify-between gap-4">
              <p id="message-help" className="text-xs text-muted">
                A short, specific note is more useful than a long one.
              </p>
              <span
                className={cn(
                  "shrink-0 text-xs tabular-nums",
                  fields.message.length >= 30 ? "text-success" : "text-muted",
                )}
              >
                {fields.message.trim().length}/30 min
              </span>
            </div>
            {errors.message && (
              <p id="message-error" className={errorClass}>
                {errors.message}
              </p>
            )}
          </div>
        </fieldset>

        {testMode ? (
          <div className="rounded-2xl border border-ember/30 bg-ember/5 p-4 text-sm leading-6 text-cocoa">
            This is a controlled owner-test application path. Use synthetic details and a harmless
            test document only. Genuine public applications remain closed.
          </div>
        ) : null}

        <div className="rounded-2xl border border-honey/40 bg-honey-light/20 p-4 sm:p-5">
          <div className="flex gap-3">
            <FileText aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
            <div>
              <p className="text-sm font-semibold text-cocoa">Applicant privacy notice</p>
              <p className="mt-1 text-xs leading-5 text-muted">
                D Sams Oven &amp; Table receives this application and records it in BOMI for
                authorised recruitment review. CVs are stored privately. The full notice is
                awaiting owner and legal approval.{" "}
                <Link href="/careers/privacy" className="font-semibold text-ember underline-offset-4 hover:underline">
                  Read the applicant privacy notice
                </Link>
                .
              </p>
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6 text-cocoa">
            <input
              id="application-consent"
              type="checkbox"
              checked={fields.consent}
              onChange={(event) => updateField("consent", event.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={
                errors.consent ? "consent-error" : "consent-help"
              }
              className="mt-1 h-4 w-4 shrink-0 accent-ember"
            />
            <span id="consent-help">
              I have read the applicant privacy notice and consent to D Sams Oven &amp; Table
              processing this application for recruitment.
            </span>
          </label>
          {errors.consent && (
            <p id="consent-error" className={errorClass}>
              {errors.consent}
            </p>
          )}
        </div>

        {submitError && (
          <div
            ref={submitErrorRef}
            tabIndex={-1}
            role="alert"
            className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error outline-none focus-visible:ring-2 focus-visible:ring-error"
          >
            {submitError}
          </div>
        )}

        <div className="flex flex-col gap-4 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted">
            Required fields are marked <span className="text-ember">*</span>.
            <br className="hidden sm:block" /> No application fee or account is required.
          </p>
          <button
            type="submit"
            disabled={submitting || !canSubmit}
            aria-disabled={submitting || !canSubmit}
            className={cn(
              "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember active:scale-[0.98]",
              submitting
                ? "cursor-wait bg-ember/70 shadow-none"
                : canSubmit
                  ? "bg-ember shadow-[0_8px_24px_rgba(150,60,36,0.18)] hover:bg-ember-dark"
                  : "cursor-not-allowed bg-cocoa/20 text-white/75 shadow-none hover:bg-cocoa/20",
            )}
          >
            {submitting ? "Submitting application…" : "Submit application"}
            {!submitting && <Send aria-hidden className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </form>
  );
}
