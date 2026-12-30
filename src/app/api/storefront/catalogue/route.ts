import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError } from "@/services/bomi/client";
import { CatalogueUnavailableError } from "@/services/bomi/catalogue";
import { loadCatalogueSnapshot } from "@/services/bomi/safe-catalogue";

export async function GET() {
  try {
    const snapshot = await loadCatalogueSnapshot();
    if (snapshot.availability === "unavailable" && bomiStorefrontConfigured()) {
      return Response.json(
        {
          code: "catalogue_unavailable",
          message: "The shop catalogue is temporarily unavailable.",
          availability: snapshot.availability,
          refreshedAt: snapshot.refreshedAt,
          products: [],
        },
        { status: 503 },
      );
    }
    return Response.json({
      availability: snapshot.availability,
      refreshedAt: snapshot.refreshedAt,
      products: snapshot.products,
    });
  } catch (error) {
    if (error instanceof CatalogueUnavailableError) {
      return Response.json(
        { code: "catalogue_unavailable", message: error.message, availability: "unavailable", products: [] },
        { status: 503 },
      );
    }
    if (error instanceof BomiStorefrontError) {
      return Response.json({ code: error.code, message: error.message }, { status: error.status });
    }
    return Response.json(
      { code: "upstream_unavailable", message: "The catalogue could not be loaded." },
      { status: 503 },
    );
  }
}
