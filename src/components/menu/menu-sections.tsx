import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BusinessInfo } from "@/types";
import type { MenuAvailabilityBadge, MenuCategorySection, MenuChapter, MenuChapterId } from "./menu-helpers";
import { cn } from "@/lib/utils";

function badgeClassName(tone: MenuAvailabilityBadge["tone"]): string {
  switch (tone) {
    case "limited":
      return "border border-honey/45 bg-honey-light/45 text-cocoa";
    case "pre-order":
      return "border border-sage/35 bg-sage/10 text-cocoa";
    case "consultation":
      return "border border-ember/30 bg-ember/10 text-ember-dark";
    case "sold-out":
      return "border border-line bg-shell text-muted";
  }
}

interface MenuSectionsProps {
  chapters: MenuChapter[];
  activeChapter: MenuChapterId | "all";
  business: BusinessInfo;
}

export function MenuSections({ chapters, activeChapter, business }: MenuSectionsProps) {
  const visibleChapters =
    activeChapter === "all"
      ? chapters
      : chapters.filter((chapter) => chapter.id === activeChapter);

  const visibleSections: MenuCategorySection[] = visibleChapters.flatMap((chapter) => chapter.sections);

  return (
    <div data-menu-screen-only="true" className="mt-6">
      {visibleSections.length > 1 && (
        <nav aria-label="Menu category shortcuts" className="mb-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line/70 pb-4">
          <span className="eyebrow text-[10px] text-muted">Jump to section</span>
          {visibleSections.map((section) => (
            <a
              key={section.category.id}
              href={`#menu-section-${section.category.id}`}
              className="text-xs font-medium text-cocoa underline-offset-4 transition-colors hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              {section.category.name}
            </a>
          ))}
        </nav>
      )}

      <div className="space-y-16 sm:space-y-20">
        {visibleChapters.map((chapter) => (
          <section key={chapter.id} aria-labelledby={`menu-chapter-${chapter.id}`}>
            <div className="mb-8 flex flex-col gap-2 border-b-2 border-cocoa/15 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-ember">Chapter</p>
                <h2
                  id={`menu-chapter-${chapter.id}`}
                  className="display-title mt-1.5 text-3xl text-cocoa sm:text-4xl"
                >
                  {chapter.title}
                </h2>
              </div>
              <p className="max-w-md text-xs leading-6 text-muted sm:text-right sm:text-sm">
                {chapter.subtitle}
              </p>
            </div>

            <div className="space-y-12">
              {chapter.sections.map((section, sectionIndex) => (
                <section
                  key={section.category.id}
                  id={`menu-section-${section.category.id}`}
                  aria-labelledby={`menu-cat-${section.category.id}`}
                >
                  <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-2.5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-sm font-medium text-ember tabular-nums">
                        {String(sectionIndex + 1).padStart(2, "0")}
                      </span>
                      <h3
                        id={`menu-cat-${section.category.id}`}
                        className="font-display text-2xl font-medium tracking-tight text-cocoa"
                      >
                        {section.category.name}
                      </h3>
                    </div>
                    {section.category.description && (
                      <p className="text-xs text-muted sm:text-sm">{section.category.description}</p>
                    )}
                  </div>

                  <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2">
                    {section.items.map((entry) => {
                      const isSoldOut = entry.product.availability === "sold-out";
                      return (
                        <li
                          key={entry.product.id}
                          className={cn(
                            "border-b border-line/65 pb-5",
                            isSoldOut && "opacity-75",
                          )}
                        >
                          <div className="flex items-baseline gap-2.5">
                            <Link
                              href={`/products/${entry.product.slug}`}
                              className="group inline-flex items-baseline gap-1 font-display text-lg font-medium leading-snug text-cocoa transition-colors hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                            >
                              <span>{entry.product.name}</span>
                              <ArrowUpRight
                                aria-hidden
                                className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-muted opacity-60 transition-opacity group-hover:text-ember group-hover:opacity-100"
                              />
                            </Link>
                            <span aria-hidden className="hidden min-w-4 flex-1 border-b border-dotted border-line sm:block" />
                            <span className="ml-auto shrink-0 text-right text-sm font-bold text-cocoa tabular-nums sm:text-base">
                              {entry.price.label}
                            </span>
                          </div>

                          {(entry.statusBadge || entry.secondaryStatus || entry.price.qualifier) && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              {entry.statusBadge && (
                                <span className={cn("menu-status-badge", badgeClassName(entry.statusBadge.tone))}>
                                  {entry.statusBadge.text}
                                </span>
                              )}
                              {entry.secondaryStatus && (
                                <span className="menu-status-badge border border-line bg-paper text-muted">
                                  {entry.secondaryStatus}
                                </span>
                              )}
                              {entry.price.qualifier && (
                                <span className="text-[11px] font-medium text-ember-dark">
                                  {entry.price.qualifier}
                                </span>
                              )}
                            </div>
                          )}

                          {entry.summary && (
                            <p className="mt-2 text-sm leading-6 text-muted">
                              {entry.summary}
                            </p>
                          )}

                          {(entry.variationSummary || entry.product.servingNote) && (
                            <p className="mt-1.5 text-xs leading-5 text-cocoa/70">
                              {[entry.variationSummary, entry.product.servingNote]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="mt-16 rounded-2xl border border-line bg-paper px-6 py-8 sm:px-9">
        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow text-ember">Notes from the kitchen &amp; bakery</p>
            <p className="mt-3 text-sm leading-7 text-muted">
              {business.hoursNote} For celebration cakes, consultation enquiries, or bulk bread requests, our team welcomes enquiries in advance.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold">
              <Link
                href="/enquiries"
                className="inline-flex items-center gap-1 text-ember underline-offset-4 hover:underline"
              >
                Start a custom enquiry <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/allergens"
                className="inline-flex items-center gap-1 text-cocoa underline-offset-4 hover:underline"
              >
                Allergen guide (draft) <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          <div className="border-t border-line pt-6 text-xs leading-6 text-muted md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <p className="font-semibold text-cocoa">{business.name}</p>
            <p className="mt-1">{business.locationDisplay}</p>
            <p>{business.phoneDisplay} · {business.emailDisplay}</p>
            <ul className="mt-2 space-y-0.5">
              {business.openingHours.map((slot) => (
                <li key={slot.days}>
                  <span className="font-medium text-cocoa">{slot.days}:</span> {slot.hours}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
