"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from "lucide-react";
import type { BusinessInfo } from "@/types";
import type { MenuAvailabilityBadge, TvBoard } from "./menu-helpers";
import { cn } from "@/lib/utils";

interface MenuTvLayoutProps {
  boards: TvBoard[];
  business: BusinessInfo;
  onExit: () => void;
}

function tvBadgeClasses(tone: MenuAvailabilityBadge["tone"]): string {
  switch (tone) {
    case "limited":
      return "border border-honey/45 bg-honey/15 text-honey-light";
    case "pre-order":
      return "border border-white/25 bg-white/10 text-cream";
    case "consultation":
      return "border border-ember bg-ember/25 text-honey-light";
    case "sold-out":
      return "border border-white/20 bg-white/5 text-white/60";
  }
}

export function MenuTvLayout({ boards, business, onExit }: MenuTvLayoutProps) {
  const [boardIndex, setBoardIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeIndex = boards.length > 0 ? Math.min(boardIndex, boards.length - 1) : 0;
  const activeBoard = boards[safeIndex];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onExit();
      } else if (event.key === "ArrowRight" && boards.length > 1) {
        event.preventDefault();
        setBoardIndex((prev) => (prev + 1) % boards.length);
      } else if (event.key === "ArrowLeft" && boards.length > 1) {
        event.preventDefault();
        setBoardIndex((prev) => (prev - 1 + boards.length) % boards.length);
      }
    };

    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, [boards.length, onExit]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be declined outside a browser gesture or in kiosk/headless contexts.
    }
  };

  if (!activeBoard) return null;

  return (
    <div
      ref={containerRef}
      data-menu-tv-root="true"
      role="region"
      aria-label="Landscape TV Menu Display"
      className="fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-ink px-6 py-4 text-cream"
    >
      {/* Top Display Header */}
      <header className="flex shrink-0 items-center justify-between gap-6 border-b border-honey/25 pb-3">
        <div className="flex items-center gap-4 min-w-0">
          <div className="shrink-0 rounded-lg border border-honey/30 bg-black px-2.5 py-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dsams-logo-black.jpg"
              alt="D Sams Oven & Table"
              width={96}
              height={69}
              className="h-10 w-auto object-contain xl:h-12"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-honey xl:text-xs">
                {business.name}
              </p>
              <span className="text-white/30" aria-hidden>·</span>
              <p className="truncate text-[11px] font-medium text-white/70 xl:text-xs">
                Board {safeIndex + 1} of {boards.length}
              </p>
            </div>
            <h1 className="truncate font-display text-2xl font-medium tracking-tight text-white xl:text-4xl">
              {activeBoard.title}
            </h1>
          </div>
        </div>

        <div className="hidden shrink-0 text-right md:block">
          <p className="text-xs font-semibold text-honey-light xl:text-sm">{business.tagline}</p>
          <p className="text-[11px] text-white/70 xl:text-xs">
            {business.locationDisplay} · {business.phoneDisplay}
          </p>
        </div>
      </header>

      {/* 3-Column 16:9 Board Content */}
      <div
        className={cn(
          "mt-4 grid flex-1 min-h-0 gap-4 overflow-hidden xl:gap-6",
          activeBoard.columns.length === 1
            ? "grid-cols-1"
            : activeBoard.columns.length === 2
              ? "grid-cols-2"
              : "grid-cols-3",
        )}
      >
        {activeBoard.columns.map((column, colIdx) => (
          <div
            key={`${safeIndex}-col-${colIdx}`}
            className="flex min-h-0 flex-col justify-start gap-4 overflow-hidden rounded-2xl border border-honey/15 bg-cocoa/95 px-4 py-3.5 xl:gap-5 xl:px-6 xl:py-5"
          >
            {column.map((section) => (
              <section key={section.category.id} className="min-w-0">
                <div className="mb-2 flex items-baseline justify-between gap-2 border-b border-ember/80 pb-1">
                  <h2 className="truncate font-display text-[17px] font-medium tracking-tight text-honey-light xl:text-[22px]">
                    {section.category.name}
                  </h2>
                </div>

                <ul className="space-y-2 xl:space-y-3">
                  {section.items.map((entry) => {
                    const isSoldOut = entry.product.availability === "sold-out";
                    return (
                      <li
                        key={entry.product.id}
                        className={cn(
                          "border-b border-white/10 pb-1.5 last:border-b-0 last:pb-0 xl:pb-2",
                          isSoldOut && "opacity-65",
                        )}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="font-display text-[14.5px] font-medium leading-tight text-white xl:text-[18.5px]">
                            {entry.product.name}
                          </span>
                          <span className="shrink-0 text-[14.5px] font-bold text-honey tabular-nums xl:text-[18px]">
                            {entry.price.label}
                          </span>
                        </div>

                        {entry.summary && (
                          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-white/75 xl:text-[13.5px]">
                            {entry.summary}
                          </p>
                        )}

                        {(entry.statusBadge || entry.secondaryStatus || entry.price.qualifier || entry.variationSummary) && (
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            {entry.statusBadge && (
                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide xl:text-[11px]",
                                  tvBadgeClasses(entry.statusBadge.tone),
                                )}
                              >
                                {entry.statusBadge.text}
                              </span>
                            )}
                            {entry.secondaryStatus && (
                              <span className="text-[10px] font-medium text-white/70 xl:text-[11px]">
                                {entry.secondaryStatus}
                              </span>
                            )}
                            {entry.price.qualifier && (
                              <span className="text-[10.5px] font-medium text-honey-light/90 xl:text-[11.5px]">
                                {entry.price.qualifier}
                              </span>
                            )}
                            {!entry.price.qualifier && entry.variationSummary && (
                              <span className="truncate text-[10.5px] text-white/60 xl:text-[11.5px]">
                                {entry.variationSummary}
                              </span>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        ))}
      </div>

      {/* Bottom Manual Controls & Exit */}
      <footer className="mt-3 flex shrink-0 items-center justify-between gap-4 border-t border-white/10 pt-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBoardIndex((prev) => (prev - 1 + boards.length) % boards.length)}
            disabled={boards.length <= 1}
            aria-label="Previous TV board"
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/20 bg-cocoa px-3 text-xs font-semibold text-white transition-colors hover:border-honey disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            <ChevronLeft aria-hidden className="h-4 w-4" />
            Prev
          </button>

          <div className="flex items-center gap-1.5" role="group" aria-label="Select TV menu board">
            {boards.map((board, index) => (
              <button
                key={board.index}
                type="button"
                onClick={() => setBoardIndex(index)}
                aria-pressed={index === safeIndex}
                className={cn(
                  "min-h-9 rounded-full px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey",
                  index === safeIndex
                    ? "bg-honey text-ink"
                    : "border border-white/15 bg-cocoa text-white/85 hover:border-honey/60 hover:text-white",
                )}
              >
                {index + 1} · {board.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setBoardIndex((prev) => (prev + 1) % boards.length)}
            disabled={boards.length <= 1}
            aria-label="Next TV board"
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-white/20 bg-cocoa px-3 text-xs font-semibold text-white transition-colors hover:border-honey disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            Next
            <ChevronRight aria-hidden className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-cocoa px-3.5 text-xs font-semibold text-white transition-colors hover:border-honey focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            {isFullscreen ? (
              <>
                <Minimize2 aria-hidden className="h-3.5 w-3.5" />
                Windowed
              </>
            ) : (
              <>
                <Maximize2 aria-hidden className="h-3.5 w-3.5" />
                Fullscreen
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ember px-4 text-xs font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            <X aria-hidden className="h-4 w-4" />
            Exit TV Mode
          </button>
        </div>
      </footer>
    </div>
  );
}
