import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Vacancy not open",
  robots: { index: false, follow: false },
};

export default function CareersVacancyNotOpenPage() {
  return (
    <section className="container-page py-20 text-center sm:py-28">
      <p className="eyebrow text-ember">Careers</p>
      <h1 className="display-title mx-auto mt-4 max-w-2xl text-4xl text-cocoa sm:text-6xl">
        This vacancy is not open.
      </h1>
      <p className="mx-auto mt-6 max-w-lg text-base leading-8 text-muted">
        Only approved, published openings can be viewed or applied for. This page is not a live vacancy.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/careers"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-ember px-6 text-sm font-semibold text-white"
        >
          View published vacancies
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-cocoa/20 px-6 text-sm font-semibold text-cocoa"
        >
          Back to the table
        </Link>
      </div>
    </section>
  );
}
