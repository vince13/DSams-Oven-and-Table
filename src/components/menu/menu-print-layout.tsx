import type { BusinessInfo } from "@/types";
import type { MenuChapter } from "./menu-helpers";

interface MenuPrintLayoutProps {
  chapters: MenuChapter[];
  business: BusinessInfo;
}

export function MenuPrintLayout({ chapters, business }: MenuPrintLayoutProps) {
  return (
    <div
      data-menu-print-root="true"
      aria-hidden="true"
      className="hidden bg-white text-[#1f1b17]"
    >
      <header className="menu-print-masthead border-b-2 border-[#1f1b17] pb-4 text-center">
        <div className="mx-auto flex items-center justify-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/dsams-logo-transparent.png"
            alt="D Sams Oven & Table"
            width={72}
            height={52}
            className="h-12 w-auto object-contain"
          />
          <div className="text-left">
            <p className="text-[7.5pt] font-semibold uppercase tracking-[0.22em] text-[#963c24]">
              {business.tagline}
            </p>
            <h1 className="font-display text-[20pt] font-medium leading-tight tracking-tight text-[#1f1b17]">
              {business.name}
            </h1>
          </div>
        </div>
        <p className="mx-auto mt-2 max-w-[140mm] text-[8.5pt] leading-snug text-[#4d453d]">
          {business.description}
        </p>
        <p className="mt-1.5 text-[7.5pt] font-medium text-[#6f655b]">
          {business.locationDisplay} · {business.phoneDisplay} · {business.emailDisplay}
        </p>
      </header>

      <div className="mt-4 space-y-6">
        {chapters.map((chapter) => (
          <section key={chapter.id} className="menu-print-chapter">
            <div className="menu-print-chapter-header border-b border-[#963c24] pb-1">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-[13pt] font-medium tracking-tight text-[#963c24]">
                  {chapter.title}
                </h2>
                <span className="text-[7.5pt] italic text-[#6f655b]">{chapter.subtitle}</span>
              </div>
            </div>

            <div className="mt-3 space-y-4">
              {chapter.sections.map((section) => (
                <section key={section.category.id}>
                  <h3 className="menu-print-category-heading mb-1.5 flex items-baseline justify-between border-b border-[#e6ddcf] pb-0.5 font-display text-[10.5pt] font-medium text-[#1f1b17]">
                    <span>{section.category.name}</span>
                    {section.category.description && (
                      <span className="font-body text-[7.5pt] font-normal text-[#6f655b]">
                        {section.category.description}
                      </span>
                    )}
                  </h3>

                  <ul className="grid grid-cols-2 gap-x-7 gap-y-2">
                    {section.items.map((entry) => (
                      <li key={entry.product.id} className="menu-print-item pb-1">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display text-[9.5pt] font-medium text-[#1f1b17]">
                            {entry.product.name}
                          </span>
                          <span className="min-w-2 flex-1 border-b border-dotted border-[#c9bba6]" />
                          <span className="shrink-0 text-[9pt] font-bold text-[#1f1b17] tabular-nums">
                            {entry.price.label}
                          </span>
                        </div>

                        {(entry.statusBadge || entry.secondaryStatus || entry.price.qualifier) && (
                          <p className="mt-0.5 text-[7pt] font-semibold uppercase tracking-[0.06em] text-[#963c24]">
                            {[
                              entry.statusBadge?.text,
                              entry.secondaryStatus,
                              entry.price.qualifier,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}

                        {entry.summary && (
                          <p className="mt-0.5 text-[8pt] leading-snug text-[#4d453d]">
                            {entry.summary}
                          </p>
                        )}

                        {(entry.variationSummary || entry.product.servingNote) && (
                          <p className="mt-0.5 text-[7pt] text-[#6f655b]">
                            {[entry.variationSummary, entry.product.servingNote]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="menu-print-colophon mt-6 border-t border-[#e6ddcf] pt-2.5 text-[7.5pt] text-[#6f655b]">
        <div className="flex items-start justify-between gap-4">
          <p>
            Prices are shown in Nigerian Naira (NGN). Ranges reflect verified available option combinations; consultation items show starting estimates subject to bespoke confirmation. {business.hoursNote}
          </p>
          <div className="shrink-0 text-right">
            {business.openingHours.map((slot) => (
              <p key={slot.days}>
                <span className="font-semibold text-[#1f1b17]">{slot.days}:</span> {slot.hours}
              </p>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
