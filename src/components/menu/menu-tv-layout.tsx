"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import type { BusinessInfo } from "@/types";
import type { MenuAvailabilityBadge, TvBoard } from "./menu-helpers";
import type { TvTransitionStyle } from "./menu-tv-canvas";
import { getTvFontOption, type TvTypographyConfig } from "./menu-typography";
import { MenuTvExportModal } from "./menu-tv-export-modal";
import { cn } from "@/lib/utils";

interface MenuTvLayoutProps {
  boards: TvBoard[];
  business: BusinessInfo;
  selectedBoardIds: string[];
  durationsByBoardId: Record<string, number>;
  defaultDurationSeconds: number;
  transition: TvTransitionStyle;
  typography: TvTypographyConfig;
  exportOpen: boolean;
  onOpenExport: () => void;
  onCloseExport: () => void;
  onChangeSelection: (selectedIds: string[]) => void;
  onChangeDuration: (boardId: string, seconds: number) => void;
  onSetAllDurations: (seconds: number) => void;
  onChangeTransition: (transition: TvTransitionStyle) => void;
  onChangeTypography: (typography: TvTypographyConfig) => void;
  onResetTypography: () => void;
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

export function MenuTvLayout({
  boards,
  business,
  selectedBoardIds,
  durationsByBoardId,
  defaultDurationSeconds,
  transition,
  typography,
  exportOpen,
  onOpenExport,
  onCloseExport,
  onChangeSelection,
  onChangeDuration,
  onSetAllDurations,
  onChangeTransition,
  onChangeTypography,
  onResetTypography,
  onExit,
}: MenuTvLayoutProps) {
  const fontOption = getTvFontOption(typography.fontId);
  const boardMap = useMemo(() => new Map(boards.map((board) => [board.id, board])), [boards]);
  const orderedBoards = useMemo(() => {
    const selected = selectedBoardIds
      .map((id) => boardMap.get(id))
      .filter((board): board is TvBoard => Boolean(board));
    return selected.length > 0 ? selected : boards;
  }, [boardMap, boards, selectedBoardIds]);

  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeIndex = orderedBoards.length > 0 ? slideIndex % orderedBoards.length : 0;
  const activeBoard = orderedBoards[safeIndex];
  const activeDurationSeconds = activeBoard
    ? durationsByBoardId[activeBoard.id] ?? defaultDurationSeconds
    : defaultDurationSeconds;

  const stepNext = useCallback(() => {
    if (orderedBoards.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % orderedBoards.length);
  }, [orderedBoards.length]);

  const stepPrev = useCallback(() => {
    if (orderedBoards.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + orderedBoards.length) % orderedBoards.length);
  }, [orderedBoards.length]);

