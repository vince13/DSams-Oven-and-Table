import { diagnoseStorefrontConnection } from "@/services/bomi/status";

export async function GET() {
  const status = await diagnoseStorefrontConnection();
  return Response.json(status);
}
