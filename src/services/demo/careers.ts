import type { CareersCatalogue, JobPosition } from "@/types/careers";
import type { CareersService } from "@/services/contracts";

/**
 * Careers applications are no longer stored in the browser.
 * This adapter refuses demonstration submissions so the public website cannot
 * fall back to local-only recruitment.
 */
export const demoCareersService: CareersService = {
  async getCatalogue(): Promise<CareersCatalogue> {
    return {
      status: "unavailable",
      roles: [],
      message: "Published vacancies are served from BOMI, not from local demonstration data.",
      intakeEnabled: false,
      testIntakeEnabled: false,
    };
  },

  async listOpenRoles(): Promise<JobPosition[]> {
    return [];
  },

  async getRole() {
    return undefined;
  },

  async submitApplication() {
    throw new Error("Job applications must be submitted through the D Sams recruitment channel.");
  },
};