  // Single strictly-cleaned timer guarantees zero overlapping transitions or multi-jumps.
  useEffect(() => {
    if (!isPlaying || exportOpen || orderedBoards.length <= 1 || !activeBoard) {
      return;
    }
    const timeoutMs = Math.max(1000, activeDurationSeconds * 1000);
    const timer = window.setTimeout(() => {
      setSlideIndex((prev) => (prev + 1) % orderedBoards.length);
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, exportOpen, orderedBoards.length, safeIndex, activeBoard, activeDurationSeconds]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (exportOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          onCloseExport();
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        onExit();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPrev();
      } else if (event.key === " ") {
        const tag = (event.target as HTMLElement | null)?.tagName;
        if (tag !== "BUTTON" && tag !== "INPUT" && orderedBoards.length > 1) {
          event.preventDefault();
          setIsPlaying((prev) => !prev);
        }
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
  }, [exportOpen, onCloseExport, onExit, orderedBoards.length, stepNext, stepPrev]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen may be declined outside a user gesture or in kiosk/headless contexts.
    }
  };

  if (!activeBoard) return null;

  return (
    <div
      ref={containerRef}
      data-menu-tv-root="true"
      data-tv-board-id={activeBoard.id}
      data-tv-playing={isPlaying && orderedBoards.length > 1 ? "true" : "false"}
      data-tv-font={typography.fontId}
      data-tv-size={typography.sizePreset}
      data-tv-dense={typography.scale >= 1.18 ? "true" : "false"}
      style={
        {
          "--tv-scale": String(typography.scale),
          "--tv-display-font": fontOption.displayFontCss,
          "--tv-body-font": fontOption.bodyFontCss,
          "--tv-display-weight": String(fontOption.displayWeight),
          "--tv-price-weight": String(fontOption.priceWeight),
        } as React.CSSProperties
      }
      role="region"
      aria-label="Landscape TV Menu Display"
      className="tv-shell fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-ink text-cream"
    >
      {/* Top Display Header */}
      <header className="tv-header flex shrink-0 items-center justify-between gap-6 border-b border-honey/25">
        <div className="flex min-w-0 items-center gap-4">
          <div className="shrink-0 rounded-lg border border-honey/30 bg-black px-2 py-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dsams-logo-black.jpg"
              alt="D Sams Oven & Table"
              width={96}
              height={69}
              className="tv-logo-img w-auto object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-honey">
                {business.name}
              </p>
              <span className="text-white/30" aria-hidden>
                ·
              </span>
              <p className="truncate text-[11px] font-medium text-white/75">
                Board {safeIndex + 1} of {orderedBoards.length}
                {orderedBoards.length > 1 && (
                  <span className="ml-2 text-honey-light/90">
                    ({isPlaying ? `Auto · ${activeDurationSeconds}s` : "Paused"})
                  </span>
                )}
              </p>
            </div>
            <h1 className="tv-title truncate font-display font-medium tracking-tight text-white">
              {activeBoard.title}
            </h1>
          </div>
        </div>

        <div className="hidden shrink-0 text-right md:block">
          <p className="text-xs font-semibold text-honey-light">{business.tagline}</p>
          <p className="text-[11px] text-white/70">
            {business.locationDisplay} · {business.phoneDisplay}
          </p>
        </div>
      </header>

      {/* 3-Column 16:9 Board Content */}
      <div
        key={transition === "fade" ? `${activeBoard.id}-${safeIndex}` : "tv-static-grid"}
        className={cn(
          "tv-grid grid flex-1 min-h-0 overflow-hidden",
          transition === "fade" && "tv-board-fade",
          activeBoard.columns.length === 1
            ? "grid-cols-1"
            : activeBoard.columns.length === 2
              ? "grid-cols-2"
              : "grid-cols-3",
        )}
      >
        {activeBoard.columns.map((column, colIdx) => (
          <div
            key={`${activeBoard.id}-col-${colIdx}`}
            data-tv-column="true"
            className="tv-col-panel flex min-h-0 flex-col justify-start overflow-hidden rounded-2xl border border-honey/15 bg-cocoa/95"
          >
            {column.map((section) => (
              <section key={section.category.id} className="min-w-0">
                <div className="mb-1.5 flex items-baseline justify-between gap-2 border-b border-ember/80 pb-1">
                  <h2 className="tv-cat-heading truncate font-display font-medium tracking-tight text-honey-light">
                    {section.category.name}
                  </h2>
                </div>

                <ul className="tv-item-list">
                  {section.items.map((entry) => {
                    const isSoldOut = entry.product.availability === "sold-out";
                    return (
                      <li
                        key={entry.product.id}
                        className={cn(
                          "tv-item-row border-b border-white/10 last:border-b-0 last:pb-0",
                          isSoldOut && "opacity-65",
                        )}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="tv-item-name font-display font-medium text-white">
                            {entry.product.name}
                          </span>
                          <span className="tv-item-price shrink-0 font-bold text-honey tabular-nums">
                            {entry.price.label}
                          </span>
                        </div>

                        {entry.summary && (
                          <p className="tv-item-summary mt-0.5 text-white/75">
                            {entry.summary}
                          </p>
                        )}

                        {(entry.statusBadge ||
                          entry.secondaryStatus ||
                          entry.price.qualifier ||
                          entry.variationSummary) && (
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            {entry.statusBadge && (
                              <span
                                className={cn(
                                  "tv-item-meta rounded-full px-2 py-0.5 font-semibold uppercase tracking-wide",
                                  tvBadgeClasses(entry.statusBadge.tone),
                                )}
                              >
                                {entry.statusBadge.text}
                              </span>
                            )}
                            {entry.secondaryStatus && (
                              <span className="tv-item-meta font-medium text-white/70">
                                {entry.secondaryStatus}
                              </span>
                            )}
                            {entry.price.qualifier && (
                              <span className="tv-item-meta font-medium text-honey-light/90">
                                {entry.price.qualifier}
                              </span>
                            )}
                            {!entry.price.qualifier && entry.variationSummary && (
                              <span className="tv-item-meta truncate text-white/60">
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

      {/* Bottom Playback, Sequence, USB Download & Exit Controls */}
      <footer className="tv-footer flex shrink-0 items-center justify-between gap-3 border-t border-white/10">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {orderedBoards.length > 1 && (
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? "Pause automatic rotation" : "Resume automatic rotation"}
              className="inline-flex min-h-8 items-center gap-1 rounded-full border border-honey/45 bg-cocoa px-3 text-xs font-semibold text-honey-light hover:border-honey focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
            >
              {isPlaying ? (
                <>
                  <Pause aria-hidden className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play aria-hidden className="h-3.5 w-3.5" />
                  Resume
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={stepPrev}
            disabled={orderedBoards.length <= 1}
            aria-label="Previous TV board"
            className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/20 bg-cocoa px-2.5 text-xs font-semibold text-white hover:border-honey disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            <ChevronLeft aria-hidden className="h-3.5 w-3.5" />
            Prev
          </button>

          <div className="flex flex-nowrap items-center gap-1 overflow-x-auto" role="group" aria-label="Select TV menu board">
            {orderedBoards.map((board, index) => (
              <button
                key={board.id}
                type="button"
                onClick={() => setSlideIndex(index)}
                aria-pressed={index === safeIndex}
                title={`${index + 1} · ${board.title}`}
                className={cn(
                  "min-h-8 shrink-0 truncate rounded-full px-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey",
                  orderedBoards.length > 4 ? "max-w-[110px]" : "max-w-[200px]",
                  index === safeIndex
                    ? "bg-honey text-ink"
                    : "border border-white/15 bg-cocoa text-white/85 hover:border-honey/60 hover:text-white",
                )}
              >
                {orderedBoards.length > 4 ? `Screen ${index + 1}` : `${index + 1} · ${board.title}`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={stepNext}
            disabled={orderedBoards.length <= 1}
            aria-label="Next TV board"
            className="inline-flex min-h-8 items-center gap-1 rounded-full border border-white/20 bg-cocoa px-2.5 text-xs font-semibold text-white hover:border-honey disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            Next
            <ChevronRight aria-hidden className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-honey/55 bg-cocoa px-3.5 text-xs font-semibold text-honey-light hover:border-honey hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            <Download aria-hidden className="h-3.5 w-3.5" />
            Download for TV
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/20 bg-cocoa px-3 text-xs font-semibold text-white hover:border-honey focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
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
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-ember px-3.5 text-xs font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            <X aria-hidden className="h-3.5 w-3.5" />
            Exit TV Mode
          </button>
        </div>
      </footer>

      {exportOpen && (
        <MenuTvExportModal
          boards={boards}
          business={business}
          selectedBoardIds={selectedBoardIds}
          durationsByBoardId={durationsByBoardId}
          defaultDurationSeconds={defaultDurationSeconds}
          transition={transition}
          typography={typography}
          onChangeSelection={(ids) => {
            onChangeSelection(ids);
            setSlideIndex(0);
          }}
          onChangeDuration={onChangeDuration}
          onSetAllDurations={onSetAllDurations}
          onChangeTransition={onChangeTransition}
          onChangeTypography={(next) => {
            onChangeTypography(next);
            setSlideIndex(0);
          }}
          onResetTypography={() => {
            onResetTypography();
            setSlideIndex(0);
          }}
          onApplyToLiveTv={() => setSlideIndex(0)}
          onClose={onCloseExport}
        />
      )}
    </div>
  );
}
