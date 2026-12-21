"use client";

import Link from "next/link";

export default function CareersError({ reset }: { reset: () => void }) {
  return (
    <div className="container-page py-16">
      <section
        role="alert"
        className="max-w-2xl rounded-3xl border border-line bg-paper p-8 shadow-soft"
      >
        <p className="eyebrow text-ember">Careers</p>
        <h1 className="mt-4 font-display text-4xl">We couldn&apos;t load careers.</h1>
        <p className="mt-5 leading-7 text-muted">
          Published vacancies could not be loaded. Try again, or return to the careers page.
          If you were submitting an application, your details were not confirmed as received.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={reset}
            className="min-h-12 rounded-full bg-ember px-6 text-sm font-semibold text-white"
          >
            Try again
          </button>
          <Link
            href="/careers"
            className="inline-flex min-h-12 items-center rounded-full border border-line px-6 text-sm font-semibold"
          >
            Back to careers
          </Link>
        </div>
      </section>
    </div>
  );
}
