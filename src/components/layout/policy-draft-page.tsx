import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export interface PolicyDraftSection {
  id: string;
  title: string;
  summary: string;
  ownerDecisions: string[];
}

export function PolicyDraftPage({
  eyebrow,
  title,
  intro,
  verifiedScope,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  verifiedScope: string;
  sections: PolicyDraftSection[];
  children?: ReactNode;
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
          <p className="eyebrow text-ember">{eyebrow}</p>
          <h1 className="display-title mt-4 max-w-3xl text-4xl text-cocoa sm:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted">
            {intro}
          </p>
          <aside
            aria-label="Draft policy notice"
            className="mt-7 flex items-start gap-3 rounded-2xl border border-honey/60 bg-honey-light/25 p-5 text-sm leading-6 text-cocoa"
          >
            <ShieldAlert
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-ember"
            />
            <div>
              <p className="font-semibold">
                Draft structure only · Awaiting business-owner approval
              </p>
              <p className="mt-1 text-muted">{verifiedScope}</p>
            </div>
          </aside>
        </div>
      </header>

      <div className="container-page py-12 sm:py-16">
        {children}

        <div className="grid gap-6 md:grid-cols-2">
          {sections.map((section, index) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="rounded-3xl border border-line bg-paper p-6 sm:p-7"
            >
              <p className="eyebrow text-ember">
                {String(index + 1).padStart(2, "0")} / Draft section
              </p>
              <h2
                id={section.id}
                className="mt-3 font-display text-2xl tracking-tight text-cocoa"
              >
                {section.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                {section.summary}
              </p>
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-cocoa">
                  Owner input required before publication
                </p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
                  {section.ownerDecisions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
