"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { clientServices } from "@/services/client";

export function DemoDataResetPanel() {
  const { itemCount, clearCart } = useCart();
  const [counts, setCounts] = useState({ orders: 0, enquiries: 0, applications: 0 });
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    async function loadCounts() {
      const [orders, enquiries, applications] = await Promise.all([
        clientServices.orders.countDemonstrationOrders?.() ?? Promise.resolve(0),
        clientServices.enquiries.countDemonstrationEnquiries?.() ?? Promise.resolve(0),
        clientServices.careers.countDemonstrationApplications?.() ?? Promise.resolve(0),
      ]);
      if (active) {
        setCounts({ orders, enquiries, applications });
      }
    }
    void loadCounts();
    return () => {
      active = false;
    };
  }, []);

  const totalRecords = itemCount + counts.orders + counts.enquiries + counts.applications;

  async function clearAll() {
    setStatus("");
    try {
      clearCart();
      await Promise.all([
        clientServices.orders.clearDemonstrationOrders(),
        clientServices.enquiries.clearDemonstrationEnquiries?.(),
        clientServices.careers.clearDemonstrationApplications?.(),
      ]);
      setConfirming(false);
      setCounts({ orders: 0, enquiries: 0, applications: 0 });
      setStatus("All locally stored demonstration data in this browser has been cleared.");
    } catch {
      setStatus("This browser blocked clearing local storage. Use your browser’s site-data settings to clear it.");
    }
  }

  return (
    <section
      aria-labelledby="demo-storage-heading"
      className="mb-10 rounded-3xl border border-line bg-paper p-6 sm:p-8"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-ember" />
        <div className="min-w-0 flex-1">
          <h2 id="demo-storage-heading" className="font-display text-2xl text-cocoa">
            Current browser-only demonstration storage
          </h2>
          <p className="mt-2 text-sm leading-7 text-muted">
            In this preview, entries never leave your browser and automatically expire after 7 days. Currently stored on this device:{" "}
            <strong className="text-cocoa">
              {itemCount} cart {itemCount === 1 ? "item" : "items"}, {counts.orders} demo{" "}
              {counts.orders === 1 ? "order" : "orders"}, {counts.enquiries} demo{" "}
              {counts.enquiries === 1 ? "enquiry" : "enquiries"}, and {counts.applications} demo{" "}
              {counts.applications === 1 ? "application" : "applications"}
            </strong>
            .
          </p>

          {totalRecords > 0 && !confirming && (
            <Button
              type="button"
              variant="secondary"
              className="mt-4 text-xs"
              onClick={() => setConfirming(true)}
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
              Clear all local demo data
            </Button>
          )}

          {confirming && (
            <div className="mt-4 rounded-2xl border border-line bg-shell/50 p-4 text-sm">
              <p className="font-semibold text-cocoa">
                Remove your demo cart, orders, enquiries, and applications from this browser?
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button type="button" onClick={clearAll}>
                  Yes, clear all demo data
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setConfirming(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {status && (
            <p role="status" className="mt-4 text-sm font-medium text-cocoa">
              {status}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
