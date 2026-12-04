"use client";

import { Download, Monitor, Printer } from "lucide-react";
import type { MenuChapter, MenuChapterId } from "./menu-helpers";
import { cn } from "@/lib/utils";

interface MenuControlsProps {
  chapters: MenuChapter[];
  activeChapter: MenuChapterId | "all";
  onSelectChapter: (chapter: MenuChapterId | "all") => void;
  onPrint: () => void;
  onEnterTvMode: () => void;
  onOpenTvExport: () => void;
}

export function MenuControls({
  chapters,
  activeChapter,
  onSelectChapter,
  onPrint,
  onEnterTvMode,
  onOpenTvExport,
}: MenuControlsProps) {
  return (
    <div
      data-menu-screen-only="true"
      className="flex flex-col gap-4 border-y border-line/90 py-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter menu sections">
        <button
          type="button"
          onClick={() => onSelectChapter("all")}
          aria-pressed={activeChapter === "all"}
          className={cn(
            "min-h-10 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
            activeChapter === "all"
              ? "bg-cocoa text-white"
              : "border border-line bg-paper text-cocoa hover:border-cocoa/35 hover:bg-shell",
          )}
        >
          Complete menu
        </button>
        {chapters.map((chapter) => {
          const active = activeChapter === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onSelectChapter(chapter.id)}
              aria-pressed={active}
              className={cn(
                "min-h-10 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
                active
                  ? "bg-cocoa text-white"
                  : "border border-line bg-paper text-cocoa hover:border-cocoa/35 hover:bg-shell",
              )}
            >
              {chapter.title}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-cocoa/25 bg-paper px-4 py-2 text-xs font-semibold text-cocoa transition-colors hover:border-cocoa hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <Printer aria-hidden className="h-4 w-4 text-ember" />
          Print Menu
        </button>
        <button
          type="button"
          onClick={onOpenTvExport}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-cocoa/25 bg-paper px-4 py-2 text-xs font-semibold text-cocoa transition-colors hover:border-cocoa hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <Download aria-hidden className="h-4 w-4 text-ember" />
          Download for TV
        </button>
        <button
          type="button"
          onClick={onEnterTvMode}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-ember px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <Monitor aria-hidden className="h-4 w-4" />
          TV Display
        </button>
      </div>
    </div>
  );
}
