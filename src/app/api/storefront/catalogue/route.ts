import { demoProductCatalogue } from "@/services/demo/catalogue";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError } from "@/services/bomi/client";
import { CatalogueUnavailableError, bomiProductCatalogue } from "@/services/bomi/catalogue";

export async function GET() {
  try {
    const products = bomiStorefrontConfigured()
      ? await bomiProductCatalogue.listProducts()
      : await demoProductCatalogue.listProducts();
    return Response.json({ products });
  } catch (error) {
    if (error instanceof CatalogueUnavailableError) {
      return Response.json(
        { code: "catalogue_unavailable", message: error.message },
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
