"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Film,
  ImageDown,
  Play,
  RotateCcw,
  Type,
  X,
} from "lucide-react";
import type { BusinessInfo } from "@/types";
import type { TvBoard } from "./menu-helpers";
import {
  clampTvScale,
  isDefaultTvTypography,
  TV_FONT_OPTIONS,
  TV_MAX_CUSTOM_SCALE,
  TV_MIN_CUSTOM_SCALE,
  TV_SIZE_PRESETS,
  type TvTypographyConfig,
} from "./menu-typography";
import {
  checkMp4ExportSupport,
  drawBoardPreview,
  exportBoardAsPng,
  generateTvMp4Video,
  type Mp4CodecSupport,
  type TvExportProgress,
  type TvTransitionStyle,
} from "./menu-tv-canvas";
import { cn } from "@/lib/utils";

interface MenuTvExportModalProps {
  boards: TvBoard[];
  business: BusinessInfo;
  selectedBoardIds: string[];
  durationsByBoardId: Record<string, number>;
  defaultDurationSeconds: number;
  transition: TvTransitionStyle;
  typography: TvTypographyConfig;
  onChangeSelection: (selectedIds: string[]) => void;
  onChangeDuration: (boardId: string, seconds: number) => void;
  onSetAllDurations: (seconds: number) => void;
  onChangeTransition: (transition: TvTransitionStyle) => void;
  onChangeTypography: (typography: TvTypographyConfig) => void;
  onResetTypography: () => void;
  onApplyToLiveTv: () => void;
  onClose: () => void;
}

const DURATION_PRESETS = [5, 8, 10, 15, 20];

