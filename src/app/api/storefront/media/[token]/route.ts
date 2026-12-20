import { proxyAllowlistedMedia } from "@/services/bomi/media-proxy";

function decodeSource(token: string): string | null {
  try {
    return Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const src = decodeSource(token);
  if (!src) return new Response("Not found", { status: 404 });
  return proxyAllowlistedMedia(src);
}
