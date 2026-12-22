import { careersPrivacyNoticeVersion } from "@/lib/careers-privacy";
import { ownerTestCookiePresent } from "@/lib/careers-owner-test";
import {
  CV_MAX_BYTES,
  CV_REQUIRED_MESSAGE,
  cvFileNameAllowed,
  detectCvContentType,
} from "@/lib/careers-cv";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { BomiStorefrontError, requestBomiStorefront } from "@/services/bomi/client";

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

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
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
  const noticeVersion = (await careersPrivacyNoticeVersion()).trim();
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
    privacyNoticeVersion: text(form, "privacyNoticeVersion") || noticeVersion,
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

  const cv = form.get("cv");
  if (!(cv instanceof File) || cv.size === 0) {
    return Response.json({ code: "cv_required", message: CV_REQUIRED_MESSAGE }, { status: 400 });
  }
  if (cv.size > CV_MAX_BYTES || !cvFileNameAllowed(cv.name)) {
    return Response.json({ code: "cv_invalid", message: CV_REQUIRED_MESSAGE }, { status: 400 });
  }

  const bytes = new Uint8Array(await cv.arrayBuffer());
  const detected = detectCvContentType(bytes, cv.name);
  if (!detected) {
    return Response.json(
      { code: "cv_invalid", message: "The CV file content does not match a PDF, DOC, or DOCX file." },
      { status: 400 },
    );
  }

  const cvUpload = {
    fileName: cv.name.slice(0, 180) || "cv",
    contentType: detected,
    contentBase64: Buffer.from(bytes).toString("base64"),
  };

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