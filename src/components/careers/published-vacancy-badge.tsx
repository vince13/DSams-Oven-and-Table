import { CheckCircle2, FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export function PublishedVacancyBadge({
  applicationsOpen = false,
  testMode = false,
  className,
}: {
  applicationsOpen?: boolean;
  testMode?: boolean;
  className?: string;
}) {
  if (testMode) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-honey/50 bg-honey-light/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-cocoa",
          className,
        )}
      >
        <FlaskConical aria-hidden className="h-3.5 w-3.5 text-ember" />
        Published · owner test only
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em]",
        applicationsOpen
          ? "border-sage/40 bg-sage/15 text-sage"
          : "border-cocoa/15 bg-paper text-cocoa",
        className,
      )}
    >
      <CheckCircle2 aria-hidden className={cn("h-3.5 w-3.5", applicationsOpen ? "text-sage" : "text-ember")} />
      Published vacancy
      {!applicationsOpen ? <span className="font-medium normal-case tracking-normal text-muted">· applications closed</span> : null}
    </span>
  );
}