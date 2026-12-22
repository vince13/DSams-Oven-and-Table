import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import {
  CAREERS_PRIVACY_NOTICE,
  CAREERS_PRIVACY_NOTICE_SOURCE,
  CAREERS_PRIVACY_NOTICE_VERSION_BOMI,
  careersPrivacyNoticeVersion,
} from "@/lib/careers-privacy";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "Applicant privacy notice",
    description:
      "How D Sams Oven & Table handles information submitted through careers applications.",
    path: "/careers/privacy",
  });
}

export default async function CareersPrivacyPage() {
  const noticeVersion = await careersPrivacyNoticeVersion();

  return (
    <section className="bg-paper py-16 sm:py-20">
      <div className="container-page max-w-3xl">
        <p className="eyebrow text-ember">Careers</p>
        <h1 className="display-title mt-3 text-4xl text-cocoa sm:text-5xl">
          {CAREERS_PRIVACY_NOTICE.title}
        </h1>
        <p className="mt-5 rounded-2xl border border-sage/30 bg-sage/10 p-4 text-sm leading-6 text-cocoa">
          {CAREERS_PRIVACY_NOTICE.status}
        </p>
        <p className="mt-3 text-xs leading-5 text-muted">
          Notice version: {noticeVersion} · Published for careers applications
        </p>
        <aside className="mt-6 rounded-2xl border border-line bg-cream/60 p-4 text-xs leading-6 text-muted">
          <p className="font-semibold text-cocoa">Updating this notice</p>
          <p className="mt-2">
            <strong>Website wording:</strong> edit {CAREERS_PRIVACY_NOTICE_SOURCE}
          </p>
          <p className="mt-2">
            <strong>Version for applications:</strong> {CAREERS_PRIVACY_NOTICE_VERSION_BOMI}
          </p>
        </aside>
        <div className="mt-10 space-y-8">
          {CAREERS_PRIVACY_NOTICE.sections.map((section) => (
            <article key={section.title}>
              <h2 className="font-display text-2xl tracking-tight text-cocoa">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{section.body}</p>
            </article>
          ))}
        </div>
        <article className="mt-10">
          <h2 className="font-display text-2xl tracking-tight text-cocoa">Assumptions</h2>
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