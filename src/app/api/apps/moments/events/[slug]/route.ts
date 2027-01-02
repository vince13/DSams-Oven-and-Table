import { loadAppDeployments } from "@/services/bomi/deployments";
import { hasPublishedMomentsSurface } from "@/lib/moments-placement";
import { loadMomentsEvent } from "@/services/bomi/moments";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const deployment = await loadAppDeployments();
  if (!hasPublishedMomentsSurface(deployment)) {
    return Response.json(
      { code: "moments_not_published", message: "Moments are not available on this website." },
      { status: 404, headers: NO_STORE },
    );
  }
  const result = await loadMomentsEvent(slug);
  if (result.status === "ready") {
    return Response.json(
      { contractVersion: "v1", event: result.detail.event, media: result.detail.media },
      { status: 200, headers: NO_STORE },
    );
  }
  if (result.status === "not_found") {
    return Response.json(
      { code: "event_not_found", message: "This event could not be found." },
      { status: 404, headers: NO_STORE },
    );
  }
  if (result.status === "invalid_response") {
    return Response.json(
      { code: "moments_invalid_response", message: "Moments could not be loaded safely." },
      { status: 502, headers: NO_STORE },
    );
  }
  return Response.json(
    { code: "moments_unavailable", message: "This event is temporarily unavailable." },
    { status: 503, headers: NO_STORE },
  );
}
