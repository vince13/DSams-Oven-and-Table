import { loadAppDeployments } from "@/services/bomi/deployments";
import { hasPublishedMomentsSurface } from "@/lib/moments-placement";
import { loadMomentsEvents } from "@/services/bomi/moments";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

export async function GET() {
  const deployment = await loadAppDeployments();
  if (!hasPublishedMomentsSurface(deployment)) {
    return Response.json(
      { code: "moments_not_published", message: "Moments are not available on this website." },
      { status: 404, headers: NO_STORE },
    );
  }
  const result = await loadMomentsEvents();
  if (result.status === "ready") {
    return Response.json(
      { contractVersion: "v1", events: result.events },
      { status: 200, headers: NO_STORE },
    );
  }
  if (result.status === "invalid_response") {
    return Response.json(
      { code: "moments_invalid_response", message: "Moments could not be loaded safely." },
      { status: 502, headers: NO_STORE },
    );
  }
  return Response.json(
    { code: "moments_unavailable", message: "Moments are temporarily unavailable." },
    { status: 503, headers: NO_STORE },
  );
}
