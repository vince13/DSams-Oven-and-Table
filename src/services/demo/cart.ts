import type { Cart } from "@/types";
import type { CartService } from "@/services/contracts";
import { demoProducts } from "@/data/products";
import { rebuildCartItems } from "@/lib/cart-helpers";

const ID_KEY = "dsams-demo-cart-id";
const ITEMS_KEY = "dsams-demo-cart-items";
const UPDATED_KEY = "dsams-demo-cart-updated-at";
export const CART_STORAGE_WARNING = "Your cart is available in this tab, but could not be saved in this browser. Enable browser storage or free up space, then change your cart to retry. Reloading or closing this tab may lose your changes.";

function emptyCart(): Cart {
  return { id: "demo-cart", items: [], currency: "NGN", updatedAt: new Date(0).toISOString() };
}

function validTimestamp(value: unknown): string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    ? new Date(value).toISOString()
    : new Date(0).toISOString();
}

export function createDemoCartService(): CartService {
  let memory: Cart | undefined;
  let warning: string | null = null;

  return {
    async loadCart() {
      // Once loaded, this adapter is authoritative for this tab, including failed saves.
      if (memory) return structuredClone(memory);
      if (typeof window === "undefined") return emptyCart();
      try {
        const storage = window.localStorage;
        const raw = storage.getItem(ITEMS_KEY);
        let items: Cart["items"] = [];
        try {
          items = raw ? rebuildCartItems(JSON.parse(raw), demoProducts) : [];
        } catch {
          warning = "The saved cart was unreadable and has been reset. You can add items again.";
        }
        const id = storage.getItem(ID_KEY);
        memory = {
          id: id?.trim() || "demo-cart",
          items,
          currency: "NGN",
          updatedAt: validTimestamp(storage.getItem(UPDATED_KEY)),
        };
      } catch {
        warning = CART_STORAGE_WARNING;
        memory = emptyCart();
      }
      return structuredClone(memory);
    },

    async persistCart(cart) {
      memory = {
        id: typeof cart.id === "string" && cart.id.trim() ? cart.id : "demo-cart",
        items: rebuildCartItems(cart.items, demoProducts),
        currency: "NGN",
        updatedAt: validTimestamp(cart.updatedAt),
      };
      try {
        if (typeof window === "undefined") throw new Error("Browser storage is unavailable.");
        const storage = window.localStorage;
        // Write the complete item snapshot first; the remaining keys are compatibility metadata.
        storage.setItem(ITEMS_KEY, JSON.stringify(memory.items));
        storage.setItem(ID_KEY, memory.id);
        storage.setItem(UPDATED_KEY, memory.updatedAt);
        warning = null;
      } catch {
        warning = CART_STORAGE_WARNING;
        throw new Error(CART_STORAGE_WARNING);
      }
    },

    getPersistenceWarning() {
      return warning;
    },
  };
}

export const demoCartService = createDemoCartService();
