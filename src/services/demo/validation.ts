import type { Address, Customer } from "@/types";

export function record(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Please provide valid ${label}.`);
  }
  return value as Record<string, unknown>;
}

export function text(value: unknown, label: string, min: number, max: number): string {
  if (typeof value !== "string" || value.trim().length < min || value.trim().length > max) {
    throw new Error(`${label} must contain ${min}–${max} characters.`);
  }
  return value.trim();
}

export function optionalText(value: unknown, label: string, max: number): string | undefined {
  if (value === undefined) return undefined;
  return text(value, label, 0, max) || undefined;
}

export function validateCustomer(value: unknown, requireEmail = true): Customer {
  const input = record(value, "customer details");
  const name = text(input.name, "Customer name", 2, 100);
  const phone = text(input.phone, "Phone number", 7, 40);
  const digits = phone.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    throw new Error("Enter a phone number with 7–15 digits.");
  }
  const email = text(input.email ?? "", "Email address", requireEmail ? 1 : 0, 254);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address, such as guest@example.test.");
  }
  return { name, phone, email };
}

export function validateAddress(value: unknown): Address {
  const input = record(value, "a delivery address");
  return {
    line1: text(input.line1, "Delivery street address", 1, 200),
    line2: optionalText(input.line2, "Additional address", 200),
    area: text(input.area, "Delivery area", 1, 200),
    city: text(input.city, "Delivery city", 1, 200),
    state: optionalText(input.state, "Delivery state", 200),
    landmark: optionalText(input.landmark, "Delivery landmark", 200),
  };
}
