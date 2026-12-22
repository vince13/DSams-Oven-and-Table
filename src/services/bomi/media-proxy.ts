import { resolveSiteEnvironment } from "@/lib/site";
import { readBomiStorefrontConfig } from "./config";
import { isAllowedMediaTarget, siteImagePath } from "./images";

const IMAGE_TYPES = /^(image\/(jpeg|jpg|png|webp|gif|avif)|application\/octet-stream)$/i;

export async function proxyAllowlistedMedia(src: string): Promise<Response> {
  if (!src) {
    return new Response("Not found", { status: 404 });
  }
  let target: URL;
  try {
    target = new URL(src);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const sameSiteImage = siteImagePath(target.toString());
  const config = readBomiStorefrontConfig();
  const { siteUrl } = resolveSiteEnvironment();
  if (!sameSiteImage) {
    if (!config?.mediaBaseUrl) {
      return new Response("Not found", { status: 404 });
    }
    if (!isAllowedMediaTarget(target, [config.mediaBaseUrl, siteUrl.origin])) {
      return new Response("Not found", { status: 404 });
    }
  }
  const upstream = await fetch(target, {
    cache: "force-cache",
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
  if (!upstream.ok || !upstream.body) {
    return new Response("Not found", { status: 404 });
  }
  const contentType = upstream.headers.get("content-type") ?? "application/octet-stream";
  if (!IMAGE_TYPES.test(contentType.split(";")[0]?.trim() ?? "")) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(upstream.body, {
    status: 200,
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=86400",
      "x-content-type-options": "nosniff",
    },
  });
}
