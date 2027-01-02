import { bomiStorefrontConfigured } from "./config";
import {
  BomiStorefrontError,
  requestBomiStorefront,
  requestBomiStorefrontBinary,
} from "./client";

export const MOMENTS_EVENT_SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,80}$/;
export const MOMENTS_MEDIA_REFERENCE_PATTERN = /^MOM-[A-F0-9]{10}$/;
export const MOMENTS_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export interface MomentsEventSummary {
  slug: string;
  name: string;
  celebrantOrOrganizer: string;
  categoryLabel: string;
  eventDate: string;
  startTime: string | null;
  endTime: string | null;
  description: string | null;
  uploadAvailable: boolean;
  approvedMediaCount: number;
  coverReference: string | null;
  coverContentType: string | null;
  coverWidth: number | null;
  coverHeight: number | null;
}

export interface MomentsEventMedia {
  reference: string;
  contentType: string;
  width: number | null;
  height: number | null;
  byteSize: number;
  uploadedAt: string;
  hasThumbnail: boolean;
}

export interface MomentsEventDetail {
  event: MomentsEventSummary;
  media: MomentsEventMedia[];
}

export interface MomentsUploadLink {
  token: string;
  path: string;
  url: string;
  qrSvg: string;
  expiresAt: string;
  eventSlug: string;
}

export class InvalidMomentsResponseError extends Error {
  constructor(message = "The moments response was not valid.") {
    super(message);
    this.name = "InvalidMomentsResponseError";
  }
}

export type MomentsEventsResult =
  | { status: "ready"; events: MomentsEventSummary[] }
  | { status: "not_configured" }
  | { status: "unavailable" }
  | { status: "invalid_response" };

export type MomentsEventResult =
  | { status: "ready"; detail: MomentsEventDetail }
  | { status: "not_found" }
  | { status: "not_configured" }
  | { status: "unavailable" }
  | { status: "invalid_response" };

export type MomentsUploadLinkResult =
  | { status: "ready"; link: MomentsUploadLink }
  | { status: "not_found" }
  | { status: "upload_closed" }
  | { status: "rate_limited" }
  | { status: "not_configured" }
  | { status: "unavailable" }
  | { status: "invalid_response" };

export type MomentsMediaResult =
  | { status: "ready"; bytes: Uint8Array; contentType: string }
  | { status: "not_found" }
  | { status: "not_configured" }
  | { status: "unavailable" }
  | { status: "invalid_response" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every((key) => Object.hasOwn(value, key));
}

function boundedString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

function nullableBoundedString(value: unknown, max: number): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed.length > max) return undefined;
  return trimmed.length ? trimmed : null;
}

function validDate(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return null;
  return value;
}

function validTime(value: unknown): string | null | undefined {
  if (value === null) return null;
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) return undefined;
  const [hours, minutes] = value.split(":").map(Number);
  if (hours > 23 || minutes > 59) return undefined;
  return value;
}

function positiveInt(value: unknown, max = 100_000): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value <= max
    ? value
    : null;
}

function nonNegativeInt(value: unknown, max = 1_000_000): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= max
    ? value
    : null;
}

function validIsoTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 60) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

const EVENT_KEYS = [
  "slug",
  "name",
  "celebrantOrOrganizer",
  "categoryLabel",
  "eventDate",
  "startTime",
  "endTime",
  "description",
  "uploadAvailable",
  "approvedMediaCount",
  "coverReference",
  "coverContentType",
  "coverWidth",
  "coverHeight",
] as const;

export function normalizeMomentsEventSummary(value: unknown): MomentsEventSummary {
  if (!isRecord(value) || !exactKeys(value, EVENT_KEYS)) {
    throw new InvalidMomentsResponseError();
  }
  const slug =
    typeof value.slug === "string" && MOMENTS_EVENT_SLUG_PATTERN.test(value.slug) ? value.slug : null;
  const name = boundedString(value.name, 200);
  const celebrant = boundedString(value.celebrantOrOrganizer, 200);
  const category = boundedString(value.categoryLabel, 120);
  const eventDate = validDate(value.eventDate);
  const startTime = validTime(value.startTime);
  const endTime = validTime(value.endTime);
  const description = nullableBoundedString(value.description, 2000);
  const approvedMediaCount = nonNegativeInt(value.approvedMediaCount, 10_000);
  const coverReference =
    value.coverReference === null
      ? null
      : typeof value.coverReference === "string" && MOMENTS_MEDIA_REFERENCE_PATTERN.test(value.coverReference)
        ? value.coverReference
        : undefined;
  const coverContentType =
    value.coverContentType === null
      ? null
      : typeof value.coverContentType === "string" && MOMENTS_IMAGE_TYPES.has(value.coverContentType)
        ? value.coverContentType
        : undefined;
  const coverWidth =
    value.coverWidth === null ? null : positiveInt(value.coverWidth);
  const coverHeight =
    value.coverHeight === null ? null : positiveInt(value.coverHeight);

  if (
    !slug ||
    !name ||
    !celebrant ||
    !category ||
    !eventDate ||
    startTime === undefined ||
    endTime === undefined ||
    description === undefined ||
    typeof value.uploadAvailable !== "boolean" ||
    approvedMediaCount === null ||
    coverReference === undefined ||
    coverContentType === undefined ||
    (value.coverWidth !== null && coverWidth === null) ||
    (value.coverHeight !== null && coverHeight === null)
  ) {
    throw new InvalidMomentsResponseError();
  }
  if ((coverReference === null) !== (coverContentType === null)) {
    throw new InvalidMomentsResponseError();
  }
  return {
    slug,
    name,
    celebrantOrOrganizer: celebrant,
    categoryLabel: category,
    eventDate,
    startTime,
    endTime,
    description,
    uploadAvailable: value.uploadAvailable,
    approvedMediaCount,
    coverReference,
    coverContentType,
    coverWidth,
    coverHeight,
  };
}

