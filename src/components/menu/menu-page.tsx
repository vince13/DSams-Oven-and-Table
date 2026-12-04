"use client";

import "./menu.css";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import type { BusinessInfo, Product, ProductCategory } from "@/types";
import { buildMenuData, buildTvBoards, type MenuChapterId } from "./menu-helpers";
import type { TvTransitionStyle } from "./menu-tv-canvas";
import {
  DEFAULT_TV_TYPOGRAPHY,
  type TvTypographyConfig,
} from "./menu-typography";
import { MenuControls } from "./menu-controls";
import { MenuSections } from "./menu-sections";
import { MenuPrintLayout } from "./menu-print-layout";
import { MenuTvLayout } from "./menu-tv-layout";
import { MenuTvExportModal } from "./menu-tv-export-modal";

interface MenuPageProps {
  products: Product[];
  categories: ProductCategory[];
  business: BusinessInfo;
}

const DEFAULT_SLIDE_DURATION_SECONDS = 10;

export function MenuPage({ products, categories, business }: MenuPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tvMode = searchParams.get("mode") === "tv";

  const [activeChapter, setActiveChapter] = useState<MenuChapterId | "all">("all");
  const [typography, setTypography] = useState<TvTypographyConfig>(DEFAULT_TV_TYPOGRAPHY);

  const { sections, chapters, totalItems } = useMemo(
    () => buildMenuData(products, categories),
    [products, categories],
  );

  const tvBoards = useMemo(
    () => buildTvBoards(sections, typography.scale),
    [sections, typography.scale],
  );

  const [customSelectedBoardIds, setCustomSelectedBoardIds] = useState<string[] | null>(null);
  const [durationsByBoardId, setDurationsByBoardId] = useState<Record<string, number>>({});
  const [transition, setTransition] = useState<TvTransitionStyle>("cut");
  const [exportOpen, setExportOpen] = useState(false);

  const selectedBoardIds = useMemo(() => {
    if (customSelectedBoardIds === null) {
      return tvBoards.map((board) => board.id);
    }
    const validIds = new Set(tvBoards.map((board) => board.id));
    return customSelectedBoardIds.filter((id) => validIds.has(id));
  }, [customSelectedBoardIds, tvBoards]);

  const handleChangeTypography = (next: TvTypographyConfig) => {
    if (next.scale !== typography.scale) {
      // Scale changes redistribute items across boards; keep all newly packed boards selected cleanly.
      setCustomSelectedBoardIds(null);
    }
    setTypography(next);
  };

  const handleResetTypography = () => {
    setCustomSelectedBoardIds(null);
    setTypography(DEFAULT_TV_TYPOGRAPHY);
  };

  const handleChangeDuration = (boardId: string, seconds: number) => {
    setDurationsByBoardId((prev) => ({ ...prev, [boardId]: seconds }));
  };

  const handleSetAllDurations = (seconds: number) => {
    const next: Record<string, number> = {};
    for (const board of tvBoards) {
      next[board.id] = seconds;
    }
    setDurationsByBoardId(next);
  };

  const enterTvMode = () => {
    router.replace("/menu?mode=tv", { scroll: false });
  };

  const exitTvMode = () => {
    setExportOpen(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    router.replace("/menu", { scroll: false });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div data-menu-root="true" data-menu-mode={tvMode ? "tv" : "online"}>
      {/* Online Editorial Masthead & Controls (hidden during Print & TV mode) */}
      <article
        className={tvMode ? "hidden" : "container-page pb-20 pt-8 sm:pt-12"}
        data-menu-screen-only="true"
      >
        <header className="rounded-3xl border border-line bg-paper px-6 py-8 shadow-soft sm:px-10 sm:py-12">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-line pb-8 md:flex-row md:items-center">
            <div className="flex items-center gap-5">
              <Logo variant="transparent" className="[&_img]:h-16 sm:[&_img]:h-20" />
              <div>
                <p className="eyebrow text-ember">{business.tagline}</p>
                <h1 className="display-title mt-1.5 text-[clamp(2.1rem,4vw,3.4rem)] text-cocoa">
                  Full Kitchen &amp; Bakery Menu
                </h1>
              </div>
            </div>
            <div className="text-xs leading-6 text-muted md:text-right">
              <p className="font-semibold text-cocoa">{business.locationDisplay}</p>
              <p>
                {business.phoneDisplay} · {totalItems} menu selections
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-3xl text-sm leading-7 text-muted sm:text-base">
            {business.description} Browse online at your own pace, print an A4 copy for the table, open Live TV Display, or download a USB-ready MP4 video for counter screens.
          </p>

          <div className="mt-7">
            <MenuControls
              chapters={chapters}
              activeChapter={activeChapter}
              onSelectChapter={setActiveChapter}
              onPrint={handlePrint}
              onEnterTvMode={enterTvMode}
              onOpenTvExport={() => setExportOpen(true)}
            />
          </div>
        </header>

        <MenuSections chapters={chapters} activeChapter={activeChapter} business={business} />
      </article>

      {/* Dedicated A4 Portrait Print Document (active inside @media print) */}
      <MenuPrintLayout chapters={chapters} business={business} />

      {/* Dedicated 16:9 Landscape Digital Menu Board */}
      {tvMode && (
        <MenuTvLayout
          boards={tvBoards}
          business={business}
          selectedBoardIds={selectedBoardIds}
          durationsByBoardId={durationsByBoardId}
          defaultDurationSeconds={DEFAULT_SLIDE_DURATION_SECONDS}
          transition={transition}
          typography={typography}
          exportOpen={exportOpen}
          onOpenExport={() => setExportOpen(true)}
          onCloseExport={() => setExportOpen(false)}
          onChangeSelection={setCustomSelectedBoardIds}
          onChangeDuration={handleChangeDuration}
          onSetAllDurations={handleSetAllDurations}
          onChangeTransition={setTransition}
          onChangeTypography={handleChangeTypography}
          onResetTypography={handleResetTypography}
          onExit={exitTvMode}
        />
      )}

      {/* Allow opening "Download for TV" directly from /menu as well as inside Live TV mode */}
      {!tvMode && exportOpen && (
        <MenuTvExportModal
          boards={tvBoards}
          business={business}
          selectedBoardIds={selectedBoardIds}
          durationsByBoardId={durationsByBoardId}
          defaultDurationSeconds={DEFAULT_SLIDE_DURATION_SECONDS}
          transition={transition}
          typography={typography}
          onChangeSelection={setCustomSelectedBoardIds}
          onChangeDuration={handleChangeDuration}
          onSetAllDurations={handleSetAllDurations}
          onChangeTransition={setTransition}
          onChangeTypography={handleChangeTypography}
          onResetTypography={handleResetTypography}
          onApplyToLiveTv={() => {
            setExportOpen(false);
            enterTvMode();
          }}
          onClose={() => setExportOpen(false)}
        />
      )}
    </div>
  );
}
