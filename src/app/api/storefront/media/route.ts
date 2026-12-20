import { proxyAllowlistedMedia } from "@/services/bomi/media-proxy";

export async function GET(request: Request) {
  const src = new URL(request.url).searchParams.get("src")?.trim() ?? "";
  return proxyAllowlistedMedia(src);
}