export function MenuTvExportModal({
  boards,
  business,
  selectedBoardIds,
  durationsByBoardId,
  defaultDurationSeconds,
  transition,
  typography,
  onChangeSelection,
  onChangeDuration,
  onSetAllDurations,
  onChangeTransition,
  onChangeTypography,
  onResetTypography,
  onApplyToLiveTv,
  onClose,
}: MenuTvExportModalProps) {
  const boardMap = useMemo(() => new Map(boards.map((board) => [board.id, board])), [boards]);
  const selectedBoards = useMemo(
    () =>
      selectedBoardIds
        .map((id) => boardMap.get(id))
        .filter((board): board is TvBoard => Boolean(board)),
    [boardMap, selectedBoardIds],
  );

  const [previewIdx, setPreviewIdx] = useState(0);
  const [codecSupport, setCodecSupport] = useState<Mp4CodecSupport | null>(null);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState<TvExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [generatedMp4Url, setGeneratedMp4Url] = useState<string | null>(null);
  const [generatedMp4Info, setGeneratedMp4Info] = useState<{
    filename: string;
    bytes: number;
    durationSeconds: number;
    codec: string;
  } | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mp4UrlRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    checkMp4ExportSupport().then((result) => {
      if (active) setCodecSupport(result);
    });
    return () => {
      active = false;
      abortRef.current?.abort();
      if (mp4UrlRef.current) {
        URL.revokeObjectURL(mp4UrlRef.current);
      }
    };
  }, []);

  const safePreviewIdx =
    selectedBoards.length > 0 ? Math.min(previewIdx, selectedBoards.length - 1) : 0;
  const previewBoard = selectedBoards[safePreviewIdx] ?? null;

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !previewBoard) return;
    void drawBoardPreview(
      canvas,
      previewBoard,
      business,
      safePreviewIdx,
      selectedBoards.length,
      typography,
    );
  }, [business, previewBoard, safePreviewIdx, selectedBoards.length, typography]);

  const totalDurationSeconds = selectedBoards.reduce(
    (sum, board) => sum + (durationsByBoardId[board.id] ?? defaultDurationSeconds),
    0,
  );

  const toggleBoard = (boardId: string) => {
    if (selectedBoardIds.includes(boardId)) {
      onChangeSelection(selectedBoardIds.filter((id) => id !== boardId));
    } else {
      onChangeSelection([...selectedBoardIds, boardId]);
    }
  };

  const moveBoard = (boardId: string, delta: -1 | 1) => {
    const idx = selectedBoardIds.indexOf(boardId);
    if (idx < 0) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= selectedBoardIds.length) return;
    const copy = [...selectedBoardIds];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onChangeSelection(copy);
    setPreviewIdx(nextIdx);
  };

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const handleGenerateMp4 = async () => {
    if (selectedBoards.length === 0 || exporting) return;
    setExportError(null);
    setExporting(true);
    setProgress({ phase: "preparing", percent: 2, label: "Starting H.264 MP4 export…" });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await generateTvMp4Video({
        slides: selectedBoards.map((board) => ({
          board,
          durationSeconds: durationsByBoardId[board.id] ?? defaultDurationSeconds,
        })),
        business,
        transition,
        typography,
        onProgress: setProgress,
        signal: controller.signal,
      });

      if (mp4UrlRef.current) {
        URL.revokeObjectURL(mp4UrlRef.current);
      }
      const previewUrl = URL.createObjectURL(result.blob);
      mp4UrlRef.current = previewUrl;
      setGeneratedMp4Url(previewUrl);

      const filename = "dsams-tv-menu-1080p.mp4";
      setGeneratedMp4Info({
        filename,
        bytes: result.blob.size,
        durationSeconds: result.durationSeconds,
        codec: result.codec,
      });
      triggerDownload(result.blob, filename);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Could not generate MP4 video.");
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleDownloadPng = async (board: TvBoard, slideIndex: number) => {
    setExportError(null);
    try {
      const blob = await exportBoardAsPng(
        board,
        business,
        slideIndex,
        selectedBoards.length,
        typography,
      );
      triggerDownload(blob, `dsams-tv-screen-${slideIndex + 1}.png`);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Could not export PNG slide.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tv-export-dialog-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-honey/30 bg-ink text-cream shadow-2xl">
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-honey">
              TV Playlist &amp; Offline USB Export
            </p>
            <h2 id="tv-export-dialog-title" className="font-display text-2xl font-medium text-white">
              Download for TV &amp; Sequence Setup
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close TV export dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:border-honey hover:text-honey focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="grid flex-1 gap-6 overflow-y-auto px-5 py-5 lg:grid-cols-[1.08fr_0.92fr] sm:px-7">
          {/* Left Column: Screen Selection, Order & Per-Screen Duration */}
          <div className="min-w-0 space-y-6">
            <section aria-labelledby="tv-screens-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 id="tv-screens-heading" className="font-display text-lg text-white">
                    1. Select &amp; order TV menu screens
                  </h3>
                  <p className="text-xs text-white/65">
                    Used identically by both live TV auto-rotation and the offline MP4 video.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeSelection(boards.map((b) => b.id))}
                    className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:border-honey"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSelection([])}
                    className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/80 hover:border-honey"
                  >
                    Select none
                  </button>
                </div>
              </div>

              {/* All Available Screens Toggle Cards */}
              <ul className="mt-3 space-y-2">
                {boards.map((board, rawIdx) => {
                  const isSelected = selectedBoardIds.includes(board.id);
                  const orderPos = selectedBoardIds.indexOf(board.id);
                  return (
                    <li
                      key={board.id}
                      className={cn(
                        "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 sm:flex-nowrap",
                        isSelected
                          ? "border-honey/55 bg-cocoa"
                          : "border-white/10 bg-cocoa/40 opacity-75",
                      )}
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleBoard(board.id)}
                          aria-label={`Include screen: ${board.title}`}
                          className="mt-1 h-4 w-4 shrink-0 accent-[#d4a34c]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-medium text-white">
                              {board.title}
                            </span>
                            {isSelected && (
                              <span className="shrink-0 rounded-full bg-honey px-2 py-0.5 text-[10px] font-bold text-ink">
                                Slide #{orderPos + 1}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-white/65">
                            Screen {rawIdx + 1} · {board.itemCount} items · {board.subtitle}
                          </p>
                        </div>
                      </label>

                      {isSelected && (
                        <div className="flex shrink-0 items-center gap-2">
                          <label className="flex items-center gap-1 text-xs text-white/80">
                            <span className="sr-only">Seconds for {board.title}</span>
                            <input
                              type="number"
                              min={3}
                              max={60}
                              value={durationsByBoardId[board.id] ?? defaultDurationSeconds}
                              onChange={(event) => {
                                const parsed = Number.parseInt(event.target.value, 10);
                                if (Number.isFinite(parsed)) {
                                  onChangeDuration(board.id, Math.max(3, Math.min(60, parsed)));
                                }
                              }}
                              aria-label={`Display duration in seconds for ${board.title}`}
                              className="w-14 rounded-lg border border-white/20 bg-ink px-2 py-1 text-center text-xs font-semibold text-honey"
                            />
                            <span className="text-[11px] text-white/60">s</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => moveBoard(board.id, -1)}
                            disabled={orderPos === 0}
                            aria-label={`Move ${board.title} up`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-white hover:border-honey disabled:opacity-35"
                          >
                            <ArrowUp aria-hidden className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveBoard(board.id, 1)}
                            disabled={orderPos === selectedBoardIds.length - 1}
                            aria-label={`Move ${board.title} down`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-white hover:border-honey disabled:opacity-35"
                          >
                            <ArrowDown aria-hidden className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadPng(board, orderPos)}
                            title="Download 1920×1080 PNG slide"
                            aria-label={`Download PNG for ${board.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 px-2.5 text-[11px] font-semibold text-white/85 hover:border-honey hover:text-honey"
                          >
                            <ImageDown aria-hidden className="h-3.5 w-3.5" />
                            PNG
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Display & Typography Controls */}
            <section
              aria-labelledby="tv-typography-heading"
              className="rounded-xl border border-white/10 bg-cocoa/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Type aria-hidden className="h-4 w-4 text-honey" />
                  <h3 id="tv-typography-heading" className="font-display text-base text-white">
                    2. Display &amp; Typography
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onResetTypography}
                  disabled={isDefaultTvTypography(typography)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/85 hover:border-honey hover:text-honey disabled:opacity-35"
                >
                  <RotateCcw aria-hidden className="h-3 w-3" />
                  Reset typography
                </button>
              </div>

              <div className="mt-3 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-white/75">Font style</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="TV font style">
                    {TV_FONT_OPTIONS.map((font) => {
                      const active = typography.fontId === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() =>
                            onChangeTypography({
                              ...typography,
                              fontId: font.id,
                            })
                          }
                          className={cn(
                            "rounded-lg border px-3 py-2 text-left transition-colors",
                            active
                              ? "border-honey bg-honey/15 text-white"
                              : "border-white/15 bg-ink/50 text-white/80 hover:border-honey/50",
                          )}
                        >
                          <span className="block text-xs font-semibold text-honey-light">
                            {font.label}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-white/65">
                            {font.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white/75">Text size</p>
                    <span className="text-[11px] font-semibold text-honey">
                      {Math.round(typography.scale * 100)}% scale
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="TV font size preset">
                    {TV_SIZE_PRESETS.map((preset) => {
                      const active = typography.sizePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() =>
                            onChangeTypography({
                              ...typography,
                              sizePreset: preset.id,
                              scale: preset.scale,
                            })
                          }
                          title={preset.hint}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            active
                              ? "bg-honey text-ink"
                              : "border border-white/20 text-white hover:border-honey",
                          )}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <label
                      htmlFor="tv-custom-scale-range"
                      className="shrink-0 text-[11px] font-medium text-white/70"
                    >
                      Custom scale
                    </label>
                    <input
                      id="tv-custom-scale-range"
                      type="range"
                      min={Math.round(TV_MIN_CUSTOM_SCALE * 100)}
                      max={Math.round(TV_MAX_CUSTOM_SCALE * 100)}
                      step={2}
                      value={Math.round(typography.scale * 100)}
                      onChange={(event) => {
                        const pct = Number.parseInt(event.target.value, 10);
                        if (Number.isFinite(pct)) {
                          onChangeTypography({
                            ...typography,
                            sizePreset: "custom",
                            scale: clampTvScale(pct / 100),
                          });
                        }
                      }}
                      className="flex-1 accent-[#d4a34c]"
                    />
                    <span className="w-11 text-right text-xs font-semibold text-white tabular-nums">
                      {Math.round(typography.scale * 100)}%
                    </span>
                  </div>

                  {boards.length > 3 && (
                    <p className="mt-2 text-[11px] leading-snug text-honey-light/90">
                      Larger text distributes the full menu across {boards.length} clean screens so dishes remain legible without clipping.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Timing & Transition Controls */}
            <section aria-labelledby="tv-timing-heading" className="rounded-xl border border-white/10 bg-cocoa/60 p-4">
              <h3 id="tv-timing-heading" className="font-display text-base text-white">
                3. Timing &amp; transition
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-white/75">Apply uniform seconds per screen</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map((seconds) => (
                      <button
                        key={seconds}
                        type="button"
                        onClick={() => onSetAllDurations(seconds)}
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold",
                          selectedBoards.length > 0 &&
                            selectedBoards.every(
                              (b) => (durationsByBoardId[b.id] ?? defaultDurationSeconds) === seconds,
                            )
                            ? "bg-honey text-ink"
                            : "border border-white/20 text-white hover:border-honey",
                        )}
                      >
                        {seconds}s
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-white/75">Transition style</p>
                  <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Transition style">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={transition === "cut"}
                      onClick={() => onChangeTransition("cut")}
                      className={cn(
                        "rounded-full px-3.5 py-1 text-xs font-semibold",
                        transition === "cut"
                          ? "bg-honey text-ink"
                          : "border border-white/20 text-white hover:border-honey",
                      )}
                    >
                      Simple cut (default)
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={transition === "fade"}
                      onClick={() => onChangeTransition("fade")}
                      className={cn(
                        "rounded-full px-3.5 py-1 text-xs font-semibold",
                        transition === "fade"
                          ? "bg-honey text-ink"
                          : "border border-white/20 text-white hover:border-honey",
                      )}
                    >
                      Smooth fade
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Live Export Sequence Preview & Download */}
          <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-white/10 bg-cocoa/70 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg text-white">4. Sequence preview (1920×1080)</h3>
                <span className="text-xs font-semibold text-honey">
                  {selectedBoards.length} {selectedBoards.length === 1 ? "screen" : "screens"} ·{" "}
                  {totalDurationSeconds}s loop
                </span>
              </div>

              {previewBoard ? (
                <div className="mt-3 space-y-2.5">
                  <div className="overflow-hidden rounded-lg border border-honey/30 bg-ink">
                    <canvas
                      ref={previewCanvasRef}
                      aria-label={`Export frame preview for ${previewBoard.title}`}
                      className="block aspect-video w-full"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-white/75">
                    <span>
                      Slide {safePreviewIdx + 1} of {selectedBoards.length}:{" "}
                      <strong className="text-white">{previewBoard.title}</strong> (
                      {durationsByBoardId[previewBoard.id] ?? defaultDurationSeconds}s)
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewIdx(
                            (safePreviewIdx - 1 + selectedBoards.length) % selectedBoards.length,
                          )
                        }
                        disabled={selectedBoards.length <= 1}
                        className="rounded-md border border-white/20 px-2.5 py-1 font-semibold hover:border-honey disabled:opacity-35"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewIdx((safePreviewIdx + 1) % selectedBoards.length)
                        }
                        disabled={selectedBoards.length <= 1}
                        className="rounded-md border border-white/20 px-2.5 py-1 font-semibold hover:border-honey disabled:opacity-35"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex aspect-video items-center justify-center rounded-lg border border-dashed border-white/20 bg-ink/50 p-6 text-center text-xs text-white/70">
                  Select at least one TV menu screen to preview and export.
                </div>
              )}

              {codecSupport && !codecSupport.supported && (
                <p
                  role="status"
                  className="mt-3 rounded-lg border border-ember bg-ember/20 px-3 py-2 text-xs text-honey-light"
                >
                  {codecSupport.reason} Individual 1920×1080 PNG downloads remain available for every screen.
                </p>
              )}

              {progress && exporting && (
                <div className="mt-3 space-y-1.5" role="status" aria-live="polite">
                  <div className="flex justify-between text-xs text-honey-light">
                    <span>{progress.label}</span>
                    <span>{progress.percent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-honey transition-all"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                </div>
              )}

              {exportError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-error bg-error/20 px-3 py-2 text-xs text-white"
                >
                  {exportError}
                </p>
              )}

              {generatedMp4Url && generatedMp4Info && (
                <div className="mt-3 space-y-2 rounded-lg border border-honey/35 bg-ink/80 p-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-honey-light">
                      <Check aria-hidden className="h-4 w-4 text-honey" />
                      {generatedMp4Info.filename} ({(generatedMp4Info.bytes / 1024).toFixed(0)} KB ·{" "}
                      {generatedMp4Info.durationSeconds}s · {generatedMp4Info.codec})
                    </span>
                    <a
                      href={generatedMp4Url}
                      download={generatedMp4Info.filename}
                      className="inline-flex items-center gap-1 font-semibold text-honey underline-offset-4 hover:underline"
                    >
                      <Download aria-hidden className="h-3.5 w-3.5" />
                      Save again
                    </a>
                  </div>
                  <video
                    src={generatedMp4Url}
                    controls
                    playsInline
                    muted
                    className="aspect-video w-full rounded border border-white/15 bg-black"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={handleGenerateMp4}
                disabled={
                  selectedBoards.length === 0 ||
                  exporting ||
                  (codecSupport !== null && !codecSupport.supported)
                }
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-white transition-colors hover:bg-ember-dark disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
              >
                <Film aria-hidden className="h-4 w-4" />
                {exporting
                  ? "Generating 1080p MP4 Video…"
                  : `Download USB MP4 Video (${selectedBoards.length} ${selectedBoards.length === 1 ? "screen" : "screens"} · ${totalDurationSeconds}s)`}
              </button>

              <button
                type="button"
                onClick={() => {
                  onApplyToLiveTv();
                  onClose();
                }}
                disabled={selectedBoards.length === 0}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-honey/45 bg-ink px-4 text-xs font-semibold text-honey-light transition-colors hover:bg-cocoa disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
              >
                <Play aria-hidden className="h-3.5 w-3.5" />
                Play Selected Sequence in Live TV Mode
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
