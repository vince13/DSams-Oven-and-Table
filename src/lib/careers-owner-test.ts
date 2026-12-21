import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";

export const CAREERS_OWNER_TEST_COOKIE = "dsams_careers_owner_test";

export function ownerTestKeyConfigured(): boolean {
  return Boolean(process.env.CAREERS_OWNER_TEST_KEY?.trim());
}

export function ownerTestKeyMatches(candidate: string): boolean {
  const expected = process.env.CAREERS_OWNER_TEST_KEY?.trim() ?? "";
  if (!expected || !candidate) return false;
  const left = Buffer.from(candidate);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function ownerTestCookiePresent(): Promise<boolean> {
  if (!ownerTestKeyConfigured()) return false;
  const jar = await cookies();
  return jar.get(CAREERS_OWNER_TEST_COOKIE)?.value === "1";
}

export function safeCareersNextPath(value: string | null): string {
  if (!value || !value.startsWith("/careers")) return "/careers";
  if (value.includes("://") || value.includes("\\") || value.includes("..")) return "/careers";
  return value;
}
