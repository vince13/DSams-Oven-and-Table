import type { BusinessInfo } from "@/types";
import type { MenuAvailabilityBadge, TvBoard } from "./menu-helpers";
import { muxH264ToMp4, type EncodedVideoSample } from "./menu-mp4-muxer";
import {
  DEFAULT_TV_TYPOGRAPHY,
  getTvFontOption,
  type TvTypographyConfig,
} from "./menu-typography";

export type TvTransitionStyle = "cut" | "fade";

export interface TvExportSlide {
  board: TvBoard;
  durationSeconds: number;
}

export interface TvExportProgress {
  phase: "preparing" | "encoding" | "muxing";
  percent: number;
  label: string;
}

export interface Mp4CodecSupport {
  supported: boolean;
  codec: string | null;
  reason: string | null;
}

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;
const EXPORT_FPS = 25;
const VIDEO_BITRATE = 4_500_000;
const FADE_DURATION_SECONDS = 0.4;

const H264_CANDIDATES = [
  "avc1.420028", // Constrained Baseline L4.0 (broadest smart-TV USB compatibility)
  "avc1.4D4028", // Main Profile L4.0
  "avc1.640028", // High Profile L4.0
];

export async function checkMp4ExportSupport(): Promise<Mp4CodecSupport> {
  if (typeof window === "undefined") {
    return { supported: false, codec: null, reason: "Browser environment required." };
  }
  if (!window.isSecureContext) {
    return {
      supported: false,
      codec: null,
      reason: "MP4 encoding requires HTTPS or localhost.",
    };
  }
  if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") {
    return {
      supported: false,
      codec: null,
      reason: "This browser does not support WebCodecs H.264 video encoding.",
    };
  }

  for (const codec of H264_CANDIDATES) {
    try {
      const check = await VideoEncoder.isConfigSupported({
        codec,
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        bitrate: VIDEO_BITRATE,
        framerate: EXPORT_FPS,
        avc: { format: "avc" },
      });
      if (check.supported) {
        return { supported: true, codec, reason: null };
      }
    } catch {
      // Try next H.264 profile candidate
    }
  }

  return {
    supported: false,
    codec: null,
    reason: "Hardware or software H.264 WebCodecs encoding is unavailable in this browser.",
  };
}

interface ResolvedCanvasTypography {
  display: string;
  body: string;
  displayWeight: number;
  priceWeight: number;
  scale: number;
}

function resolveCanvasTypography(config: TvTypographyConfig): ResolvedCanvasTypography {
  const fontOption = getTvFontOption(config.fontId);
  const scale = Number.isFinite(config.scale) ? Math.max(0.95, Math.min(1.4, config.scale)) : 1;

  if (typeof document === "undefined") {
    return {
      display: "Georgia, serif",
      body: "Arial, sans-serif",
      displayWeight: fontOption.displayWeight,
      priceWeight: fontOption.priceWeight,
      scale,
    };
  }

  const rootStyles = getComputedStyle(document.documentElement);
  const frauncesFamily = rootStyles.getPropertyValue("--font-fraunces").trim();
  const manropeFamily = rootStyles.getPropertyValue("--font-manrope").trim();
  const bodyDefault = getComputedStyle(document.body).fontFamily || "Arial, sans-serif";

  const frauncesStack = frauncesFamily ? `${frauncesFamily}, Georgia, serif` : "Georgia, serif";
  const manropeStack = manropeFamily ? `${manropeFamily}, ${bodyDefault}` : bodyDefault;

  const display = fontOption.displayFontCss.includes("--font-manrope") ? manropeStack : frauncesStack;
  const body = fontOption.bodyFontCss.includes("--font-fraunces") ? frauncesStack : manropeStack;

  return {
    display,
    body,
    displayWeight: fontOption.displayWeight,
    priceWeight: fontOption.priceWeight,
    scale,
  };
}

