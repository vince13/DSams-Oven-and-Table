import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Clock3,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { careersPrivacyNoticeVersion } from "@/lib/careers-privacy";
import { ownerTestCookiePresent } from "@/lib/careers-owner-test";
import { loadPublishedCareersCatalogue } from "@/services/bomi/careers";
import { serverServices } from "@/services/server";
import { JobApplicationForm } from "@/components/careers/job-application-form";
import { PublishedVacancyBadge } from "@/components/careers/published-vacancy-badge";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/structured-data";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

const roleImages: Record<string, string> = {
  Bakery: "/images/bakery-table.jpg",
  Kitchen: "/images/chef-kitchen.jpg",
  "Front of House": "/images/restaurant-interior.jpg",
  Operations: "/images/restaurant-interior.jpg",
};

const roleImageAlts: Record<string, string> = {
  Bakery: "Fresh artisan bread and pastries on a bakery table",
  Kitchen: "A chef at work in a professional kitchen",
  "Front of House": "A warm, inviting restaurant dining room",
  Operations: "A welcoming restaurant interior ready for service",
};

function roleImage(department: string): string {
  return roleImages[department] ?? roleImages.Operations;
}

function roleImageAlt(department: string): string {
  return roleImageAlts[department] ?? roleImageAlts.Operations;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const catalogue = await loadPublishedCareersCatalogue();
  if (catalogue.status !== "ready") {
    return pageMetadata({
      title: "Careers",
      description: "Published vacancies could not be loaded. Please try again later.",
      path: `/careers/${slug}`,
    });
  }
  const role = catalogue.roles.find((item) => item.slug === slug);
  if (!role) notFound();
  return pageMetadata({
    title: `${role.title} — Careers`,
    description: `${role.summary} Explore requirements and apply for the ${role.title} role at D Sams Oven & Table.`,
    path: `/careers/${role.slug}`,
    image: roleImage(role.department),
    imageAlt: roleImageAlt(role.department),
    keywords: [
      `${role.title} job Okposi`,
      `${role.department} jobs Ebonyi`,
      "D Sams careers",
    ],
  });
}