export function normalizeMomentsEventsResponse(value: unknown): MomentsEventSummary[] {
  if (!isRecord(value) || !exactKeys(value, ["contractVersion", "events"])) {
    throw new InvalidMomentsResponseError();
  }
  if (value.contractVersion !== "v1" || !Array.isArray(value.events) || value.events.length > 100) {
    throw new InvalidMomentsResponseError();
  }
  return value.events.map(normalizeMomentsEventSummary);
}

const MEDIA_KEYS = [
  "reference",
  "contentType",
  "width",
  "height",
  "byteSize",
  "uploadedAt",
  "hasThumbnail",
] as const;

function normalizeMomentsMedia(value: unknown): MomentsEventMedia {
  if (!isRecord(value) || !exactKeys(value, MEDIA_KEYS)) {
    throw new InvalidMomentsResponseError();
  }
  const reference =
    typeof value.reference === "string" && MOMENTS_MEDIA_REFERENCE_PATTERN.test(value.reference)
      ? value.reference
      : null;
  const contentType =
    typeof value.contentType === "string" && MOMENTS_IMAGE_TYPES.has(value.contentType)
      ? value.contentType
      : null;
  const width = value.width === null ? null : positiveInt(value.width);
  const height = value.height === null ? null : positiveInt(value.height);
  if (value.width !== null && width === null) throw new InvalidMomentsResponseError();
  if (value.height !== null && height === null) throw new InvalidMomentsResponseError();
  const byteSize = positiveInt(value.byteSize, 50 * 1024 * 1024);
  const uploadedAt = validIsoTimestamp(value.uploadedAt);
  if (
    !reference ||
    !contentType ||
    byteSize === null ||
    !uploadedAt ||
    typeof value.hasThumbnail !== "boolean"
  ) {
    throw new InvalidMomentsResponseError();
  }
  return {
    reference,
    contentType,
    width,
    height,
    byteSize,
    uploadedAt,
    hasThumbnail: value.hasThumbnail,
  };
}

export function normalizeMomentsEventDetailResponse(value: unknown): MomentsEventDetail {
  if (!isRecord(value) || !exactKeys(value, ["contractVersion", "event", "media"])) {
    throw new InvalidMomentsResponseError();
  }
  if (value.contractVersion !== "v1" || !Array.isArray(value.media) || value.media.length > 500) {
    throw new InvalidMomentsResponseError();
  }
  return {
    event: normalizeMomentsEventSummary(value.event),
    media: value.media.map(normalizeMomentsMedia),
  };
}

const UPLOAD_LINK_KEYS = [
  "token",
  "path",
  "url",
  "qrSvg",
  "expiresAt",
  "eventSlug",
] as const;

export function normalizeMomentsUploadLinkResponse(value: unknown): MomentsUploadLink {
  if (!isRecord(value) || !exactKeys(value, UPLOAD_LINK_KEYS)) {
    throw new InvalidMomentsResponseError();
  }
  const token = typeof value.token === "string" && /^[A-Za-z0-9_-]{32,128}$/.test(value.token) ? value.token : null;
  const path = typeof value.path === "string" && /^\/moments\/upload\/[A-Za-z0-9_-]{32,128}$/.test(value.path)
    ? value.path
    : null;
  const eventSlug =
    typeof value.eventSlug === "string" && MOMENTS_EVENT_SLUG_PATTERN.test(value.eventSlug)
      ? value.eventSlug
      : null;
  const expiresAt = validIsoTimestamp(value.expiresAt);
  let url: URL | null = null;
  try {
    url = typeof value.url === "string" ? new URL(value.url) : null;
  } catch {
    url = null;
  }
  const urlIsSafe =
    url !== null &&
    (url.protocol === "https:" || url.protocol === "http:") &&
    url.pathname === path &&
    !url.username &&
    !url.password &&
    url.search === "" &&
    url.hash === "";
  const qrSvg =
    typeof value.qrSvg === "string" &&
    value.qrSvg.length >= 20 &&
    value.qrSvg.length <= 200_000 &&
    value.qrSvg.trimStart().startsWith("<svg") &&
    value.qrSvg.trimEnd().endsWith("</svg>") &&
    !/<\s*(script|foreignObject|iframe|object|embed)\b/i.test(value.qrSvg)
      ? value.qrSvg
      : null;
  if (!token || !path || !eventSlug || !expiresAt || !url || !urlIsSafe || !qrSvg) {
    throw new InvalidMomentsResponseError();
  }
  return {
    token,
    path,
    url: url.toString(),
    qrSvg,
    expiresAt,
    eventSlug,
  };
}

