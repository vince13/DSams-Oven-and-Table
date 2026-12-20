"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { CheckCircle2, X } from "lucide-react";
import { clientServices } from "@/services/client";
import type { Cart, CartItem, Product, SelectedVariation } from "@/types";
import { clampQuantity, createCartItem, defaultSelections } from "@/lib/cart-helpers";
const CART_STORAGE_WARNING = "Your cart is available in this tab only. Enable browser storage to keep it after a reload.";

interface CartContextValue {
  cart: Cart;
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  addToCart: (product: Product, selections?: SelectedVariation[], quantity?: number) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  removeUnresolvedItem: (key: string) => void;
  clearCart: () => void;
}

const emptyCart: Cart = {
  id: "demo-cart",
  items: [],
  unresolvedItems: [],
  currency: "NGN",
  updatedAt: new Date(0).toISOString(),
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState<{ name: string; lineId: string } | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [persistenceWarning, setPersistenceWarning] = useState<string | null>(null);
  const [expiryNotice, setExpiryNotice] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const hydratedRef = useRef(false);
  const loadFailedRef = useRef(false);
  const pendingChanges = useRef<Array<(current: Cart) => Cart>>([]);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const changeCart = useCallback((change: (current: Cart) => Cart) => {
    // Replay user intent over the restored cart instead of losing clicks made while loading.
    if (!hydratedRef.current) pendingChanges.current.push(change);
    setCart(change);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      let restored = emptyCart;
      let warning: string | null = null;
      let expired: string | null = null;
      try {
        restored = await clientServices.cart.loadCart();
        warning = clientServices.cart.getPersistenceWarning();
        expired = clientServices.cart.getExpiryNotice?.() ?? null;
      } catch (error) {
        loadFailedRef.current = true;
        warning =
          error instanceof Error && error.message.includes("catalogue")
            ? "Online ordering is not open yet. Your saved cart has been kept and will be restored when the approved catalogue can be loaded."
            : CART_STORAGE_WARNING;
      }
      if (!active) return;
      if (loadFailedRef.current) {
        setPersistenceWarning(warning);
        setCartError(null);
        setHydrated(true);
        return;
      }
      const next = pendingChanges.current.reduce((current, change) => change(current), restored);
      pendingChanges.current = [];
      hydratedRef.current = true;
      setCart(next);
      setPersistenceWarning(warning);
      setExpiryNotice(expired);
      setHydrated(true);
    }

    void hydrate();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated || loadFailedRef.current) return;
    let active = true;
    // Serialize saves and ignore obsolete completions, including during Strict Mode cleanup.
    saveQueue.current = saveQueue.current.catch(() => {}).then(async () => {
      if (!active) return;
      try {
        await clientServices.cart.persistCart(cart);
        if (active) setPersistenceWarning(clientServices.cart.getPersistenceWarning());
      } catch {
        if (active) setPersistenceWarning(CART_STORAGE_WARNING);
      }
    });
    return () => { active = false; };
  }, [cart, hydrated]);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );

  const showNotice = useCallback((name: string, lineId: string) => {
    setNotice({ name, lineId });
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }, []);

  const addToCart = useCallback(
    (product: Product, selections?: SelectedVariation[], quantity = 1) => {
      let item: CartItem;
      try {
        item = createCartItem(product, selections ?? defaultSelections(product), quantity);
      } catch (error) {
        setCartError(error instanceof Error ? error.message : "This item could not be added. Please try again.");
        return;
      }
      setCartError(null);
      const addedItem = item;
      changeCart((current) => {
        const existing = current.items.find((candidate) => candidate.lineId === addedItem.lineId);
        const items = existing
          ? current.items.map((candidate) =>
              candidate.lineId === addedItem.lineId
                ? { ...candidate, quantity: clampQuantity(candidate.quantity + addedItem.quantity) }
                : candidate,
            )
          : [...current.items, addedItem];
        return { ...current, items, updatedAt: new Date().toISOString() };
      });
      showNotice(addedItem.name, addedItem.lineId);
    },
    [changeCart, showNotice],
  );

  const updateQuantity = useCallback((lineId: string, quantity: number) => {
    let nextQuantity: number;
    try {
      nextQuantity = clampQuantity(quantity);
    } catch {
      setCartError("Choose a valid quantity between 1 and 99.");
      return;
    }
    setCartError(null);
    changeCart((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.lineId === lineId ? { ...item, quantity: nextQuantity } : item,
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, [changeCart]);

  const removeItem = useCallback((lineId: string) => {
    changeCart((current) => ({
      ...current,
      items: current.items.filter((item) => item.lineId !== lineId),
      updatedAt: new Date().toISOString(),
    }));
  }, [changeCart]);

  const removeUnresolvedItem = useCallback((key: string) => {
    changeCart((current) => ({
      ...current,
      unresolvedItems: (current.unresolvedItems ?? []).filter((item) => item.key !== key),
      updatedAt: new Date().toISOString(),
    }));
  }, [changeCart]);

  const clearCart = useCallback(() => {
    setExpiryNotice(null);
    setCartError(null);
    changeCart((current) => ({
      ...current,
      items: [],
      unresolvedItems: [],
      updatedAt: new Date().toISOString(),
    }));
  }, [changeCart]);

  const value = useMemo(() => {
    const itemCount =
      cart.items.reduce((sum, item) => sum + item.quantity, 0) +
      (cart.unresolvedItems ?? []).reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    return {
      cart,
      hydrated,
      itemCount,
      subtotal,
      addToCart,
      updateQuantity,
      removeItem,
      removeUnresolvedItem,
      clearCart,
    };
  }, [cart, hydrated, addToCart, updateQuantity, removeItem, removeUnresolvedItem, clearCart]);

  return (
    <CartContext.Provider value={value}>
      {(persistenceWarning || cartError || expiryNotice) && (
        <div role="status" aria-live="polite" className="relative z-[80] border-b border-cocoa/20 bg-honey px-4 py-3 text-center text-sm text-cocoa">
          {persistenceWarning && <p>{persistenceWarning}</p>}
          {cartError && <p>{cartError}</p>}
          {expiryNotice && (
            <p className="inline-flex flex-wrap items-center justify-center gap-3">
              <span>{expiryNotice}</span>
              <button
                type="button"
                onClick={() => setExpiryNotice(null)}
                className="underline underline-offset-4 hover:text-ember focus-visible:outline-2 focus-visible:outline-ember"
              >
                Dismiss
              </button>
            </p>
          )}
        </div>
      )}
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex justify-center sm:left-auto sm:right-6 sm:justify-end"
      >
        {notice && (
          <div className="animate-toast-in pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border border-cocoa/10 bg-cocoa px-4 py-3.5 text-white shadow-soft">
            <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-honey" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">Added to your order</p>
              <p className="mt-0.5 truncate text-sm text-white/70">{notice.name}</p>
              <Link
                href="/cart"
                className="mt-2 inline-flex text-xs font-semibold text-honey underline-offset-4 hover:underline"
              >
                View cart →
              </Link>
            </div>
            <button
              type="button"
              aria-label="Dismiss add-to-cart message"
              onClick={() => setNotice(null)}
              className="rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-honey"
            >
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
