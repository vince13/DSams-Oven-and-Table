import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export interface PolicyReviewContent {
  title: string;
  body: string;
  version: string;
  updatedAt?: string;
  intro?: string;
}

function isHeading(paragraph: string): boolean {
  if (paragraph.includes("\n") || paragraph.startsWith("http") || paragraph.length > 80) return false;
  if (/^[A-E]\.\s/.test(paragraph)) return true;
  return !/[.!?]$/.test(paragraph) && !/\d/.test(paragraph);
}

export function PolicyBody({ body }: { body: string }) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <article className="container-page grid max-w-3xl gap-5 py-12 sm:py-16">
      {paragraphs.map((paragraph) =>
        isHeading(paragraph) ? (
          <h2
            key={paragraph}
            className="mt-4 font-display text-2xl tracking-tight text-cocoa first:mt-0"
          >
            {paragraph}
          </h2>
        ) : (
          <p key={paragraph.slice(0, 64)} className="whitespace-pre-wrap text-base leading-8 text-cocoa">
            {paragraph}
          </p>
        ),
      )}
    </article>
  );
}

export function PolicyReviewPage({
  pathLabel,
  policy,
}: {
  pathLabel: string;
  policy: PolicyReviewContent;
}) {
  return (
    <>
      <header className="border-b border-line bg-shell/60 py-12 sm:py-16">
        <div className="container-page">
          <Link
            href="/"
            className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <p className="eyebrow text-ember">{pathLabel}</p>
          <h1 className="display-title mt-4 max-w-3xl text-4xl text-cocoa sm:text-6xl">
            {policy.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
            {policy.intro ??
              "This wording is prepared for owner review. It is not an approved or published policy."}
          </p>
          <aside
            aria-label="Owner review notice"
            className="mt-7 flex items-start gap-3 rounded-2xl border border-honey/60 bg-honey-light/25 p-5 text-sm leading-6 text-cocoa"
          >
            <ShieldAlert aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
            <div>
              <p className="font-semibold">Draft for owner review · Not approved · Not published</p>
              <p className="mt-1 text-muted">
                Version {policy.version}
                {policy.updatedAt ? ` · Updated ${policy.updatedAt.slice(0, 10)}` : ""}. Owner
                approval is still required. This page stays out of search results until an approved
                version is published.
              </p>
            </div>
          </aside>
        </div>
      </header>
      <PolicyBody body={policy.body} />
    </>
  );
}
