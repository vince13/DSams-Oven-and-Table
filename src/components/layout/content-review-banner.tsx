import { FileText } from "lucide-react";

/** Shown only on pre-approved editorial pages (not legal policies). */
export function ContentReviewBanner({
  label = "Story copy in review",
  detail = "This page may change after review with the business. It is not a legal policy document.",
}: {
  label?: string;
  detail?: string;
}) {
  return (
    <aside
      aria-label="Content review notice"
      className="container-page pt-6"
      data-testid="content-review-banner"
    >
      <div className="flex gap-3 rounded-2xl border border-line bg-shell/80 px-4 py-3.5 text-sm leading-6 text-cocoa">
        <FileText aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-muted" />
        <div>
          <p className="font-semibold">{label}</p>
          <p className="mt-0.5 text-muted">{detail}</p>
        </div>
      </div>
    </aside>
  );
}