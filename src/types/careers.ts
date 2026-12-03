export type JobDepartment = "Bakery" | "Kitchen" | "Front of House" | "Operations";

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
}

export type ApplicationStatus = "demonstration" | "submitted";

export interface JobApplication {
  id?: string;
  reference?: string;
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
  declaration: boolean;
  status?: ApplicationStatus;
  createdAt?: string;
  expiresAt?: string;
}
