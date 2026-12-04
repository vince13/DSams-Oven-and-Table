export type TvFontId = "signature" | "clean-sans" | "editorial-serif" | "bold-display";

export type TvSizePresetId = "compact" | "standard" | "large" | "extra-large" | "custom";

export interface TvTypographyConfig {
  fontId: TvFontId;
  sizePreset: TvSizePresetId;
  /** Font scale multiplier (0.95 = 95%, 1.0 = Compact/Default, 1.36 = Extra Large). */
  scale: number;
}

export interface TvFontOption {
  id: TvFontId;
  label: string;
  description: string;
  displayFontCss: string;
  bodyFontCss: string;
  displayWeight: number;
  priceWeight: number;
}

export interface TvSizePresetOption {
  id: Exclude<TvSizePresetId, "custom">;
  label: string;
  scale: number;
  hint: string;
}

export const TV_FONT_OPTIONS: TvFontOption[] = [
  {
    id: "signature",
    label: "Signature Editorial",
    description: "Fraunces headings & dishes with clean Manrope prices and notes.",
    displayFontCss: "var(--font-fraunces), Georgia, serif",
    bodyFontCss: "var(--font-manrope), Arial, sans-serif",
    displayWeight: 500,
    priceWeight: 700,
  },
  {
    id: "clean-sans",
    label: "Crisp Sans-Serif",
    description: "High-legibility geometric Manrope across headings, dishes, and prices.",
    displayFontCss: "var(--font-manrope), Arial, sans-serif",
    bodyFontCss: "var(--font-manrope), Arial, sans-serif",
    displayWeight: 600,
    priceWeight: 800,
  },
  {
    id: "editorial-serif",
    label: "Classic Serif",
    description: "Warm Fraunces serif throughout dishes and descriptions.",
    displayFontCss: "var(--font-fraunces), Georgia, serif",
    bodyFontCss: "var(--font-fraunces), Georgia, serif",
    displayWeight: 500,
    priceWeight: 700,
  },
  {
    id: "bold-display",
    label: "Bold Contrast",
    description: "Heavyweight Fraunces titles and extra-bold prices for bright rooms.",
    displayFontCss: "var(--font-fraunces), Georgia, serif",
    bodyFontCss: "var(--font-manrope), Arial, sans-serif",
    displayWeight: 700,
    priceWeight: 800,
  },
];

export const TV_SIZE_PRESETS: TvSizePresetOption[] = [
  {
    id: "compact",
    label: "Compact",
    scale: 1,
    hint: "Current default (100%)",
  },
  {
    id: "standard",
    label: "Standard",
    scale: 1.1,
    hint: "Slightly larger (110%)",
  },
  {
    id: "large",
    label: "Large",
    scale: 1.22,
    hint: "Counter viewing (122%)",
  },
  {
    id: "extra-large",
    label: "Extra Large",
    scale: 1.36,
    hint: "Distance TV (136%)",
  },
];

export const TV_MIN_CUSTOM_SCALE = 0.95;
export const TV_MAX_CUSTOM_SCALE = 1.4;

export const DEFAULT_TV_TYPOGRAPHY: TvTypographyConfig = {
  fontId: "signature",
  sizePreset: "compact",
  scale: 1,
};

export function clampTvScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.round(Math.max(TV_MIN_CUSTOM_SCALE, Math.min(TV_MAX_CUSTOM_SCALE, scale)) * 100) / 100;
}

export function getTvFontOption(fontId: TvFontId): TvFontOption {
  return TV_FONT_OPTIONS.find((option) => option.id === fontId) ?? TV_FONT_OPTIONS[0];
}

export function getTvSizePreset(presetId: TvSizePresetId): TvSizePresetOption | undefined {
  if (presetId === "custom") return undefined;
  return TV_SIZE_PRESETS.find((preset) => preset.id === presetId);
}

export function isDefaultTvTypography(config: TvTypographyConfig): boolean {
  return (
    config.fontId === DEFAULT_TV_TYPOGRAPHY.fontId &&
    config.sizePreset === DEFAULT_TV_TYPOGRAPHY.sizePreset &&
    Math.abs(config.scale - DEFAULT_TV_TYPOGRAPHY.scale) < 0.005
  );
}
