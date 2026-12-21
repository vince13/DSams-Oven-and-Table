import { NextResponse, type NextRequest } from "next/server";
import { getPublishedCareersCatalogue } from "@/services/bomi/careers";

const CAREERS_ROLE_PATH = /^\/careers\/([^/]+)\/?$/;

export async function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(CAREERS_ROLE_PATH);
  if (!match) return NextResponse.next();

  const slug = decodeURIComponent(match[1] ?? "");
  if (!slug || slug === "privacy" || slug === "not-open") return NextResponse.next();

  let published = false;
  try {
    const catalogue = await Promise.race([
      getPublishedCareersCatalogue(),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("careers catalogue timeout")), 4_000);
      }),
    ]);
    published = catalogue.roles.some((role) => role.slug === slug);
  } catch {
    published = false;
  }
  if (published) return NextResponse.next();

  const notOpenUrl = new URL("/careers/not-open", request.url);
  try {
    const notOpen = await fetch(notOpenUrl, { cache: "no-store" });
    const html = await notOpen.text();
    return new NextResponse(html, {
      status: 404,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "x-robots-tag": "noindex, nofollow",
      },
    });
  } catch {
    return NextResponse.rewrite(notOpenUrl, { status: 404 });
  }
}

export const config = {
  matcher: ["/careers/:slug"],
};