async function ensureCanvasFontsLoaded(fonts: ResolvedCanvasTypography): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  await document.fonts.ready;

  const families = Array.from(new Set([fonts.display, fonts.body]));
  const loads: Promise<unknown>[] = [];
  for (const family of families) {
    for (const weight of [400, 500, 600, 700, 800]) {
      loads.push(document.fonts.load(`${weight} 28px ${family}`).catch(() => []));
    }
  }
  await Promise.all(loads);
}

async function loadLogoImage(): Promise<HTMLImageElement | null> {
  try {
    const img = new window.Image();
    img.src = "/images/dsams-logo-black.jpg";
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      if (lines.length >= maxLines) {
        const tail = `${lines[maxLines - 1]}…`;
        lines[maxLines - 1] =
          ctx.measureText(tail).width <= maxWidth
            ? tail
            : `${lines[maxLines - 1].slice(0, Math.max(0, lines[maxLines - 1].length - 2))}…`;
        return lines;
      }
      current = words[i];
    } else {
      lines.push(words[i]);
      current = "";
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function badgePalette(tone: MenuAvailabilityBadge["tone"]): {
  bg: string;
  border: string;
  text: string;
} {
  switch (tone) {
    case "limited":
      return {
        bg: "rgba(212, 163, 76, 0.16)",
        border: "rgba(212, 163, 76, 0.50)",
        text: "#f0d6a1",
      };
    case "pre-order":
      return {
        bg: "rgba(255, 255, 255, 0.10)",
        border: "rgba(255, 255, 255, 0.28)",
        text: "#fbf7ef",
      };
    case "consultation":
      return {
        bg: "rgba(150, 60, 36, 0.30)",
        border: "#963c24",
        text: "#f0d6a1",
      };
    case "sold-out":
      return {
        bg: "rgba(255, 255, 255, 0.06)",
        border: "rgba(255, 255, 255, 0.22)",
        text: "rgba(251, 247, 239, 0.65)",
      };
  }
}

export function renderBoardToCanvas(
  ctx: CanvasRenderingContext2D,
  board: TvBoard,
  business: BusinessInfo,
  logo: HTMLImageElement | null,
  fonts: ResolvedCanvasTypography,
  slideIndex: number,
  totalSlides: number,
): void {
  const s = fonts.scale;
  const isDense = s >= 1.18;
  const catPx = Math.round(25 * s);
  const namePx = Math.round(22 * s);
  const pricePx = Math.round(21 * s);
  const summaryPx = Math.round(15.5 * s);
  const metaPx = Math.round(13 * Math.min(s, 1.24));
  const pillPx = Math.round(11.5 * Math.min(s, 1.22));
  const nameLineH = Math.round(namePx * 1.18);
  const summaryLineH = Math.round(summaryPx * 1.28);

  // Base backdrop (#1f1b17 brand ink)
  ctx.fillStyle = "#1f1b17";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const marginX = 56;
  const headerTop = 30;
  const headerBottom = 148;

  // Header Logo Badge
  const logoBoxX = marginX;
  const logoBoxY = headerTop;
  const logoBoxW = 128;
  const logoBoxH = 92;
  ctx.fillStyle = "#000000";
  drawRoundedRect(ctx, logoBoxX, logoBoxY, logoBoxW, logoBoxH, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(212, 163, 76, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (logo) {
    const pad = 10;
    const logoScale = Math.min(
      (logoBoxW - pad * 2) / logo.naturalWidth,
      (logoBoxH - pad * 2) / logo.naturalHeight,
    );
    const drawW = logo.naturalWidth * logoScale;
    const drawH = logo.naturalHeight * logoScale;
    ctx.drawImage(
      logo,
      logoBoxX + (logoBoxW - drawW) / 2,
      logoBoxY + (logoBoxH - drawH) / 2,
      drawW,
      drawH,
    );
  }

  // Brand Eyebrow + Board Title
  const textX = logoBoxX + logoBoxW + 24;
  ctx.textBaseline = "top";
  ctx.fillStyle = "#d4a34c";
  ctx.font = `700 15px ${fonts.body}`;
  const slideBadge = totalSlides > 1 ? `   ·   Menu ${slideIndex + 1} of ${totalSlides}` : "";
  ctx.fillText(`${business.name.toUpperCase()}${slideBadge}`, textX, headerTop + 6);

  ctx.fillStyle = "#ffffff";
  ctx.font = `${fonts.displayWeight} 44px ${fonts.display}`;
  const titleLines = wrapTextLines(ctx, board.title, 1120, 1);
  ctx.fillText(titleLines[0] ?? board.title, textX, headerTop + 34);

  // Right Business Info (customer-facing only — zero interactive/web controls)
  ctx.textAlign = "right";
  ctx.fillStyle = "#f0d6a1";
  ctx.font = `600 17px ${fonts.body}`;
  ctx.fillText(business.tagline, CANVAS_WIDTH - marginX, headerTop + 14);
  ctx.fillStyle = "rgba(251, 247, 239, 0.72)";
  ctx.font = `500 15px ${fonts.body}`;
  ctx.fillText(`${business.locationDisplay} · ${business.phoneDisplay}`, CANVAS_WIDTH - marginX, headerTop + 42);
  ctx.textAlign = "left";

  // Header Rule
  ctx.strokeStyle = "rgba(212, 163, 76, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, headerBottom);
  ctx.lineTo(CANVAS_WIDTH - marginX, headerBottom);
  ctx.stroke();

  // Columns Grid
  const colCount = Math.max(1, board.columns.length);
  const gapX = 28;
  const gridTop = headerBottom + 20;
  const footerHeight = 44;
  const gridHeight = CANVAS_HEIGHT - gridTop - footerHeight - 16;
  const colWidth = (CANVAS_WIDTH - marginX * 2 - gapX * (colCount - 1)) / colCount;

  for (let colIdx = 0; colIdx < board.columns.length; colIdx++) {
    const colX = marginX + colIdx * (colWidth + gapX);
    ctx.fillStyle = "#28231e";
    drawRoundedRect(ctx, colX, gridTop, colWidth, gridHeight, 20);
    ctx.fill();
    ctx.strokeStyle = "rgba(212, 163, 76, 0.18)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const padX = isDense ? 24 : 30;
    const innerX = colX + padX;
    const innerWidth = colWidth - padX * 2;
    let cursorY = gridTop + (isDense ? 20 : 26);

    const sections = board.columns[colIdx];
    for (const section of sections) {
      // Category Heading
      ctx.fillStyle = "#f0d6a1";
      ctx.font = `${fonts.displayWeight} ${catPx}px ${fonts.display}`;
      ctx.fillText(section.category.name, innerX, cursorY);
      cursorY += Math.round(catPx * 1.28);

      // Ember divider line
      ctx.strokeStyle = "rgba(150, 60, 36, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(innerX, cursorY);
      ctx.lineTo(innerX + innerWidth, cursorY);
      ctx.stroke();
      cursorY += isDense ? 10 : 14;

      for (let itemIdx = 0; itemIdx < section.items.length; itemIdx++) {
        const entry = section.items[itemIdx];
        const isSoldOut = entry.product.availability === "sold-out";
        const prevAlpha = ctx.globalAlpha;
        if (isSoldOut) ctx.globalAlpha = 0.65;

        // Measure price first so item name wraps cleanly around it without overlap
        ctx.font = `${fonts.priceWeight} ${pricePx}px ${fonts.body}`;
        const priceWidth = ctx.measureText(entry.price.label).width;
        const nameMaxWidth = Math.max(160, innerWidth - priceWidth - 18);

        ctx.font = `${fonts.displayWeight} ${namePx}px ${fonts.display}`;
        const nameLines = wrapTextLines(ctx, entry.product.name, nameMaxWidth, 2);

        // Draw price aligned to baseline of first line
        ctx.textAlign = "right";
        ctx.fillStyle = "#d4a34c";
        ctx.font = `${fonts.priceWeight} ${pricePx}px ${fonts.body}`;
        ctx.fillText(entry.price.label, innerX + innerWidth, cursorY + 1);
        ctx.textAlign = "left";

        // Draw item title lines
        ctx.fillStyle = "#ffffff";
        ctx.font = `${fonts.displayWeight} ${namePx}px ${fonts.display}`;
        for (const line of nameLines) {
          ctx.fillText(line, innerX, cursorY);
          cursorY += nameLineH;
        }

        if (entry.summary) {
          ctx.fillStyle = "rgba(251, 247, 239, 0.78)";
          ctx.font = `400 ${summaryPx}px ${fonts.body}`;
          const summaryLines = wrapTextLines(ctx, entry.summary, innerWidth, 2);
          cursorY += 2;
          for (const line of summaryLines) {
            ctx.fillText(line, innerX, cursorY);
            cursorY += summaryLineH;
          }
        }

        const hasMetaRow = Boolean(
          entry.statusBadge || entry.secondaryStatus || entry.price.qualifier || entry.variationSummary,
        );
        if (hasMetaRow) {
          cursorY += isDense ? 4 : 5;
          let chipX = innerX;
          const pillH = Math.round(pillPx * 1.9);

          if (entry.statusBadge) {
            const palette = badgePalette(entry.statusBadge.tone);
            const label = entry.statusBadge.text.toUpperCase();
            ctx.font = `700 ${pillPx}px ${fonts.body}`;
            const labelW = ctx.measureText(label).width;
            const pillW = labelW + 16;

            ctx.fillStyle = palette.bg;
            drawRoundedRect(ctx, chipX, cursorY, pillW, pillH, pillH / 2);
            ctx.fill();
            ctx.strokeStyle = palette.border;
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = palette.text;
            ctx.fillText(label, chipX + 8, cursorY + Math.round((pillH - pillPx) * 0.45));
            chipX += pillW + 8;
          }

          const noteText =
            entry.price.qualifier ??
            ([entry.secondaryStatus, entry.variationSummary].filter(Boolean).join(" · ") || null);

          if (noteText) {
            ctx.fillStyle = entry.price.qualifier
              ? "rgba(240, 214, 161, 0.90)"
              : "rgba(251, 247, 239, 0.64)";
            ctx.font = `500 ${metaPx}px ${fonts.body}`;
            const availW = Math.max(80, innerX + innerWidth - chipX);
            const noteLine = wrapTextLines(ctx, noteText, availW, 1)[0];
            if (noteLine) {
              ctx.fillText(noteLine, chipX, cursorY + (entry.statusBadge ? 3 : 0));
            }
          }

          cursorY += entry.statusBadge ? pillH + 3 : Math.round(metaPx * 1.35);
        }

        ctx.globalAlpha = prevAlpha;

        if (itemIdx < section.items.length - 1) {
          cursorY += isDense ? 6 : 8;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(innerX, cursorY);
          ctx.lineTo(innerX + innerWidth, cursorY);
          ctx.stroke();
          cursorY += isDense ? 7 : 10;
        } else {
          cursorY += isDense ? 14 : 20;
        }
      }
    }
  }

  // Clean static colophon footer (zero browser controls / nav)
  const footerY = CANVAS_HEIGHT - footerHeight + 6;
  ctx.fillStyle = "rgba(251, 247, 239, 0.56)";
  ctx.font = `500 13.5px ${fonts.body}`;
  ctx.fillText(
    "Prices in NGN · Variation ranges reflect available options · Sample demonstration menu",
    marginX,
    footerY,
  );
  ctx.textAlign = "right";
  ctx.fillText(business.emailDisplay, CANVAS_WIDTH - marginX, footerY);
  ctx.textAlign = "left";
}

async function createRenderedBoardCanvas(
  board: TvBoard,
  business: BusinessInfo,
  logo: HTMLImageElement | null,
  fonts: ResolvedCanvasTypography,
  slideIndex: number,
  totalSlides: number,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable.");
  renderBoardToCanvas(ctx, board, business, logo, fonts, slideIndex, totalSlides);
  return canvas;
}

export async function drawBoardPreview(
  canvas: HTMLCanvasElement,
  board: TvBoard,
  business: BusinessInfo,
  slideIndex: number,
  totalSlides: number,
  typography: TvTypographyConfig = DEFAULT_TV_TYPOGRAPHY,
): Promise<void> {
  const fonts = resolveCanvasTypography(typography);
  await ensureCanvasFontsLoaded(fonts);
  const logo = await loadLogoImage();
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  renderBoardToCanvas(ctx, board, business, logo, fonts, slideIndex, totalSlides);
}

export async function exportBoardAsPng(
  board: TvBoard,
  business: BusinessInfo,
  slideIndex: number,
  totalSlides: number,
  typography: TvTypographyConfig = DEFAULT_TV_TYPOGRAPHY,
): Promise<Blob> {
  const fonts = resolveCanvasTypography(typography);
  await ensureCanvasFontsLoaded(fonts);
  const logo = await loadLogoImage();
  const canvas = await createRenderedBoardCanvas(
    board,
    business,
    logo,
    fonts,
    slideIndex,
    totalSlides,
  );
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not export PNG image."))),
      "image/png",
    );
  });
}

export async function generateTvMp4Video(params: {
  slides: TvExportSlide[];
  business: BusinessInfo;
  transition: TvTransitionStyle;
  typography?: TvTypographyConfig;
  onProgress?: (progress: TvExportProgress) => void;
  signal?: AbortSignal;
}): Promise<{ blob: Blob; durationSeconds: number; codec: string; width: number; height: number }> {
  const { slides, business, transition, typography = DEFAULT_TV_TYPOGRAPHY, onProgress, signal } =
    params;
  if (slides.length === 0) {
    throw new Error("Select at least one TV screen before generating a video.");
  }

  const support = await checkMp4ExportSupport();
  if (!support.supported || !support.codec) {
    throw new Error(support.reason ?? "Browser H.264 MP4 encoding is unavailable.");
  }

  onProgress?.({
    phase: "preparing",
    percent: 4,
    label: "Loading typography fonts, logo and 1920×1080 TV screens…",
  });

  const fonts = resolveCanvasTypography(typography);
  await ensureCanvasFontsLoaded(fonts);
  const logo = await loadLogoImage();

  const renderedCanvases: HTMLCanvasElement[] = [];
  for (let i = 0; i < slides.length; i++) {
    if (signal?.aborted) throw new Error("Export cancelled.");
    renderedCanvases.push(
      await createRenderedBoardCanvas(
        slides[i].board,
        business,
        logo,
        fonts,
        i,
        slides.length,
      ),
    );
  }

  const fadeFrames =
    transition === "fade" && slides.length > 1
      ? Math.max(4, Math.round(FADE_DURATION_SECONDS * EXPORT_FPS))
      : 0;
  const totalFrames = slides.reduce(
    (sum, item) => sum + Math.max(EXPORT_FPS, Math.round(item.durationSeconds * EXPORT_FPS)),
    0,
  );
  const frameDurationUs = Math.round(1_000_000 / EXPORT_FPS);

  const encodedSamples: EncodedVideoSample[] = [];
  let avcDecoderConfigRecord: Uint8Array | null = null;
  let encoderError: Error | null = null;

  const encoder = new VideoEncoder({
    output: (chunk, metadata) => {
      if (!avcDecoderConfigRecord && metadata?.decoderConfig?.description) {
        const desc = metadata.decoderConfig.description;
        avcDecoderConfigRecord = ArrayBuffer.isView(desc)
          ? new Uint8Array(desc.buffer.slice(desc.byteOffset, desc.byteOffset + desc.byteLength))
          : new Uint8Array(desc.slice(0));
      }
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      encodedSamples.push({
        data,
        isKeyframe: chunk.type === "key",
        durationUs: frameDurationUs,
      });
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  encoder.configure({
    codec: support.codec,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    bitrate: VIDEO_BITRATE,
    framerate: EXPORT_FPS,
    avc: { format: "avc" },
  });

  // Pre-build reusable bitmaps for static holds, and one scratch composite canvas for fades.
  const bitmaps = await Promise.all(renderedCanvases.map((canvas) => createImageBitmap(canvas)));
  const fadeCanvas = fadeFrames > 0 ? document.createElement("canvas") : null;
  const fadeCtx = fadeCanvas ? fadeCanvas.getContext("2d") : null;
  if (fadeCanvas) {
    fadeCanvas.width = CANVAS_WIDTH;
    fadeCanvas.height = CANVAS_HEIGHT;
  }

  let globalFrameIndex = 0;

  try {
    for (let slideIdx = 0; slideIdx < slides.length; slideIdx++) {
      const slideFrameCount = Math.max(
        EXPORT_FPS,
        Math.round(slides[slideIdx].durationSeconds * EXPORT_FPS),
      );
      const nextBitmap = bitmaps[(slideIdx + 1) % slides.length];
      const activeFadeCount =
        fadeFrames > 0 && slides.length > 1 ? Math.min(fadeFrames, Math.floor(slideFrameCount / 3)) : 0;
      const staticCount = slideFrameCount - activeFadeCount;

      for (let localFrame = 0; localFrame < slideFrameCount; localFrame++) {
        if (signal?.aborted) throw new Error("Export cancelled.");
        if (encoderError) throw encoderError;

        const timestampUs = globalFrameIndex * frameDurationUs;
        const isFadeFrame = fadeCtx && fadeCanvas && localFrame >= staticCount;

        if (isFadeFrame) {
          const alpha = (localFrame - staticCount + 1) / activeFadeCount;
          fadeCtx.globalAlpha = 1;
          fadeCtx.drawImage(renderedCanvases[slideIdx], 0, 0);
          fadeCtx.globalAlpha = alpha;
          fadeCtx.drawImage(renderedCanvases[(slideIdx + 1) % slides.length], 0, 0);
          fadeCtx.globalAlpha = 1;

          const frame = new VideoFrame(fadeCanvas, {
            timestamp: timestampUs,
            duration: frameDurationUs,
          });
          encoder.encode(frame, { keyFrame: localFrame === 0 });
          frame.close();
          void nextBitmap;
        } else {
          const frame = new VideoFrame(bitmaps[slideIdx], {
            timestamp: timestampUs,
            duration: frameDurationUs,
          });
          encoder.encode(frame, {
            keyFrame: localFrame === 0 || localFrame % EXPORT_FPS === 0,
          });
          frame.close();
        }

        globalFrameIndex += 1;

        if (encoder.encodeQueueSize > 8) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 4));
        }

        if (globalFrameIndex % 10 === 0 || globalFrameIndex === totalFrames) {
          const pct = Math.min(94, 8 + Math.round((globalFrameIndex / totalFrames) * 86));
          onProgress?.({
            phase: "encoding",
            percent: pct,
            label: `Encoding H.264 video: screen ${slideIdx + 1} of ${slides.length} (${pct}%)…`,
          });
        }
      }
    }

    onProgress?.({
      phase: "muxing",
      percent: 96,
      label: "Packaging fast-start MP4 container for USB TV playback…",
    });

    await encoder.flush();
    if (encoderError) throw encoderError;
  } finally {
    encoder.close();
    for (const bmp of bitmaps) bmp.close();
  }

  if (!avcDecoderConfigRecord) {
    throw new Error("H.264 encoder did not emit decoder configuration bytes.");
  }

  const mp4Bytes = muxH264ToMp4({
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    avcDecoderConfigRecord,
    samples: encodedSamples,
  });

  const blob = new Blob([mp4Bytes.buffer as ArrayBuffer], { type: "video/mp4" });
  const durationSeconds = slides.reduce((sum, item) => sum + item.durationSeconds, 0);

  onProgress?.({
    phase: "muxing",
    percent: 100,
    label: "MP4 video ready for USB download.",
  });

  return {
    blob,
    durationSeconds,
    codec: support.codec,
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  };
}
