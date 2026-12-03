import type { JobApplication, JobPosition } from "@/types/careers";
import type { CareersService } from "@/services/contracts";
import { getJobBySlug, jobPositions } from "@/data/careers";
import { createShortDemoReference, readLocalRecords, writeLocalRecords } from "@/services/demo/storage";
import { optionalText, record, text, validateCustomer } from "@/services/demo/validation";

const APPLICATIONS_KEY = "dsams-demo-job-applications";

function validatePortfolioUrl(value: unknown): string | undefined {
  const urlText = optionalText(value, "CV or portfolio link", 500);
  if (!urlText) return undefined;
  try {
    const parsed = new URL(urlText);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error("Enter a full link beginning with https:// or http://.");
    }
    return parsed.toString();
  } catch {
    throw new Error("Enter a full link beginning with https:// or http://.");
  }
}

function validateApplication(
  input: unknown,
): Omit<JobApplication, "id" | "reference" | "status" | "createdAt"> {
  const value = record(input, "job application");
  const roleSlug = text(value.roleSlug, "Role", 1, 100);
  const role = getJobBySlug(roleSlug);
  if (!role) {
    throw new Error("Choose an open role from the list.");
  }
  const customer = validateCustomer(
    { name: value.fullName, phone: value.phone, email: value.email },
    true,
  );
  const location = text(value.location, "Location", 2, 120);
  const experience = text(value.experience, "Relevant experience", 1, 100);
  const availability = text(value.availability, "Availability", 1, 100);
  const currentRole = optionalText(value.currentRole, "Current or most recent role", 120);
  const portfolioUrl = validatePortfolioUrl(value.portfolioUrl);
  const message = text(value.message, "Application message", 30, 3000);
  if (value.declaration !== true) {
    throw new Error("Please confirm that you understand this is a demonstration.");
  }

  return {
    roleSlug: role.slug,
    roleTitle: role.title,
    fullName: customer.name,
    email: customer.email,
    phone: customer.phone,
    location,
    experience,
    availability,
    currentRole,
    portfolioUrl,
    message,
    declaration: true,
  };
}

function restoreApplication(input: unknown): JobApplication | undefined {
  try {
    const value = record(input, "saved job application");
    const reference = text(value.reference, "Application reference", 1, 100);
    const id = text(value.id, "Application ID", 1, 150);
    const createdAt = text(value.createdAt, "Application creation time", 1, 100);
    if (
      !reference.startsWith("DS-JOB-") ||
      value.status !== "demonstration" ||
      !Number.isFinite(Date.parse(createdAt))
    ) {
      return undefined;
    }
    return {
      ...validateApplication(value),
      id,
      reference,
      status: "demonstration",
      createdAt,
    };
  } catch {
    return undefined;
  }
}

export const demoCareersService: CareersService = {
  async listOpenRoles(): Promise<JobPosition[]> {
    return structuredClone(jobPositions);
  },

  async getRole(slug) {
    const role = getJobBySlug(slug);
    return role ? structuredClone(role) : undefined;
  },

  async submitApplication(input) {
    const details = validateApplication(input);
    const existing = readLocalRecords(APPLICATIONS_KEY).flatMap((item) => {
      const restored = restoreApplication(item);
      return restored ? [restored] : [];
    });
    const reference = createShortDemoReference("DS-JOB");
    if (existing.some((item) => item.reference === reference)) {
      throw new Error(
        "Could not create a unique application reference. Please try again; your details have not been cleared.",
      );
    }

    const application: JobApplication = {
      ...details,
      id: `job-application-${reference.slice("DS-JOB-".length)}`,
      reference,
      status: "demonstration",
      createdAt: new Date().toISOString(),
    };

    writeLocalRecords(APPLICATIONS_KEY, [application, ...existing].slice(0, 20));
    return { reference };
  },
};
