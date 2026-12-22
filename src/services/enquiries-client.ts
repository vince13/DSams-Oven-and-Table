import type { CustomOrderEnquiry } from "@/types";
import type { CustomerEnquiryService } from "@/services/contracts";
import { ServiceError } from "@/services/contracts";
async function readError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => ({}))) as { message?: string };
  return payload.message ?? "Your enquiry could not be sent.";
}

export const websiteEnquiryService: CustomerEnquiryService = {
  async submitEnquiry(input, options) {
    const privacyNoticeVersion = options?.privacyNoticeVersion?.trim() || "website-privacy-published";
    const body = {
      type: input.type,
      fullName: input.customer.name,
      phone: input.customer.phone,
      email: input.customer.email ?? "",
      productSlug: input.productSlug ?? "",
      optionsText: input.optionsText ?? "",
      eventDate: input.eventDate ?? "",
      servings: input.servings ? Number(input.servings) : undefined,
      occasion: input.occasion ?? "",
      budget: input.budget ?? "",
      message: input.message,
      privacyConsent: true,
      privacyNoticeVersion,
    };
    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "idempotency-key": options?.idempotencyKey ?? crypto.randomUUID(),
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new ServiceError("SERVICE_UNAVAILABLE", await readError(response));
    }
    const payload = (await response.json()) as { reference?: string };
    if (!payload.reference || !/^ENQ-[A-F0-9]{10,16}$/.test(payload.reference)) {
      throw new ServiceError(
        "SERVICE_UNAVAILABLE",
        "The enquiry was not confirmed by the system.",
      );
    }
    return { reference: payload.reference };
  },
};