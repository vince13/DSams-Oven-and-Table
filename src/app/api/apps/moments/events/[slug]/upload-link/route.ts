import { loadAppDeployments } from "@/services/bomi/deployments";
import { hasPublishedMomentsSurface } from "@/lib/moments-placement";
import { createMomentsUploadLink } from "@/services/bomi/moments";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "private, no-store" };

export async function POST(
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
  const result = await createMomentsUploadLink(slug);
  if (result.status === "ready") {
    return Response.json(result.link, { status: 201, headers: NO_STORE });
  }
  if (result.status === "not_found") {
    return Response.json(
      { code: "event_not_found", message: "This event could not be found." },
      { status: 404, headers: NO_STORE },
    );
  }
  if (result.status === "upload_closed") {
    return Response.json(
      { code: "upload_closed", message: "Photo uploads are closed for this event." },
      { status: 409, headers: NO_STORE },
    );
  }
  if (result.status === "rate_limited") {
    return Response.json(
      { code: "rate_limited", message: "Too many upload link requests. Please wait and try again." },
      { status: 429, headers: NO_STORE },
    );
  }
  if (result.status === "invalid_response") {
    return Response.json(
      { code: "moments_invalid_response", message: "The upload link could not be prepared safely." },
      { status: 502, headers: NO_STORE },
    );
  }
  return Response.json(
    { code: "moments_unavailable", message: "Photo uploads are temporarily unavailable." },
    { status: 503, headers: NO_STORE },
  );
}
