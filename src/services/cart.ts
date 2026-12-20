import type { Cart, Product } from "@/types";
import type { CartService } from "@/services/contracts";
import { demoProductCatalogue } from "@/services/demo/catalogue";
import { rebuildCartItems } from "@/lib/cart-helpers";
import { migrateSavedCart, type UnresolvedCartItem } from "@/lib/cart-migration";
import { storefrontIsConfigured, type StorefrontStatusPayload } from "@/lib/storefront-status";
import { CART_STORAGE_WARNING, CART_EXPIRY_NOTICE } from "@/services/demo/cart";
import { DEMO_RETENTION_DAYS, demoExpiryIso, isExpiredRecord } from "@/services/demo/storage";

const ID_KEY = "dsams-demo-cart-id";
const ITEMS_KEY = "dsams-demo-cart-items";
const UNRESOLVED_KEY = "dsams-demo-cart-unresolved";
const UPDATED_KEY = "dsams-demo-cart-updated-at";
const EXPIRES_KEY = "dsams-demo-cart-expires-at";

function emptyCart(): Cart {
  return {
    id: "demo-cart",
    items: [],
    unresolvedItems: [],
    currency: "NGN",
    updatedAt: new Date(0).toISOString(),
  };
}

function validTimestamp(value: unknown): string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    ? new Date(value).toISOString()
    : new Date(0).toISOString();
}

function removeKey(storage: Storage, key: string) {
  if (typeof storage.removeItem === "function") storage.removeItem(key);
  else storage.setItem(key, "");
}

function parseArray(raw: string | null): unknown[] {
  if (!raw) return [];
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) throw new Error("The cart items are invalid. Please rebuild your cart.");
  return parsed;
}

async function readStatus(): Promise<StorefrontStatusPayload> {
  const response = await fetch("/api/storefront/status", { cache: "no-store" });
  if (!response.ok) throw new Error("The storefront status could not be loaded.");
  return (await response.json()) as StorefrontStatusPayload;
}

async function loadCurrentCatalogue(): Promise<{ configured: boolean; products: readonly Product[] }> {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return { configured: false, products: await demoProductCatalogue.listProducts() };
  }
  const status = await readStatus();
  const configured = storefrontIsConfigured(status);
  const response = await fetch("/api/storefront/catalogue", { cache: "no-store" });
  if (!response.ok) {
    if (!configured) return { configured: false, products: await demoProductCatalogue.listProducts() };
    throw new Error("The current catalogue could not be loaded.");
  }
  const payload = (await response.json()) as { products?: Product[] };
  if (!Array.isArray(payload.products)) {
    if (!configured) return { configured: false, products: await demoProductCatalogue.listProducts() };
    throw new Error("The current catalogue could not be loaded.");
  }
  if (configured) return { configured: true, products: payload.products };
  return { configured: false, products: payload.products };
}

function restoreCart(
  rawItems: unknown[],
  rawUnresolved: unknown[],
  configured: boolean,
  products: readonly Product[],
): { items: Cart["items"]; unresolvedItems: UnresolvedCartItem[] } {
  if (!configured) {
    return { items: rebuildCartItems(rawItems, products), unresolvedItems: [] };
  }
  const savedUnresolved = rawUnresolved.flatMap((entry) => {
    if (entry && typeof entry === "object" && "saved" in entry) return [(entry as { saved: unknown }).saved];
    return [entry];
  });
  return migrateSavedCart([...rawItems, ...savedUnresolved], products);
}

