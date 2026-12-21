import type { JobApplication } from "@/types/careers";
import type { CareersApplicationService } from "@/services/contracts";
import { ServiceError } from "@/services/contracts";

async function readError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => ({}))) as { message?: string };
  return payload.message ?? "The application could not be submitted.";
}

export const websiteCareersService: CareersApplicationService = {
  async submitApplication(input: JobApplication, options?: { idempotencyKey?: string }) {
    const body = new FormData();
    body.set("roleSlug", input.roleSlug);
    body.set("fullName", input.fullName);
    body.set("email", input.email);
    body.set("phone", input.phone);
    body.set("location", input.location);
    body.set("experience", input.experience);
    body.set("availability", input.availability);
    if (input.currentRole) body.set("currentRole", input.currentRole);
    if (input.portfolioUrl) body.set("portfolioUrl", input.portfolioUrl);
    body.set("message", input.message);
    body.set("consent", input.consent ? "true" : "false");
    body.set("privacyNoticeVersion", input.privacyNoticeVersion);
    if (input.testIntake) body.set("testIntake", "true");
    if (input.cv) body.set("cv", input.cv);

    const response = await fetch("/api/careers/applications", {
      method: "POST",
      headers: {
        "idempotency-key": options?.idempotencyKey ?? crypto.randomUUID(),
      },
      body,
    });
    if (!response.ok) {
      throw new ServiceError("SERVICE_UNAVAILABLE", await readError(response));
    }
    const payload = (await response.json()) as {
      reference?: string;
      cvStored?: boolean;
    };
    if (!payload.reference || !/^APP-[A-F0-9]{10,16}$/.test(payload.reference)) {
      throw new ServiceError(
        "SERVICE_UNAVAILABLE",
        "The application was not confirmed by the recruitment system.",
      );
    }
    return { reference: payload.reference, cvStored: Boolean(payload.cvStored) };
  },
};
