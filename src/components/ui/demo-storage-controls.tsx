"use client";

import { useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DemoStorageControls({
  itemLabel,
  pluralLabel,
  savedCount,
  expiryNotice,
  onClear,
}: {
  itemLabel: string;
  pluralLabel: string;
  savedCount: number;
  expiryNotice: string | null;
  onClear: () => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [error, setError] = useState("");

  if (savedCount === 0 && !expiryNotice && !cleared && !error) return null;

  async function handleClear() {
    setError("");
    try {
      await onClear();
      setConfirming(false);
      setCleared(true);
    } catch {
      setError(
        `This browser blocked deleting saved demo ${pluralLabel}. Use your browser's site-data settings to remove them.`,
      );
    }
  }

  return (
    <aside
      aria-label={`Local demonstration ${pluralLabel} privacy controls`}
      className="mt-6 rounded-2xl border border-line bg-shell/50 p-4 text-xs leading-6 text-muted sm:p-5"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
        <div className="min-w-0 flex-1">
          {expiryNotice && (
            <p role="status" className="mb-2 rounded-xl border border-honey/50 bg-honey-light/25 px-3 py-2 text-cocoa">
              {expiryNotice}
            </p>
          )}
          {cleared && (
            <p role="status" className="font-semibold text-cocoa">
              Saved local demo {pluralLabel} deleted from this browser.
            </p>
          )}
          {savedCount > 0 && (
            <>
              <p className="text-cocoa">
                <strong>
                  {savedCount} saved local demo {savedCount === 1 ? itemLabel : pluralLabel}
                </strong>{" "}
                in this browser (kept for up to 7 days).
              </p>
              {!confirming ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-3 min-h-10 px-4 text-xs"
                  onClick={() => {
                    setCleared(false);
                    setConfirming(true);
                  }}
                >
                  <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                  Delete saved demo {pluralLabel}
                </Button>
              ) : (
                <div className="mt-3 rounded-xl border border-line bg-paper p-3">
                  <p className="font-semibold text-cocoa">
                    Delete all locally saved demo {pluralLabel} in this browser?
                  </p>
                  <p className="mt-1 text-muted">
                    This only removes local browser records; nothing was transmitted to D Sams.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      className="min-h-9 px-4 text-xs"
                      onClick={handleClear}
                    >
                      Yes, delete demo {pluralLabel}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      className="min-h-9 px-4 text-xs"
                      onClick={() => setConfirming(false)}
                    >
                      Keep them
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
          {error && (
            <p role="status" className="mt-2 font-medium text-error">
              {error}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
