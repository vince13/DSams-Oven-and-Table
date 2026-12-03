"use client";

import { Minus, Plus } from "lucide-react";

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}) {
  return (
    <div>
      <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted">
        {label}
      </span>
      <div className="inline-flex h-12 items-center rounded-full border border-cocoa/20 bg-white p-1">
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-shell disabled:cursor-not-allowed disabled:text-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <Minus aria-hidden className="h-4 w-4" />
        </button>
        <output
          aria-label={`${label}: ${value}`}
          aria-live="polite"
          className="min-w-9 text-center text-sm font-bold tabular-nums text-cocoa"
        >
          {value}
        </output>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-shell disabled:cursor-not-allowed disabled:text-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
        >
          <Plus aria-hidden className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
