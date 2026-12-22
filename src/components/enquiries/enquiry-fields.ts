import type { EnquiryType, Product } from "@/types";

export const enquiryTypes: { value: EnquiryType; label: string; hint: string }[] = [
  { value: "custom-cake", label: "Custom cake", hint: "A celebration cake, flavours or a design idea." },
  { value: "bulk-bread", label: "Bulk bread", hint: "Larger quantities, preferred loaves or a regular supply." },
  { value: "catering", label: "Catering", hint: "Food for a gathering, with an estimated headcount." },
  { value: "restaurant", label: "Restaurant", hint: "A menu question or dining enquiry; not a reservation." },
  { value: "events", label: "Events", hint: "An occasion you would like to plan around food." },
  { value: "general", label: "Something else", hint: "A question that does not quite fit the other categories." },
];

export type EnquiryProduct = Pick<Product, "id" | "slug" | "name">;
export type EnquiryQuery = Record<string, string | string[] | undefined>;
export interface EnquiryFields {
  type: EnquiryType;
  product: string;
  options: string;
  name: string;
  phone: string;
  email: string;
  eventDate: string;
  servings: string;
  occasion: string;
  budget: string;
  message: string;
  privacyConsent: boolean;
}
export type EnquiryErrors = Partial<Record<keyof EnquiryFields, string>>;

export const fieldLabels: Record<keyof EnquiryFields, string> = {
  type: "Enquiry type",
  product: "Product",
  options: "Preferred options",
  name: "Your name",
  phone: "Phone number",
  email: "Email address",
  eventDate: "Preferred date",
  servings: "Servings / guests",
  occasion: "Occasion",
  budget: "Indicative budget",
  message: "Your message",
  privacyConsent: "Privacy notice",
};

export function emptyEnquiryFields(type: EnquiryType = "general"): EnquiryFields {
  return {
    type,
    product: "",
    options: "",
    name: "",
    phone: "",
    email: "",
    eventDate: "",
    servings: "",
    occasion: "",
    budget: "",
    message: "",
    privacyConsent: false,
  };
}

function first(value: EnquiryQuery[string]): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function optionPrefill(value: EnquiryQuery[string]): string {
  const raw = (Array.isArray(value) ? value.join("; ") : value ?? "").slice(0, 4000);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item: unknown) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object" && "optionName" in item && typeof item.optionName === "string") {
            const group =
              "variationName" in item && typeof item.variationName === "string"
                ? `${item.variationName}: `
                : "";
            return `${group}${item.optionName}`;
          }
          return JSON.stringify(item);
        })
        .join("; ")
        .slice(0, 500);
    }
    if (parsed && typeof parsed === "object") {
      return Object.entries(parsed)
        .map(([key, choice]) => `${key}: ${typeof choice === "string" ? choice : JSON.stringify(choice)}`)
        .join("; ")
        .slice(0, 500);
    }
  } catch {
    /* plain text */
  }
  return raw.slice(0, 500);
}

export function getEnquiryPrefill(query: EnquiryQuery, products: EnquiryProduct[]) {
  const rawType = first(query.type);
  const type = enquiryTypes.find((item) => item.value === rawType)?.value ?? "general";
  const rawProduct = first(query.product);
  const product = products.find((item) => item.slug === rawProduct || item.id === rawProduct);
  const notices: string[] = [];
  if (rawType && rawType !== type) {
    notices.push("The linked enquiry type was not recognised. Please choose a type below.");
  }
  if (rawProduct && !product) {
    notices.push("The linked product was not found. Please choose a product or describe it in your message.");
  }
  if (optionPrefill(query.options)) {
    notices.push("Preferred options were copied from your link. Please review them before you send.");
  }
  return {
    initialValues: {
      ...emptyEnquiryFields(type),
      product: product?.slug ?? "",
      options: optionPrefill(query.options),
    },
    notices,
  };
}

export function localDateToday(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function validateEnquiry(fields: EnquiryFields, today = localDateToday()): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!enquiryTypes.some((item) => item.value === fields.type)) errors.type = "Choose an enquiry type.";
  if (fields.name.trim().length < 2 || fields.name.trim().length > 100) {
    errors.name = "Enter your name (2–100 characters).";
  }
  const phoneDigits = fields.phone.replace(/\D/g, "");
  if (
    !/^[+\d\s().-]+$/.test(fields.phone.trim()) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    fields.phone.length > 40
  ) {
    errors.phone = "Enter a valid phone number with 7–15 digits.";
  }
  if (
    fields.email.trim() &&
    (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()) || fields.email.trim().length > 254)
  ) {
    errors.email = "Enter a valid email address or leave it blank.";
  }
  if (fields.eventDate) {
    const date = new Date(`${fields.eventDate}T12:00:00`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(fields.eventDate) ||
      Number.isNaN(date.getTime()) ||
      localDateToday(date) !== fields.eventDate ||
      fields.eventDate < today
    ) {
      errors.eventDate = "Choose a valid date today or later. This does not reserve a date.";
    }
  }
  if (
    fields.servings &&
    (!/^\d+$/.test(fields.servings) || Number(fields.servings) < 1 || Number(fields.servings) > 100000)
  ) {
    errors.servings = "Enter a whole number between 1 and 100,000, or leave it blank.";
  }
  if (fields.options.length > 500) errors.options = "Keep preferred options within 500 characters.";
  if (fields.occasion.length > 100) errors.occasion = "Keep the occasion within 100 characters.";
  if (fields.budget.length > 100) errors.budget = "Keep the budget within 100 characters.";
  if (fields.message.trim().length < 10 || fields.message.trim().length > 3000) {
    errors.message = "Write your message in 10–3,000 characters.";
  }
  if (!fields.privacyConsent) {
    errors.privacyConsent = "Please confirm you have read the privacy notice.";
  }
  return errors;
}