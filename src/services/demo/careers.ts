import type { JobApplication, JobPosition } from "@/types/careers";
import type { CareersService } from "@/services/contracts";
import { getJobBySlug, jobPositions } from "@/data/careers";
import {
  clearLocalRecords,
  createShortDemoReference,
  DEMO_EXPIRY_NOTICE,
  demoExpiryIso,
  isExpiredRecord,
  readLocalRecords,
  writeLocalRecords,
} from "@/services/demo/storage";
import { optionalText, record, text, validateCustomer } from "@/services/demo/validation";

const APPLICATIONS_KEY = "dsams-demo-job-applications";
let lastExpiryNotice: string | null = null;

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
): Omit<JobApplication, "id" | "reference" | "status" | "createdAt" | "expiresAt"> {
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

function restoreApplication(input: unknown): { application?: JobApplication; expired: boolean } {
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
      return { expired: false };
    }
    if (isExpiredRecord(value.expiresAt)) return { expired: true };
    const expiresAt = typeof value.expiresAt === "string" && Number.isFinite(Date.parse(value.expiresAt))
      ? value.expiresAt
      : undefined;
    return {
      application: {
        ...validateApplication(value),
        id,
        reference,
        status: "demonstration",
        createdAt,
        ...(expiresAt ? { expiresAt } : {}),
      },
      expired: false,
    };
  } catch {
    return { expired: false };
  }
}

function readApplications(): JobApplication[] {
  let sawExpired = false;
  const applications = readLocalRecords(APPLICATIONS_KEY).flatMap((item) => {
    const restored = restoreApplication(item);
    if (restored.expired) sawExpired = true;
    return restored.application ? [restored.application] : [];
  });
  if (sawExpired) {
    lastExpiryNotice = DEMO_EXPIRY_NOTICE;
    if (applications.length > 0) writeLocalRecords(APPLICATIONS_KEY, applications);
    else clearLocalRecords(APPLICATIONS_KEY);
  }
  return applications;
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
    const existing = readApplications();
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
      expiresAt: demoExpiryIso(),
    };

    writeLocalRecords(APPLICATIONS_KEY, [application, ...existing].slice(0, 20));
    lastExpiryNotice = null;
    return { reference };
  },

  async countDemonstrationApplications() {
    if (typeof window === "undefined") return 0;
    try {
      return readApplications().length;
    } catch {
      return 0;
    }
  },

  getExpiryNotice() {
    return lastExpiryNotice;
  },

  async clearDemonstrationApplications() {
    clearLocalRecords(APPLICATIONS_KEY);
    lastExpiryNotice = null;
  },
};
