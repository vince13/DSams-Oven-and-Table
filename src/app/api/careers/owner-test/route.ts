import { NextResponse } from "next/server";
import {
  CAREERS_OWNER_TEST_COOKIE,
  ownerTestKeyMatches,
  safeCareersNextPath,
} from "@/lib/careers-owner-test";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key")?.trim() ?? "";
  const next = safeCareersNextPath(url.searchParams.get("next"));
  if (!ownerTestKeyMatches(key)) {
    return NextResponse.json(
      { code: "not_found", message: "This test path is not available." },
      { status: 404 },
    );
  }
  const response = NextResponse.redirect(new URL(next, url.origin));
  response.cookies.set({
    name: CAREERS_OWNER_TEST_COOKIE,
    value: "1",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
