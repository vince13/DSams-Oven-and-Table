import { cookies } from "next/headers";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError, requestBomiStorefront } from "@/services/bomi/client";
import type { Order } from "@/types";

interface GuestOrder {
  reference: string;
  status: Order["status"];
  contactName: string;
  placedAt: string;
  subtotalMinor: number;
  deliveryFeeMinor: number;
  totalMinor: number;
  fulfilmentMethod: "delivery" | "collection";
  lines: Array<{
    productName: string;
    variantName: string;
    quantity: number;
    unitPriceMinor: number;
    lineTotalMinor: number;
  }>;
}

export async function GET(_request: Request, context: { params: Promise<{ reference: string }> }) {
  if (!bomiStorefrontConfigured()) {
    return Response.json(
      { code: "storefront_not_configured", message: "This website is not connected to BOMI yet." },
      { status: 503 },
    );
  }
  const { reference } = await context.params;
  const jar = await cookies();
  const cookie = jar.get("dsams_order_token")?.value ?? "";
  const [cookieReference, token] = cookie.split(":");
  if (!token || cookieReference !== reference) {
    return Response.json({ code: "order_not_found", message: "Order not found." }, { status: 404 });
  }
  try {
    const order = await requestBomiStorefront<GuestOrder>(
      `/api/v1/storefront/orders/${encodeURIComponent(reference)}`,
      { guestToken: token },
    );
    const mapped: Order = {
      id: order.reference,
      reference: order.reference,
      status: order.status,
      createdAt: order.placedAt,
      customer: { name: order.contactName, phone: "", email: "" },
      fulfilment: order.fulfilmentMethod,
      preferredTime: "Confirmed with the business",
      items: order.lines.map((line, index) => ({
        lineId: `${order.reference}-${index}`,
        productId: line.productName,
        slug: line.productName,
        name: line.variantName ? `${line.productName} · ${line.variantName}` : line.productName,
        kind: "restaurant",
        image: { src: "/images/bakery-table.jpg", alt: line.productName },
        quantity: line.quantity,
        unitPrice: line.unitPriceMinor,
        currency: "NGN",
        selectedVariations: [],
        lineTotal: line.lineTotalMinor,
      })),
      subtotal: order.subtotalMinor,
      deliveryCharge: order.deliveryFeeMinor,
      total: order.totalMinor,
      currency: "NGN",
      estimatedTime: "The business will confirm timing.",
    };
    return Response.json(mapped);
  } catch (error) {
    if (error instanceof BomiStorefrontError) {
      return Response.json({ code: error.code, message: error.message }, { status: error.status });
    }
    return Response.json({ code: "upstream_unavailable", message: "The order could not be loaded." }, { status: 503 });
  }
}
