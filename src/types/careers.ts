export type JobDepartment = "Bakery" | "Kitchen" | "Front of House" | "Operations" | string;

export interface JobPosition {
  id: string;
  slug: string;
  title: string;
  department: JobDepartment;
  employmentType: string;
  workPattern: string;
  location: string;
  summary: string;
  aboutRole: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  reportsTo: string;
  openings: number;
  applyBy?: string;
  salaryLabel?: string;
  skills?: string[];
  experienceRequirements?: string[];
  publishedAt?: string;
}

export type ApplicationStatus = "submitted";

export interface JobApplication {
  roleSlug: string;
  roleTitle: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  availability: string;
  currentRole?: string;
  portfolioUrl?: string;
  message: string;
  consent: boolean;
  privacyNoticeVersion: string;
  testIntake?: boolean;
  cv?: File;
}

export interface CareersCatalogue {
  status: "ready" | "unavailable";
  roles: JobPosition[];
  message: string | null;
  intakeEnabled: boolean;
  testIntakeEnabled: boolean;
}
