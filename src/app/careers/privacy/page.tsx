import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { CAREERS_PRIVACY_NOTICE, CAREERS_PRIVACY_NOTICE_VERSION } from "@/lib/careers-privacy";

export const metadata: Metadata = pageMetadata({
  title: "Applicant privacy notice",
  description:
    "Draft applicant privacy notice for D Sams Oven & Table careers applications, prepared for owner and legal review.",
  path: "/careers/privacy",
  noIndex: true,
});

export default function CareersPrivacyPage() {
  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="container-page max-w-3xl">
        <p className="eyebrow text-ember">Careers</p>
        <h1 className="display-title mt-3 text-4xl text-cocoa sm:text-5xl">
          {CAREERS_PRIVACY_NOTICE.title}
        </h1>
        <p className="mt-5 rounded-2xl border border-honey/40 bg-honey-light/20 p-4 text-sm leading-6 text-cocoa">
          {CAREERS_PRIVACY_NOTICE.status}
        </p>
        <p className="mt-3 text-xs leading-5 text-muted">
          Notice version: {CAREERS_PRIVACY_NOTICE_VERSION}. Status: owner-review-required.
        </p>
        <div className="mt-10 space-y-8">
          {CAREERS_PRIVACY_NOTICE.sections.map((section) => (
            <article key={section.title}>
              <h2 className="font-display text-2xl tracking-tight text-cocoa">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{section.body}</p>
            </article>
          ))}
        </div>
        <article className="mt-10">
          <h2 className="font-display text-2xl tracking-tight text-cocoa">
            Assumptions awaiting owner confirmation
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-muted">
            {CAREERS_PRIVACY_NOTICE.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <p className="mt-10 text-sm">
          <Link href="/careers" className="font-semibold text-ember underline-offset-4 hover:underline">
            Back to careers
          </Link>
        </p>
      </div>
    </section>
  );
}
