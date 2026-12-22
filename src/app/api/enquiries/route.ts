import { enquiryPrivacyNoticeVersion } from "@/lib/enquiry-consent";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError, requestBomiStorefront } from "@/services/bomi/client";

const TYPES = new Set([
  "custom-cake",
  "bulk-bread",
  "catering",
  "restaurant",
  "events",
  "general",
]);

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function publicFailure(error: BomiStorefrontError): { status: number; code: string; message: string } {
  if (error.status === 401 || error.status === 403 || error.status >= 500) {
    return {
      status: 503,
      code: "enquiry_unavailable",
      message: "Your enquiry could not be sent. Please try again or call us directly.",
    };
  }
  return { status: error.status, code: error.code, message: error.message };
}

export async function POST(request: Request) {
  if (!bomiStorefrontConfigured()) {
    return Response.json(
      {
        code: "enquiry_unavailable",
        message: "Enquiries cannot be received until the website is connected to BOMI.",
      },
      { status: 503 },
    );
  }

  const idempotencyKey = request.headers.get("idempotency-key")?.trim() ?? "";
  if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    return Response.json(
      { code: "idempotency_key_required", message: "A valid submission key is required." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ code: "validation_failed", message: "The enquiry could not be read." }, { status: 400 });
  }

  const record = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : {};
  const type = text(record.type);
  if (!TYPES.has(type)) {
    return Response.json({ code: "validation_failed", message: "Choose a valid enquiry type." }, { status: 400 });
  }
  if (record.privacyConsent !== true) {
    return Response.json(
      { code: "consent_required", message: "Please accept the privacy notice before sending your enquiry." },
      { status: 400 },
    );
  }

  const privacyNoticeVersion = text(record.privacyNoticeVersion) || (await enquiryPrivacyNoticeVersion());
  const servingsRaw = record.servings;
  const servings =
    servingsRaw === undefined || servingsRaw === null || servingsRaw === ""
      ? undefined
      : Number(servingsRaw);

  const payload = {
    type,
    fullName: text(record.fullName),
    phone: text(record.phone),
    email: text(record.email),
    productSlug: text(record.productSlug),
    optionsText: text(record.optionsText),
    eventDate: text(record.eventDate),
    servings: Number.isFinite(servings) ? servings : undefined,
    occasion: text(record.occasion),
    budget: text(record.budget),
    message: text(record.message),
    privacyConsent: true as const,
    privacyNoticeVersion,
  };

  try {
    const recorded = await requestBomiStorefront<{ reference: string; replayed?: boolean }>(
      "/api/v1/storefront/enquiries",
      {
        method: "POST",
        body: payload,
        idempotencyKey,
        timeoutMs: 45_000,
      },
    );
    if (!recorded.reference || !/^ENQ-[A-F0-9]{10,16}$/.test(recorded.reference)) {
      return Response.json(
        { code: "enquiry_not_recorded", message: "The enquiry was not confirmed by the system." },
        { status: 503 },
      );
    }
    return Response.json(
      { reference: recorded.reference, replayed: Boolean(recorded.replayed) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof BomiStorefrontError) {
      const mapped = publicFailure(error);
      return Response.json({ code: mapped.code, message: mapped.message }, { status: mapped.status });
    }
    return Response.json(
      {
        code: "enquiry_unavailable",
        message: "Your enquiry could not be sent. Please try again or call us directly.",
      },
      { status: 503 },
    );
  }
}