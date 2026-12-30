import { cookies } from "next/headers";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError, requestBomiStorefront } from "@/services/bomi/client";
import { CatalogueUnavailableError } from "@/services/bomi/catalogue";
import { fetchLiveMappedCatalogue } from "@/services/bomi/catalogue-resilience";
import { assertLiveCatalogueItems, StaleCatalogueError } from "@/services/bomi/order-guard";
import type { BomiPolicy } from "@/services/bomi/types";
import type { CreateOrderInput, Order } from "@/types";

interface QuoteResult {
  id: string;
  subtotalMinor: number;
  deliveryFeeMinor: number;
  totalMinor: number;
}

interface OrderResult {
  id: string;
  reference: string;
  status: Order["status"];
  placedAt: string;
  subtotalMinor: number;
  deliveryFeeMinor: number;
  totalMinor: number;
  fulfilmentMethod: "delivery" | "collection";
  guestAccessToken?: string;
  lines: Array<{
    productName: string;
    variantName: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }>;
}

export async function POST(request: Request) {
  if (!bomiStorefrontConfigured()) {
    return Response.json(
      { code: "storefront_not_configured", message: "This website is not connected to BOMI yet." },
      { status: 503 },
    );
  }
  let input: CreateOrderInput & {
    collectionPointId?: string;
    stateId?: string;
    lgaId?: string;
  };
  try {
    input = (await request.json()) as typeof input;
  } catch {
    return Response.json({ code: "validation_failed", message: "Valid JSON is required." }, { status: 400 });
  }
  const items = (input.items ?? []).map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    quantity: item.quantity,
  }));
  if (items.some((item) => !item.productId || !item.variantId || !item.quantity)) {
    return Response.json(
      { code: "validation_failed", message: "Each item needs a product, option and quantity." },
      { status: 400 },
    );
  }
  try {
    const { mapped: liveCatalogue } = await fetchLiveMappedCatalogue();
    assertLiveCatalogueItems(liveCatalogue.products, items);
    const fulfilment =
      input.fulfilment === "delivery"
        ? {
            method: "delivery" as const,
            address: {
              recipientName: input.customer.name,
              phone: input.customer.phone,
              line1: input.address?.line1 ?? "",
              line2: input.address?.line2 ?? null,
              stateId: input.stateId,
              lgaId: input.lgaId ?? null,
              landmark: input.address?.landmark ?? null,
              instructions: input.notes?.trim() ? input.notes.trim().slice(0, 1000) : null,
            },
          }
        : {
            method: "collection" as const,
            collectionPointId: input.collectionPointId,
          };
    const quote = await requestBomiStorefront<QuoteResult>("/api/v1/storefront/quotes", {
      method: "POST",
      body: {
        items,
        fulfilment,
        customer: {
          fullName: input.customer.name,
          email: input.customer.email,
          phone: input.customer.phone,
        },
      },
    });
    const policies = await requestBomiStorefront<BomiPolicy[]>("/api/v1/storefront/policies");
    const consents = policies
      .filter((policy) => policy.policyType === "privacy" || policy.policyType === "terms")
      .map((policy) => ({
        policyVersionId: policy.id,
        consentType: policy.policyType,
        granted: true,
      }));
    if (!consents.some((consent) => consent.consentType === "privacy")) {
      return Response.json(
        { code: "policy_required", message: "A published privacy policy is required before checkout." },
        { status: 409 },
      );
    }
    const order = await requestBomiStorefront<OrderResult>("/api/v1/storefront/orders", {
      method: "POST",
      body: {
        quoteId: quote.id,
        paymentMethod: "not_required",
        customer: {
          fullName: input.customer.name,
          email: input.customer.email,
          phone: input.customer.phone,
        },
        consents,
      },
      idempotencyKey: crypto.randomUUID(),
    });
    if (order.guestAccessToken) {
      const jar = await cookies();
      jar.set("dsams_order_token", `${order.reference}:${order.guestAccessToken}`, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    const placedOrder: Order = {
      id: order.id,
      reference: order.reference,
      status: order.status,
      createdAt: order.placedAt,
      customer: input.customer,
      fulfilment: order.fulfilmentMethod,
      address: input.address,
      preferredTime: input.preferredTime,
      notes: input.notes,
      items: input.items.map((item, index) => ({
        ...item,
        lineTotal: order.lines[index]?.lineTotalMinor ?? item.unitPrice * item.quantity,
      })),
      subtotal: order.subtotalMinor,
      deliveryCharge: order.deliveryFeeMinor,
      total: order.totalMinor,
      currency: "NGN",
      estimatedTime: "The business will confirm timing after the order is received.",
    };
    return Response.json(placedOrder, { status: 201 });
  } catch (error) {
    if (error instanceof CatalogueUnavailableError) {
      return Response.json(
        {
          code: "catalogue_validation_unavailable",
          message:
            "We could not confirm current prices and availability. Please try again in a few minutes before placing your order.",
        },
        { status: 503 },
      );
    }
    if (error instanceof StaleCatalogueError) {
      return Response.json({ code: error.code, message: error.message }, { status: error.status });
    }
    if (error instanceof BomiStorefrontError) {
      return Response.json({ code: error.code, message: error.message }, { status: error.status });
    }
    return Response.json(
      { code: "upstream_unavailable", message: "The order could not be placed." },
      { status: 503 },
    );
  }
}
