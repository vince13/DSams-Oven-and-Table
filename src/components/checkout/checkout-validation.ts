import type { Address, CartItem, CreateOrderInput, DeliveryOption, FulfilmentType } from "@/types";

export interface CheckoutFields {
  name: string;
  phone: string;
  email: string;
  line1: string;
  line2: string;
  area: string;
  city: string;
  state: string;
  landmark: string;
  timing: "soon" | "scheduled";
  scheduledTime: string;
  notes: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutFields | "fulfilment" | "acknowledgement" | "items", string>>;

export const emptyFields: CheckoutFields = {
  name: "", phone: "", email: "", line1: "", line2: "", area: "", city: "", state: "", landmark: "", timing: "soon", scheduledTime: "", notes: "",
};

export function validateCheckout(
  fields: CheckoutFields,
  fulfilment: FulfilmentType,
  options: DeliveryOption[],
  items: CartItem[],
  acknowledged: boolean,
  now = Date.now(),
  live = false,
): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (fields.name.trim().length < 2 || fields.name.trim().length > 100) {
    errors.name = live
      ? "Enter your name (2–100 characters)."
      : "Enter a fictitious guest name between 2 and 100 characters.";
  }
  if (!/^[+\d\s().-]+$/.test(fields.phone.trim()) || fields.phone.replace(/\D/g, "").length < 7 || fields.phone.replace(/\D/g, "").length > 15) {
    errors.phone = live
      ? "Enter a valid phone number with 7–15 digits."
      : "Enter a sample phone number with 7–15 digits, such as 00000000000.";
  }
  if (fields.email.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = live ? "Enter a valid email address." : "Enter a fictitious email, such as guest@example.test.";
  }
  if (!options.some((option) => option.id === fulfilment && Number.isFinite(option.charge) && option.charge >= 0)) {
    errors.fulfilment = "Choose an available collection or delivery option.";
  }
  if (fulfilment === "delivery") {
    const required: Array<[keyof CheckoutFields, string]> = [["line1", "street address"], ["area", "area"], ["city", "city"]];
    for (const [key, label] of required) {
      if (!fields[key].trim()) errors[key] = live ? `Enter your ${label} for delivery.` : `Enter a fictitious ${label} for delivery.`;
    }
    for (const key of ["line1", "line2", "area", "city", "state", "landmark"] as const) {
      if (fields[key].length > 200) errors[key] = "Keep this field to 200 characters or fewer.";
    }
  }
  if (fields.timing === "scheduled" && (!fields.scheduledTime || !Number.isFinite(new Date(fields.scheduledTime).getTime()) || new Date(fields.scheduledTime).getTime() <= now)) {
    errors.scheduledTime = "Choose a preferred date and time in the future. This does not reserve a slot.";
  }
  if (fields.notes.length > 1000) {
    errors.notes = live ? "Keep order notes to 1,000 characters or fewer." : "Keep demo order notes to 1,000 characters or fewer.";
  }
  if (!items.length) errors.items = "Your cart is empty. Add an item before continuing.";
  if (!live && !acknowledged) {
    errors.acknowledgement = "Confirm that all details are fictitious and this is a local demo only.";
  }
  return errors;
}

export function createOrderInput(
  fields: CheckoutFields,
  fulfilment: FulfilmentType,
  items: CartItem[],
  live = false,
): CreateOrderInput {
  const address: Address | undefined = fulfilment === "delivery" ? {
    line1: fields.line1.trim(), line2: fields.line2.trim() || undefined, area: fields.area.trim(), city: fields.city.trim(), state: fields.state.trim() || undefined, landmark: fields.landmark.trim() || undefined,
  } : undefined;
  return {
    customer: { name: fields.name.trim(), phone: fields.phone.trim(), email: fields.email.trim() },
    fulfilment, address,
    preferredTime:
      fields.timing === "scheduled"
        ? `${new Date(fields.scheduledTime).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })} (preference only)`
        : live
          ? "As soon as possible"
          : "As soon as possible (sample timing only)",
    notes: fields.notes.trim() || undefined,
    items: structuredClone(items),
  };
}
