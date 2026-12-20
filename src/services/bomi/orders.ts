import type { CreateOrderInput, Order } from "@/types";
import type { OrderService } from "@/services/contracts";
import { ServiceError } from "@/services/contracts";
import { demoOrderService } from "@/services/demo/orders";
import { storefrontIsConfigured, type StorefrontStatusPayload } from "@/lib/storefront-status";

async function connection(): Promise<"demo" | "configured"> {
  const response = await fetch("/api/storefront/status", { cache: "no-store" });
  if (!response.ok) {
    throw new ServiceError("SERVICE_UNAVAILABLE", "The storefront status could not be loaded.");
  }
  const payload = (await response.json().catch(() => ({}))) as StorefrontStatusPayload;
  return storefrontIsConfigured(payload) ? "configured" : "demo";
}

async function readError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => ({}))) as { message?: string };
  return payload.message ?? "The order could not be placed.";
}

export const websiteOrderService: OrderService = {
  async createOrder(input: CreateOrderInput): Promise<Order> {
    const mode = await connection();
    if (mode === "demo") return demoOrderService.createOrder(input);
    const response = await fetch("/api/storefront/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw new ServiceError("SERVICE_UNAVAILABLE", await readError(response));
    const order = (await response.json()) as Order;
    try {
      sessionStorage.setItem("dsams_last_order", JSON.stringify(order));
    } catch {
      // Confirmation can still load the guest order reference without this cache.
    }
    return order;
  },
  async getOrder(reference: string): Promise<Order | undefined> {
    const mode = await connection();
    if (mode === "configured") {
      try {
        const cached = sessionStorage.getItem("dsams_last_order");
        if (cached) {
          const parsed = JSON.parse(cached) as Order;
          if (parsed.reference === reference) return parsed;
        }
      } catch {
        // Fall through to the guest-order lookup.
      }
      const response = await fetch(`/api/storefront/orders/${encodeURIComponent(reference)}`, {
        cache: "no-store",
      });
      if (response.status === 404) return undefined;
      if (!response.ok) throw new ServiceError("SERVICE_UNAVAILABLE", await readError(response));
      return (await response.json()) as Order;
    }
    return demoOrderService.getOrder(reference);
  },
  countDemonstrationOrders: demoOrderService.countDemonstrationOrders,
  getExpiryNotice: demoOrderService.getExpiryNotice,
  async clearDemonstrationOrders() {
    return demoOrderService.clearDemonstrationOrders();
  },
};