function mapStorefrontFailure(error: unknown): "unavailable" | "not_found" | "not_configured" | "upload_closed" | "rate_limited" {
  if (error instanceof BomiStorefrontError) {
    if (error.status === 404) return "not_found";
    if (error.status === 409 && error.code === "upload_closed") return "upload_closed";
    if (error.status === 429) return "rate_limited";
    if (error.status === 503 && error.code === "storefront_not_configured") return "not_configured";
  }
  return "unavailable";
}

export async function loadMomentsEvents(): Promise<MomentsEventsResult> {
  if (!bomiStorefrontConfigured()) return { status: "not_configured" };
  try {
    const payload = await requestBomiStorefront<unknown>("/api/v1/storefront/moments/events", {
      timeoutMs: 8_000,
    });
    return { status: "ready", events: normalizeMomentsEventsResponse(payload) };
  } catch (error) {
    if (error instanceof InvalidMomentsResponseError) return { status: "invalid_response" };
    const failure = mapStorefrontFailure(error);
    if (failure === "not_configured") return { status: "not_configured" };
    return { status: "unavailable" };
  }
}

export async function loadMomentsEvent(slug: string): Promise<MomentsEventResult> {
  if (!MOMENTS_EVENT_SLUG_PATTERN.test(slug)) return { status: "not_found" };
  if (!bomiStorefrontConfigured()) return { status: "not_configured" };
  try {
    const payload = await requestBomiStorefront<unknown>(
      `/api/v1/storefront/moments/events/${encodeURIComponent(slug)}`,
      { timeoutMs: 8_000 },
    );
    return { status: "ready", detail: normalizeMomentsEventDetailResponse(payload) };
  } catch (error) {
    if (error instanceof InvalidMomentsResponseError) return { status: "invalid_response" };
    const failure = mapStorefrontFailure(error);
    if (failure === "not_found") return { status: "not_found" };
    if (failure === "not_configured") return { status: "not_configured" };
    return { status: "unavailable" };
  }
}

export async function loadMomentsMedia(
  slug: string,
  reference: string,
  derivative: "original" | "thumbnail",
): Promise<MomentsMediaResult> {
  if (!MOMENTS_EVENT_SLUG_PATTERN.test(slug) || !MOMENTS_MEDIA_REFERENCE_PATTERN.test(reference)) {
    return { status: "not_found" };
  }
  if (!bomiStorefrontConfigured()) return { status: "not_configured" };
  try {
    const result = await requestBomiStorefrontBinary(
      `/api/v1/storefront/moments/events/${encodeURIComponent(slug)}/media/${encodeURIComponent(reference)}/content?derivative=${derivative}`,
      { timeoutMs: 15_000, maxBytes: 30 * 1024 * 1024 },
    );
    const contentType = result.contentType?.split(";")[0]?.trim().toLowerCase() ?? "";
    if (!MOMENTS_IMAGE_TYPES.has(contentType)) {
      return { status: "invalid_response" };
    }
    return { status: "ready", bytes: result.bytes, contentType };
  } catch (error) {
    const failure = mapStorefrontFailure(error);
    if (failure === "not_found") return { status: "not_found" };
    if (failure === "not_configured") return { status: "not_configured" };
    return { status: "unavailable" };
  }
}

export async function createMomentsUploadLink(slug: string): Promise<MomentsUploadLinkResult> {
  if (!MOMENTS_EVENT_SLUG_PATTERN.test(slug)) return { status: "not_found" };
  if (!bomiStorefrontConfigured()) return { status: "not_configured" };
  try {
    const payload = await requestBomiStorefront<unknown>(
      `/api/v1/storefront/moments/events/${encodeURIComponent(slug)}/upload-link`,
      { method: "POST", body: {}, timeoutMs: 8_000 },
    );
    return { status: "ready", link: normalizeMomentsUploadLinkResponse(payload) };
  } catch (error) {
    if (error instanceof InvalidMomentsResponseError) return { status: "invalid_response" };
    const failure = mapStorefrontFailure(error);
    if (failure === "not_found") return { status: "not_found" };
    if (failure === "upload_closed") return { status: "upload_closed" };
    if (failure === "rate_limited") return { status: "rate_limited" };
    if (failure === "not_configured") return { status: "not_configured" };
    return { status: "unavailable" };
  }
}
