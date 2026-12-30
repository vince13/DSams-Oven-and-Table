import type { CustomOrderEnquiry, EnquiryType } from "@/types";
import type { CustomerEnquiryService } from "@/services/contracts";
import {
  clearLocalRecords,
  createDemoReference,
  DEMO_EXPIRY_NOTICE,
  demoExpiryIso,
  isExpiredRecord,
  readLocalRecords,
  writeLocalRecords,
} from "@/services/demo/storage";
import { optionalText, record, text, validateCustomer } from "@/services/demo/validation";

const ENQUIRY_KEY = "dsams-demo-enquiries";
const TYPES: readonly EnquiryType[] = ["custom-cake", "bulk-bread", "catering", "restaurant", "events", "general"];
let lastExpiryNotice: string | null = null;

function validateEnquiry(input: unknown, checkFutureDate = true): Omit<CustomOrderEnquiry, "id" | "reference" | "createdAt" | "expiresAt"> {
  const value = record(input, "enquiry details");
  if (!TYPES.includes(value.type as EnquiryType)) throw new Error("Choose a valid enquiry type.");
  const customer = validateCustomer(value.customer, false);
  const message = text(value.message, "Enquiry message", 10, 4000);
  const eventDate = optionalText(value.eventDate, "Event date", 10);
  if (eventDate) {
    const date = new Date(`${eventDate}T12:00:00`);
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || !Number.isFinite(date.getTime()) ||
        date.getFullYear() !== Number(eventDate.slice(0, 4)) ||
        date.getMonth() + 1 !== Number(eventDate.slice(5, 7)) ||
        date.getDate() !== Number(eventDate.slice(8, 10)) ||
        (checkFutureDate && eventDate < today)) {
      throw new Error("Choose a real event date today or later. No date is reserved by this demo.");
    }
  }
  const servings = optionalText(value.servings, "Servings", 6);
  if (servings && (!/^\d+$/.test(servings) || Number(servings) < 1 || Number(servings) > 100000)) {
    throw new Error("Servings must be a whole number between 1 and 100,000.");
  }
  return {
    type: value.type as EnquiryType,
    customer,
    productSlug: optionalText(value.productSlug, "Product", 120),
    optionsText: optionalText(value.optionsText, "Options", 4000),
    message,
    eventDate,
    servings,
    occasion: optionalText(value.occasion, "Occasion", 100),
    budget: optionalText(value.budget, "Budget", 100),
  };
}

function restoreEnquiry(input: unknown): { enquiry?: CustomOrderEnquiry; expired: boolean } {
  try {
    const value = record(input, "saved enquiry");
    const reference = text(value.reference, "Enquiry reference", 1, 100);
    const id = text(value.id, "Enquiry ID", 1, 150);
    const createdAt = text(value.createdAt, "Enquiry creation time", 1, 100);
    if (!reference.startsWith("DS-ENQ-") || !Number.isFinite(Date.parse(createdAt))) return { expired: false };
    if (isExpiredRecord(value.expiresAt)) return { expired: true };
    const expiresAt = typeof value.expiresAt === "string" && Number.isFinite(Date.parse(value.expiresAt))
      ? value.expiresAt
      : undefined;
    return {
      enquiry: { ...validateEnquiry(value, false), reference, id, createdAt, ...(expiresAt ? { expiresAt } : {}) },
      expired: false,
    };
  } catch {
    return { expired: false };
  }
}

function readEnquiries(): CustomOrderEnquiry[] {
  let sawExpired = false;
  const enquiries = readLocalRecords(ENQUIRY_KEY).flatMap((value) => {
    const restored = restoreEnquiry(value);
    if (restored.expired) sawExpired = true;
    return restored.enquiry ? [restored.enquiry] : [];
  });
  if (sawExpired) {
    lastExpiryNotice = DEMO_EXPIRY_NOTICE;
    if (enquiries.length > 0) writeLocalRecords(ENQUIRY_KEY, enquiries);
    else clearLocalRecords(ENQUIRY_KEY);
  }
  return enquiries;
}

export const demoEnquiryService: CustomerEnquiryService = {
  async submitEnquiry(input) {
    const details = validateEnquiry(input);
    const existing = readEnquiries();
    const reference = createDemoReference("DS-ENQ");
    if (existing.some((enquiry) => enquiry.reference === reference)) {
      throw new Error("Could not create a unique enquiry reference. Please try again; your details have not been cleared.");
    }
    const enquiry: CustomOrderEnquiry = {
      ...details,
      id: `enquiry-${reference.slice("DS-ENQ-".length)}`,
      reference,
      createdAt: new Date().toISOString(),
      expiresAt: demoExpiryIso(),
    };
    writeLocalRecords(ENQUIRY_KEY, [enquiry, ...existing].slice(0, 30));
    lastExpiryNotice = null;
    return { reference };
  },

  async countDemonstrationEnquiries() {
    if (typeof window === "undefined") return 0;
    try {
      return readEnquiries().length;
    } catch {
      return 0;
    }
  },

  getExpiryNotice() {
    return lastExpiryNotice;
  },

  async clearDemonstrationEnquiries() {
    clearLocalRecords(ENQUIRY_KEY);
    lastExpiryNotice = null;
  },
};
