import { CAREERS_PRIVACY_NOTICE_VERSION } from "@/lib/careers-privacy";
import { ownerTestCookiePresent } from "@/lib/careers-owner-test";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError, requestBomiStorefront } from "@/services/bomi/client";

const CV_MAX_BYTES = 5 * 1024 * 1024;
const CV_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

function detectCvContentType(bytes: Uint8Array): string | null {
  if (bytes.length >= 4 && String.fromCharCode(...bytes.subarray(0, 4)) === "%PDF") {
    return "application/pdf";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0
  ) {
    return "application/msword";
  }
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  return null;
}

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function publicApplicationFailure(error: BomiStorefrontError): {
  status: number;
  code: string;
  message: string;
} {
  const leakedRoute =
    /^Cannot (GET|POST|PUT|PATCH|DELETE) /i.test(error.message) ||
    (error.status === 404 && error.code === "not_found");
  if (leakedRoute || error.status === 401 || error.status === 403 || error.status >= 500) {
    return {
      status: 503,
      code: "recruitment_unavailable",
      message:
        "The application could not be submitted. Please try again. Your details have not been recorded.",
    };
  }
  return { status: error.status, code: error.code, message: error.message };
}

export async function POST(request: Request) {
  if (!bomiStorefrontConfigured()) {
    return Response.json(
      {
        code: "recruitment_unavailable",
        message: "Applications cannot be received until recruitment intake is available.",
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

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json(
      { code: "validation_failed", message: "The application could not be read." },
      { status: 400 },
    );
  }

  const currentRole = text(form, "currentRole");
  const portfolioUrl = text(form, "portfolioUrl");
  const testIntake = text(form, "testIntake") === "true";
  const payload = {
    openingSlug: text(form, "roleSlug"),
    fullName: text(form, "fullName"),
    email: text(form, "email"),
    phone: text(form, "phone"),
    location: text(form, "location"),
    experience: text(form, "experience"),
    availability: text(form, "availability"),
    ...(currentRole ? { currentRole } : {}),
    ...(portfolioUrl ? { portfolioUrl } : {}),
    message: text(form, "message"),
    consent: text(form, "consent") === "true",
    privacyNoticeVersion: text(form, "privacyNoticeVersion") || CAREERS_PRIVACY_NOTICE_VERSION,
    ...(testIntake ? { testIntake: true as const } : {}),
  };

  if (testIntake && !(await ownerTestCookiePresent())) {
    return Response.json(
      {
        code: "recruitment_unavailable",
        message: "The application could not be submitted. Please try again. Your details have not been recorded.",
      },
      { status: 503 },
    );
  }

  if (!payload.consent) {
    return Response.json(
      { code: "consent_required", message: "Applicant consent is required before an application can be received." },
      { status: 400 },
    );
  }
  if (payload.privacyNoticeVersion !== CAREERS_PRIVACY_NOTICE_VERSION) {
    return Response.json(
      { code: "privacy_notice_mismatch", message: "Please review the current applicant privacy notice and try again." },
      { status: 400 },
    );
  }

  const cv = form.get("cv");
  let cvUpload:
    | { fileName: string; contentType: string; contentBase64: string }
    | undefined;
  if (testIntake && (!(cv instanceof File) || cv.size === 0)) {
    return Response.json(
      { code: "cv_invalid", message: "Upload a PDF, DOC or DOCX CV of 5 MB or smaller." },
      { status: 400 },
    );
  }
  if (cv instanceof File && cv.size > 0) {
    if (!CV_TYPES.has(cv.type) || cv.size > CV_MAX_BYTES) {
      return Response.json(
        { code: "cv_invalid", message: "Upload a PDF, DOC or DOCX CV of 5 MB or smaller." },
        { status: 400 },
      );
    }
    const bytes = new Uint8Array(await cv.arrayBuffer());
    const detected = detectCvContentType(bytes);
    if (!detected || detected !== cv.type) {
      return Response.json(
        { code: "cv_invalid", message: "The CV file content does not match the declared type." },
        { status: 400 },
      );
    }
    cvUpload = {
      fileName: cv.name.slice(0, 180) || "cv",
      contentType: cv.type,
      contentBase64: Buffer.from(bytes).toString("base64"),
    };
  }

  try {
    const recorded = await requestBomiStorefront<{
      reference: string;
      replayed?: boolean;
    }>("/api/v1/storefront/recruitment/applications", {
      method: "POST",
      body: payload,
      idempotencyKey,
      timeoutMs: 45_000,
    });
    if (!recorded.reference) {
      return Response.json(
        { code: "application_not_recorded", message: "The application could not be recorded." },
        { status: 503 },
      );
    }

    let cvStored = false;
    if (cvUpload) {
      try {
        const stored = await requestBomiStorefront<{ stored?: boolean }>(
          `/api/v1/storefront/recruitment/applications/${recorded.reference}/documents`,
          {
            method: "POST",
            body: cvUpload,
            timeoutMs: 45_000,
          },
        );
        cvStored = Boolean(stored.stored);
        if (!cvStored) {
          return Response.json(
            {
              code: "cv_store_failed",
              message:
                "The application was recorded, but the CV could not be stored. Retry with the same details so the CV can be attached. Do not submit a second application.",
              reference: recorded.reference,
            },
            { status: 503 },
          );
        }
      } catch (error) {
        const mapped =
          error instanceof BomiStorefrontError ? publicApplicationFailure(error) : null;
        const message =
          mapped && mapped.status < 500
            ? mapped.message
            : "The CV could not be stored privately.";
        return Response.json(
          {
            code: "cv_store_failed",
            message: `The application was recorded as ${recorded.reference}, but the CV could not be stored. ${message} Retry the CV without creating a second application.`,
            reference: recorded.reference,
          },
          { status: 503 },
        );
      }
    }

    return Response.json(
      { reference: recorded.reference, cvStored, replayed: Boolean(recorded.replayed) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof BomiStorefrontError) {
      const mapped = publicApplicationFailure(error);
      return Response.json({ code: mapped.code, message: mapped.message }, { status: mapped.status });
    }
    return Response.json(
      {
        code: "upstream_unavailable",
        message:
          "The application could not be submitted. Please try again. Your details have not been recorded.",
      },
      { status: 503 },
    );
  }
}
