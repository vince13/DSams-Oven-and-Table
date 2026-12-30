import { cache } from "react";
import type { CareersCatalogue, JobDepartment, JobPosition } from "@/types/careers";
import { publicCompensationLabel } from "@/lib/careers-compensation";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { requestBomiStorefront } from "@/services/bomi/client";

type PublishedOpening = {
  slug: string;
  title: string;
  department: string;
  employmentType: string | null;
  workPattern: string | null;
  location: string | null;
  summary: string;
  description: string | null;
  aboutRole: string | null;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  reportsTo: string | null;
  openings: number;
  salaryLabel?: string | null;
  skills?: string[];
  experienceRequirements?: string[];
  applicationDeadline?: string | null;
  publishedAt?: string | null;
};

type RecruitmentStatus = {
  intakeEnabled?: boolean;
  testIntakeEnabled?: boolean;
  publishedCount?: number;
};

const UNAVAILABLE =
  "Published vacancies could not be loaded. Please try again later.";

function asList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
}

function mapOpening(opening: PublishedOpening): JobPosition {
  return {
    id: opening.slug,
    slug: opening.slug,
    title: opening.title,
    department: (opening.department || "Operations") as JobDepartment,
    employmentType: opening.employmentType ?? "",
    workPattern: opening.workPattern ?? "",
    location: opening.location ?? "",
    summary: opening.summary,
    aboutRole: opening.aboutRole || opening.description || opening.summary,
    responsibilities: asList(opening.responsibilities),
    requirements: asList(opening.requirements),
    niceToHave: asList(opening.niceToHave),
    reportsTo: opening.reportsTo ?? "",
    openings: opening.openings,
    salaryLabel: publicCompensationLabel(opening.salaryLabel),
    skills: asList(opening.skills),
    experienceRequirements: asList(opening.experienceRequirements),
    applyBy: opening.applicationDeadline ?? undefined,
    publishedAt: opening.publishedAt ?? undefined,
  };
}

export async function getPublishedCareersCatalogue(): Promise<CareersCatalogue> {
  if (!bomiStorefrontConfigured()) {
    return {
      status: "unavailable",
      roles: [],
      message: "Recruitment applications are not open on this website yet.",
      intakeEnabled: false,
      testIntakeEnabled: false,
    };
  }
  try {
    const [openings, status] = await Promise.all([
      requestBomiStorefront<PublishedOpening[]>("/api/v1/storefront/recruitment/openings", {
        timeoutMs: 12_000,
      }),
      requestBomiStorefront<RecruitmentStatus>("/api/v1/storefront/recruitment/status", {
        timeoutMs: 12_000,
      }).catch(() => ({ intakeEnabled: false, testIntakeEnabled: false })),
    ]);
    return {
      status: "ready",
      roles: openings.map(mapOpening),
      message: openings.length === 0 ? "There are currently no published vacancies." : null,
      intakeEnabled: status.intakeEnabled === true,
      testIntakeEnabled: status.testIntakeEnabled === true,
    };
  } catch {
    return {
      status: "unavailable",
      roles: [],
      message: UNAVAILABLE,
      intakeEnabled: false,
      testIntakeEnabled: false,
    };
  }
}

export async function getPublishedCareerRole(slug: string): Promise<JobPosition | undefined> {
  const catalogue = await getPublishedCareersCatalogue();
  if (catalogue.status !== "ready") {
    throw new Error(catalogue.message ?? UNAVAILABLE);
  }
  return catalogue.roles.find((role) => role.slug === slug);
}

export const bomiCareersReadService = {
  async getCatalogue() {
    return getPublishedCareersCatalogue();
  },
  async listOpenRoles() {
    return (await getPublishedCareersCatalogue()).roles;
  },
  async getRole(slug: string) {
    return getPublishedCareerRole(slug);
  },
};

export const loadPublishedCareerRole = cache(async (slug: string) =>
  getPublishedCareerRole(slug),
);

export const loadPublishedCareersCatalogue = cache(getPublishedCareersCatalogue);