/** Browser cart that reprices against the current demonstration or BOMI catalogue. */
export function createWebsiteCartService(): CartService {
  let memory: Cart | undefined;
  let warning: string | null = null;
  let expiryNotice: string | null = null;

  return {
    async loadCart() {
      if (memory) return structuredClone(memory);
      if (typeof window === "undefined") return emptyCart();
      try {
        const storage = window.localStorage;
        const rawExpires = storage.getItem(EXPIRES_KEY);
        const { configured, products } = await loadCurrentCatalogue();
        if (isExpiredRecord(rawExpires)) {
          try {
            const previous = restoreCart(
              parseArray(storage.getItem(ITEMS_KEY)),
              parseArray(storage.getItem(UNRESOLVED_KEY)),
              configured,
              products,
            );
            if (previous.items.length > 0 || previous.unresolvedItems.length > 0) {
              expiryNotice = configured
                ? `Your previous cart expired after ${DEMO_RETENTION_DAYS} days and was cleared.`
                : CART_EXPIRY_NOTICE;
            }
          } catch {
            expiryNotice = configured
              ? `Your previous cart expired after ${DEMO_RETENTION_DAYS} days and was cleared.`
              : CART_EXPIRY_NOTICE;
          }
          removeKey(storage, ITEMS_KEY);
          removeKey(storage, UNRESOLVED_KEY);
          removeKey(storage, ID_KEY);
          removeKey(storage, UPDATED_KEY);
          removeKey(storage, EXPIRES_KEY);
          memory = emptyCart();
          return structuredClone(memory);
        }
        let restored = { items: [] as Cart["items"], unresolvedItems: [] as UnresolvedCartItem[] };
        try {
          restored = restoreCart(
            parseArray(storage.getItem(ITEMS_KEY)),
            parseArray(storage.getItem(UNRESOLVED_KEY)),
            configured,
            products,
          );
        } catch {
          warning = "The saved cart was unreadable and has been reset. You can add items again.";
        }
        memory = {
          id: storage.getItem(ID_KEY)?.trim() || "demo-cart",
          items: restored.items,
          unresolvedItems: restored.unresolvedItems,
          currency: "NGN",
          updatedAt: validTimestamp(storage.getItem(UPDATED_KEY)),
        };
      } catch (error) {
        const catalogueClosed =
          error instanceof Error &&
          (error.message === "The current catalogue could not be loaded." ||
            error.message === "The storefront status could not be loaded.");
        if (catalogueClosed) {
          try {
            const storage = window.localStorage;
            const saved = [
              ...parseArray(storage.getItem(ITEMS_KEY)),
              ...parseArray(storage.getItem(UNRESOLVED_KEY)),
            ];
            const restored = migrateSavedCart(saved, []);
            memory = {
              id: storage.getItem(ID_KEY)?.trim() || "demo-cart",
              items: [],
              unresolvedItems: restored.unresolvedItems,
              currency: "NGN",
              updatedAt: validTimestamp(storage.getItem(UPDATED_KEY)),
            };
            warning = restored.unresolvedItems.length
              ? "Online ordering is not open yet. Your saved cart has been kept and will be restored when the approved catalogue can be loaded."
              : null;
          } catch {
            warning = null;
            memory = emptyCart();
          }
          return structuredClone(memory);
        }
        warning = CART_STORAGE_WARNING;
        memory = emptyCart();
      }
      return structuredClone(memory);
    },

    async persistCart(cart) {
      let configured = false;
      let products: readonly Product[] = [];
      try {
        ({ configured, products } = await loadCurrentCatalogue());
      } catch (error) {
        const catalogueClosed =
          error instanceof Error &&
          (error.message === "The current catalogue could not be loaded." ||
            error.message === "The storefront status could not be loaded.");
        if (!catalogueClosed) throw error;
        memory = {
          id: typeof cart.id === "string" && cart.id.trim() ? cart.id : "demo-cart",
          items: [],
          unresolvedItems: cart.unresolvedItems ?? [],
          currency: "NGN",
          updatedAt: validTimestamp(cart.updatedAt),
        };
        try {
          if (typeof window === "undefined") throw new Error("Browser storage is unavailable.");
          const storage = window.localStorage;
          storage.setItem(ITEMS_KEY, JSON.stringify(memory.items));
          storage.setItem(UNRESOLVED_KEY, JSON.stringify(memory.unresolvedItems ?? []));
          storage.setItem(ID_KEY, memory.id);
          storage.setItem(UPDATED_KEY, memory.updatedAt);
          warning = (memory.unresolvedItems?.length ?? 0) > 0
            ? "Online ordering is not open yet. Your saved cart has been kept and will be restored when the approved catalogue can be loaded."
            : null;
        } catch {
          warning = CART_STORAGE_WARNING;
          throw new Error(CART_STORAGE_WARNING);
        }
        return;
      }
      const restored = restoreCart(
        cart.items,
        (cart.unresolvedItems ?? []).map((item) => item.saved ?? item),
        configured,
        products,
      );
      memory = {
        id: typeof cart.id === "string" && cart.id.trim() ? cart.id : "demo-cart",
        items: restored.items,
        unresolvedItems: restored.unresolvedItems,
        currency: "NGN",
        updatedAt: validTimestamp(cart.updatedAt),
      };
      try {
        if (typeof window === "undefined") throw new Error("Browser storage is unavailable.");
        const storage = window.localStorage;
        storage.setItem(ITEMS_KEY, JSON.stringify(memory.items));
        storage.setItem(UNRESOLVED_KEY, JSON.stringify(memory.unresolvedItems ?? []));
        storage.setItem(ID_KEY, memory.id);
        storage.setItem(UPDATED_KEY, memory.updatedAt);
        if (memory.items.length > 0 || (memory.unresolvedItems?.length ?? 0) > 0) {
          storage.setItem(EXPIRES_KEY, demoExpiryIso());
          expiryNotice = null;
        } else {
          removeKey(storage, EXPIRES_KEY);
        }
        warning = null;
      } catch {
        warning = CART_STORAGE_WARNING;
        throw new Error(CART_STORAGE_WARNING);
      }
    },

    async clearCart() {
      memory = emptyCart();
      expiryNotice = null;
      try {
        if (typeof window === "undefined") throw new Error("Browser storage is unavailable.");
        const storage = window.localStorage;
        removeKey(storage, ITEMS_KEY);
        removeKey(storage, UNRESOLVED_KEY);
        removeKey(storage, ID_KEY);
        removeKey(storage, UPDATED_KEY);
        removeKey(storage, EXPIRES_KEY);
        warning = null;
      } catch {
        warning = CART_STORAGE_WARNING;
        throw new Error(CART_STORAGE_WARNING);
      }
    },

    getPersistenceWarning() {
      return warning;
    },

    getExpiryNotice() {
      return expiryNotice;
    },
  };
}

export const websiteCartService = createWebsiteCartService();
