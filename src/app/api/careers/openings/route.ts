import { getPublishedCareersCatalogue } from "@/services/bomi/careers";

export async function GET() {
  const catalogue = await getPublishedCareersCatalogue();
  return Response.json(catalogue, {
    status: catalogue.status === "ready" ? 200 : 503,
  });
}
