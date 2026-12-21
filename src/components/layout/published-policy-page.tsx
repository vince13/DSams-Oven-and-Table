import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { PublishedWebsitePolicy } from "@/services/bomi/site-content";

export function PublishedPolicyPage({
  policy,
  pathLabel,
}: {
  policy: PublishedWebsitePolicy;
  pathLabel: string;
}) {
  const paragraphs = policy.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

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
            Version {policy.version}
            {policy.publishedAt ? ` · Published ${policy.publishedAt.slice(0, 10)}` : ""}
          </p>
        </div>
      </header>
      <article className="container-page grid max-w-3xl gap-5 py-12 sm:py-16">
        {paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 48)} className="whitespace-pre-wrap text-base leading-8 text-cocoa">
            {paragraph}
          </p>
        ))}
      </article>
    </>
  );
}
