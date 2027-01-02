import { loadAppDeployments } from "@/services/bomi/deployments";
import { hasPublishedMomentsSurface } from "@/lib/moments-placement";
import { loadMomentsMedia } from "@/services/bomi/moments";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string; reference: string }> },
) {
  const { slug, reference } = await params;
  const derivative =
    new URL(request.url).searchParams.get("derivative") === "original" ? "original" : "thumbnail";
  const deployment = await loadAppDeployments();
  if (!hasPublishedMomentsSurface(deployment)) {
    return Response.json(
      { code: "moments_not_published", message: "Moments are not available on this website." },
      { status: 404, headers: NO_STORE },
    );
  }
  const result = await loadMomentsMedia(slug, reference, derivative);
  if (result.status === "ready") {
    return new Response(new Blob([result.bytes as unknown as BlobPart]), {
      status: 200,
      headers: {
        ...NO_STORE,
        "content-type": result.contentType,
        "content-length": String(result.bytes.byteLength),
        "x-content-type-options": "nosniff",
        "content-disposition": "inline",
      },
    });
  }
  if (result.status === "not_found") {
    return Response.json(
      { code: "media_not_found", message: "This photo could not be found." },
      { status: 404, headers: NO_STORE },
    );
  }
  if (result.status === "invalid_response") {
    return Response.json(
      { code: "moments_invalid_response", message: "This photo could not be loaded safely." },
      { status: 502, headers: NO_STORE },
    );
  }
  return Response.json(
    { code: "moments_unavailable", message: "This photo is temporarily unavailable." },
    { status: 503, headers: NO_STORE },
  );
}