export default async function RolePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [catalogue, privacyNoticeVersion] = await Promise.all([
    loadPublishedCareersCatalogue(),
    careersPrivacyNoticeVersion(),
  ]);
  if (catalogue.status !== "ready") {
    throw new Error(catalogue.message ?? "Published vacancies could not be loaded.");
  }
  const role = catalogue.roles.find((item) => item.slug === slug);
  const roles = catalogue.roles;
  const intakeEnabled = catalogue.intakeEnabled === true;
  const testMode =
    !intakeEnabled && catalogue.testIntakeEnabled === true && (await ownerTestCookiePresent());
  const formOpen = intakeEnabled || testMode;
  if (!role) notFound();

  const roleIndex = roles.findIndex((item) => item.slug === role.slug);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Careers", path: "/careers" },
          { name: role.title, path: `/careers/${role.slug}` },
        ])}
      />
      <section className="border-b border-line bg-cream">
        <div className="container-page pt-7 sm:pt-9">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
              <li>
                <Link
                  href="/careers"
                  className="transition-colors hover:text-ember focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  Careers
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="text-cocoa" aria-current="page">
                {role.title}
              </li>
            </ol>
          </nav>
        </div>

        <div className="container-page grid gap-10 pb-12 pt-8 sm:pt-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:pb-16">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <PublishedVacancyBadge applicationsOpen={formOpen && !testMode} testMode={testMode} />
              <span className="rounded-full bg-ember px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                {role.department}
              </span>
              {role.employmentType ? (
                <span className="rounded-full border border-cocoa/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  {role.employmentType}
                </span>
              ) : null}
              <span className="rounded-full border border-cocoa/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                {role.openings} {role.openings === 1 ? "opening" : "openings"}
              </span>
            </div>
            <h1 className="display-title mt-5 max-w-3xl text-5xl text-cocoa sm:text-6xl lg:text-[4.7rem]">
              {role.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">{role.summary}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#role-application"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(150,60,36,0.18)] transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember active:scale-[0.98]"
              >
                {formOpen
                  ? testMode
                    ? "Submit a test application"
                    : "Apply for this role"
                  : "View application details"}
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
              <Link
                href="/careers"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-cocoa/20 px-6 text-sm font-semibold text-cocoa transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <ArrowLeft aria-hidden className="h-4 w-4" />
                All open roles
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] lg:mr-0">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[1.4rem] sm:rounded-[8rem_8rem_1.4rem_1.4rem]">
              <Image
                src={roleImage(role.department)}
                alt={roleImageAlt(role.department)}
                fill
                priority
                sizes="(max-width: 1024px) 92vw, 42vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cocoa/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-honey">
                    D Sams Oven &amp; Table
                  </p>
                  <p className="mt-1 font-display text-xl">Join the launch team</p>
                </div>
                <span aria-hidden="true" className="font-display text-4xl font-light text-white/55">
                  0{roleIndex + 1}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-paper">
          <dl className="container-page grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex gap-3 py-4 pr-4 sm:py-5">
              <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Location
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cocoa">
                  {role.location || "Location confirmed during recruitment"}
                </dd>
              </div>
            </div>
            <div className="flex gap-3 py-4 sm:px-5 sm:py-5">
              <Clock3 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Work pattern
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cocoa">
                  {role.workPattern || "Confirmed during recruitment"}
                </dd>
              </div>
            </div>
            <div className="flex gap-3 py-4 sm:pl-5 sm:py-5">
              <Users aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  Reporting to
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cocoa">
                  {role.reportsTo || "Confirmed during recruitment"}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </section>

      <section className="bg-paper py-14 sm:py-18 lg:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-20">
          <div>
            <div>
              <p className="eyebrow text-ember">About the role</p>
              <h2 className="display-title mt-3 text-3xl text-cocoa sm:text-4xl">
                What you&apos;ll be doing.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-muted">{role.aboutRole}</p>
            </div>

            {role.responsibilities.length > 0 ? (
            <div className="mt-12">
              <h2 className="font-display text-2xl tracking-tight text-cocoa sm:text-3xl">
                Key responsibilities
              </h2>
              <ul className="mt-5 grid gap-x-8 gap-y-0 sm:grid-cols-2">
                {role.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 border-t border-line py-4 text-sm leading-6 text-cocoa/75 first:border-t-0 sm:[&:nth-child(2)]:border-t-0"
                  >
                    <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-sage" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            ) : null}

            {(role.experienceRequirements?.length ?? 0) > 0 || (role.skills?.length ?? 0) > 0 ? (
            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              {(role.experienceRequirements?.length ?? 0) > 0 ? (
              <div>
                <h2 className="font-display text-2xl tracking-tight text-cocoa">
                  Experience
                </h2>
                <ul className="mt-5 space-y-3.5">
                  {role.experienceRequirements?.map((item) => (
                    <li key={item} className="text-sm leading-6 text-cocoa/75">{item}</li>
                  ))}
                </ul>
              </div>
              ) : null}
              {(role.skills?.length ?? 0) > 0 ? (
              <div>
                <h2 className="font-display text-2xl tracking-tight text-cocoa">
                  Skills
                </h2>
                <ul className="mt-5 space-y-3.5">
                  {role.skills?.map((item) => (
                    <li key={item} className="text-sm leading-6 text-cocoa/75">{item}</li>
                  ))}
                </ul>
              </div>
              ) : null}
            </div>
            ) : null}

            {role.requirements.length > 0 || role.niceToHave.length > 0 ? (
            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              {role.requirements.length > 0 ? (
              <div>
                <h2 className="font-display text-2xl tracking-tight text-cocoa">
                  What we&apos;re looking for
                </h2>
                <ol className="mt-5 space-y-4">
                  {role.requirements.map((item, index) => (
                    <li key={item} className="flex gap-3 text-sm leading-6 text-cocoa/75">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-shell text-[10px] font-bold text-ember">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>
              ) : null}
              {role.niceToHave.length > 0 ? (
              <div>
                <h2 className="font-display text-2xl tracking-tight text-cocoa">
                  Helpful to have
                </h2>
                <ul className="mt-5 space-y-3.5">
                  {role.niceToHave.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 text-sm leading-6 text-muted"
                    >
                      <Sparkles aria-hidden className="mt-1 h-3.5 w-3.5 shrink-0 text-honey" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              ) : null}
            </div>
            ) : null}

            <div className="mt-12 rounded-2xl border border-line bg-cream p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ember">
                A fair note
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                If you do not meet every &ldquo;helpful to have&rdquo; point, you are still
                welcome to apply. D Sams will confirm employment terms during recruitment.
              </p>
            </div>
          </div>

          <aside className="lg:sticky lg:top-32 lg:h-fit">
            <div className="overflow-hidden rounded-2xl border border-line bg-cream shadow-soft">
              <div className="bg-cocoa p-6 text-white">
                <p className="eyebrow text-honey">At a glance</p>
                <h2 className="mt-2 font-display text-2xl tracking-tight">{role.title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/60">{role.summary}</p>
              </div>
              <dl className="space-y-4 p-6">
                <div className="flex gap-3">
                  <BriefcaseBusiness aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Team
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cocoa">
                      {role.department}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock3 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Type
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cocoa">
                      {role.employmentType || "Confirmed during recruitment"}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Location
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cocoa">
                      {role.location}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Users aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Openings
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cocoa">
                      {role.openings} {role.openings === 1 ? "position" : "positions"}
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <BriefcaseBusiness aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                  <div>
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                      Compensation
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cocoa">
                      {role.salaryLabel || "Confirmed during recruitment"}
                    </dd>
                  </div>
                </div>
                {role.applyBy ? (
                  <div className="flex gap-3">
                    <Clock3 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember" />
                    <div>
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                        Apply by
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-cocoa">{role.applyBy}</dd>
                    </div>
                  </div>
                ) : null}
              </dl>
              <div className="border-t border-line p-6 pt-5">
                <Link
                  href="#role-application"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  {formOpen
                  ? testMode
                    ? "Submit a test application"
                    : "Apply for this role"
                  : "View application details"}
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
                <p className="mt-3 text-center text-[11px] text-muted">
                  {formOpen
                    ? testMode
                      ? "This is a controlled owner-test path. Use synthetic details only."
                      : "Your application is received by D Sams for recruitment review."
                    : "This is a published vacancy on the careers site. Online applications are temporarily unavailable — contact D Sams if you need to enquire."}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section id="role-application" className="scroll-mt-28 border-t border-line bg-shell py-14 sm:py-18">
        <div className="container-page grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <div>
            <p className="eyebrow text-ember">Apply · {role.department}</p>
            <h2 className="display-title mt-3 text-4xl text-cocoa sm:text-5xl">
              Ready to join the table?
            </h2>
            <p className="mt-4 max-w-sm text-base leading-7 text-muted">
              Complete the application for <strong className="text-cocoa">{role.title}</strong>.
              Your role is already selected. Take a moment with the final question—it is
              the part we would read first.
            </p>
            <Link
              href="/careers"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <ArrowLeft aria-hidden className="h-4 w-4" />
              Back to all roles
            </Link>
          </div>
          <JobApplicationForm
            roles={roles}
            initialRole={role.slug}
            compact
            intakeUnavailable={!formOpen}
            testMode={testMode}
            privacyNoticeVersion={privacyNoticeVersion}
          />
        </div>
      </section>
    </>
  );
}
