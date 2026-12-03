import type { CreateOrderInput, Order } from "@/types";
import type { OrderService } from "@/services/contracts";
import { demoProducts } from "@/data/products";
import { demoBusinessInfo } from "@/data/business";
import { rebuildCartItems } from "@/lib/cart-helpers";
import {
  clearLocalRecords,
  createDemoReference,
  DEMO_EXPIRY_NOTICE,
  demoExpiryIso,
  isExpiredRecord,
  readLocalRecords,
  writeLocalRecords,
} from "@/services/demo/storage";
import { optionalText, record, text, validateAddress, validateCustomer } from "@/services/demo/validation";

const ORDER_KEY = "dsams-demo-orders";
let lastExpiryNotice: string | null = null;

type OrderDetails = Omit<Order, "id" | "reference" | "status" | "createdAt" | "expiresAt">;

function rebuildOrder(input: unknown): OrderDetails {
  const value = record(input, "order details");
  const customer = validateCustomer(value.customer);
  if (value.fulfilment !== "collection" && value.fulfilment !== "delivery") {
    throw new Error("Choose collection or delivery.");
  }
  const deliveryOption = demoBusinessInfo.deliveryOptions.find((option) => option.id === value.fulfilment);
  if (!deliveryOption || !Number.isSafeInteger(deliveryOption.charge) || deliveryOption.charge < 0) {
    throw new Error("This fulfilment option is unavailable. Please choose another option.");
  }
  const address = value.fulfilment === "delivery" ? validateAddress(value.address) : undefined;
  const preferredTime = text(value.preferredTime, "Preferred time", 1, 200);
  const notes = optionalText(value.notes, "Order notes", 1000);
  const items = rebuildCartItems(value.items, demoProducts, true).map((item) => ({
    ...item,
    lineTotal: item.unitPrice * item.quantity,
  }));
  if (!items.length) throw new Error("Your cart is empty. Add an available product before placing a demo order.");
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const total = subtotal + deliveryOption.charge;
  if (!Number.isSafeInteger(total)) throw new Error("The order total is invalid. Please review your cart.");
  return {
    customer,
    fulfilment: value.fulfilment,
    address,
    preferredTime,
    notes,
    items,
    subtotal,
    deliveryCharge: deliveryOption.charge,
    total,
    currency: "NGN",
    estimatedTime: deliveryOption.estimatedTime,
  };
}

function restoreOrder(input: unknown): { order?: Order; expired: boolean } {
  try {
    const value = record(input, "saved order");
    const id = text(value.id, "Order ID", 1, 150);
    const reference = text(value.reference, "Order reference", 1, 100);
    const createdAt = text(value.createdAt, "Order creation time", 1, 100);
    if (value.status !== "demonstration" || !reference.startsWith("DS-DEMO-") ||
        !Number.isFinite(Date.parse(createdAt))) return { expired: false };
    if (isExpiredRecord(value.expiresAt)) return { expired: true };
    const expiresAt = typeof value.expiresAt === "string" && Number.isFinite(Date.parse(value.expiresAt))
      ? value.expiresAt
      : undefined;
    // Local demo receipts are untrusted too: never display arbitrary persisted prices or item data.
    return {
      order: { ...rebuildOrder(value), id, reference, status: "demonstration", createdAt, ...(expiresAt ? { expiresAt } : {}) },
      expired: false,
    };
  } catch {
    return { expired: false };
  }
}

function readOrders(): Order[] {
  let sawExpired = false;
  const orders = readLocalRecords(ORDER_KEY).flatMap((value) => {
    const restored = restoreOrder(value);
    if (restored.expired) sawExpired = true;
    return restored.order ? [restored.order] : [];
  });
  if (sawExpired) {
    lastExpiryNotice = DEMO_EXPIRY_NOTICE;
    if (orders.length > 0) writeLocalRecords(ORDER_KEY, orders);
    else clearLocalRecords(ORDER_KEY);
  }
  return orders;
}

export const demoOrderService: OrderService = {
  async createOrder(input: CreateOrderInput): Promise<Order> {
    const details = rebuildOrder(input);
    const existing = readOrders();
    const reference = createDemoReference("DS-DEMO");
    if (existing.some((order) => order.reference === reference)) {
      throw new Error("Could not create a unique demo reference. Please try again; your cart has not been cleared.");
    }
    const order: Order = {
      ...details,
      id: `demo-order-${reference.slice("DS-DEMO-".length)}`,
      reference,
      status: "demonstration",
      createdAt: new Date().toISOString(),
      expiresAt: demoExpiryIso(),
    };
    // Resolve only after storage succeeds. The adapter never clears or otherwise changes the cart.
    writeLocalRecords(ORDER_KEY, [order, ...existing].slice(0, 20));
    lastExpiryNotice = null;
    return structuredClone(order);
  },

  async clearDemonstrationOrders() {
    clearLocalRecords(ORDER_KEY);
    lastExpiryNotice = null;
  },

  async countDemonstrationOrders() {
    if (typeof window === "undefined") return 0;
    try {
      return readOrders().length;
    } catch {
      return 0;
    }
  },

  getExpiryNotice() {
    return lastExpiryNotice;
  },

  async getOrder(reference) {
    if (typeof window === "undefined") return undefined;
    return readOrders().find((order) => order.reference === reference);
  },
};
