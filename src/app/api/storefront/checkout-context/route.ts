import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError, requestBomiStorefront } from "@/services/bomi/client";
import type { BomiDeliveryOptions, BomiGeography, BomiPolicy } from "@/services/bomi/types";

export async function GET() {
  if (!bomiStorefrontConfigured()) {
    return Response.json(
      { code: "storefront_not_configured", message: "This website is not connected to BOMI yet." },
      { status: 503 },
    );
  }
  try {
    const [delivery, policies, geography] = await Promise.all([
      requestBomiStorefront<BomiDeliveryOptions>("/api/v1/storefront/delivery/options"),
      requestBomiStorefront<BomiPolicy[]>("/api/v1/storefront/policies"),
      requestBomiStorefront<BomiGeography>("/api/v1/storefront/geography"),
    ]);
    return Response.json({
      delivery,
      policies,
      geography: {
        states: geography.states,
        lgas: geography.lgas.map((lga) => ({
          id: lga.id,
          name: lga.name,
          stateId: lga.stateId ?? lga.state_id ?? "",
        })),
      },
    });
  } catch (error) {
    if (error instanceof BomiStorefrontError) {
      return Response.json({ code: error.code, message: error.message }, { status: error.status });
    }
    return Response.json(
      { code: "upstream_unavailable", message: "Checkout options could not be loaded." },
      { status: 503 },
    );
  }
}
