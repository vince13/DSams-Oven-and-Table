import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { serverServices } from "@/services/server";
import { JobsExplorer } from "@/components/careers/jobs-explorer";
import { PublishedVacancyBadge } from "@/components/careers/published-vacancy-badge";
import { JobApplicationForm } from "@/components/careers/job-application-form";
import { careersPrivacyNoticeVersion } from "@/lib/careers-privacy";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: "Careers — Join the Launch Team",
  description:
    "View published vacancies at D Sams Oven & Table and apply for an approved role across bakery, kitchen, front of house and operations.",
  path: "/careers",
  image: "/images/team-brand-concept.jpeg",
  imageAlt:
    "D Sams brand presentation featuring team members in bakery, kitchen, service and operations roles",
  keywords: ["D Sams careers", "bakery jobs Okposi", "restaurant jobs Ebonyi"],
});

const values = [
  {
    title: "Craft, not shortcuts.",
    body: "We care how the bread proves, how the plate looks and how the room feels. The small details are the work.",
  },
  {
    title: "Service is a skill.",
    body: "Good hospitality is attentive, calm and generous. It deserves training, respect and room to grow.",
  },
  {
    title: "One team, one table.",
    body: "Bakery, kitchen and front of house succeed together. We communicate clearly and help before being asked.",
  },
  {
    title: "Build what lasts.",
    body: "We are opening with intention. The right people will help shape standards, systems and the culture that carries them.",
  },
];

const processSteps = [
  {
    step: "01",
    title: "Apply",
    body: "Choose a role and share a little about your experience and availability.",
  },
  {
    step: "02",
    title: "A real conversation",
    body: "A short conversation about the role, the team and what you are looking for.",
  },
  {
    step: "03",
    title: "Practical discussion",
    body: "Role-relevant questions and, where appropriate, a practical assessment.",
  },
  {
    step: "04",
    title: "Decision & next steps",
    body: "A clear outcome, practical start details and an introduction to the team.",
  },
];

export default async function CareersPage() {
  const [catalogue, privacyNoticeVersion] = await Promise.all([
    serverServices.careers.getCatalogue(),
    careersPrivacyNoticeVersion(),
  ]);
  const roles = catalogue.roles;
  const departments = new Set(roles.map((role) => role.department));
  const hiringOpen = catalogue.status === "ready" && roles.length > 0;
  const vacanciesUnavailable = catalogue.status !== "ready";
  const intakeEnabled = catalogue.intakeEnabled === true;
  const applicationsOpen = hiringOpen && intakeEnabled;

  return (
    <>
      <section className="relative overflow-hidden bg-cocoa text-white">
        <div
          aria-hidden
          className="absolute -right-24 -top-44 h-[34rem] w-[34rem] rounded-full border border-honey/15"
        />
        <div
          aria-hidden
          className="absolute -right-4 -top-24 h-[26rem] w-[26rem] rounded-full border border-honey/10"
        />
        <div className="container-page relative grid gap-12 pb-14 pt-12 sm:pb-18 sm:pt-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-16 lg:pb-20 lg:pt-20">
          <div>
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-honey opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-honey" />
              </span>
              <p className="eyebrow text-honey">
                {hiringOpen
                  ? "Now hiring · Launch team"
                  : vacanciesUnavailable
                    ? "Careers · Vacancies unavailable"
                    : "Careers · D Sams Oven & Table"}
              </p>
            </div>

            <h1 className="display-title mt-6 max-w-[12ch] text-balance text-[3.4rem] leading-[0.98] sm:text-6xl lg:text-[4.8rem]">
              Make a living.
              <br />
              Make people&apos;s{" "}
              <em className="font-light italic text-honey">day.</em>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
              We are building the team that will open D Sams Oven &amp; Table.
              {hiringOpen
                ? ` ${roles.length} published ${roles.length === 1 ? "vacancy is" : "vacancies are"} open across our bakery, kitchen, dining room and operations.`
                : vacanciesUnavailable
                  ? " Published vacancies could not be loaded. Please try again later."
                  : " There are currently no published vacancies."}{" "}
              Bring your craft. We&apos;ll bring the table.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#open-roles"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-honey px-7 text-sm font-bold text-cocoa transition-colors hover:bg-[#e2b665] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey active:scale-[0.98]"
              >
                Explore {hiringOpen ? `${roles.length} open ${roles.length === 1 ? "role" : "roles"}` : "vacancies"}
                <ArrowDownIcon />
              </Link>
              <Link
                href="#apply"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-white/25 px-7 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-honey"
              >
                {applicationsOpen ? "Apply to join" : "View vacancies"}
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
                  Vacancies
                </dt>
                <dd className="mt-1 font-display text-3xl text-white">
                  {String(roles.length).padStart(2, "0")}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
                  Teams
                </dt>
                <dd className="mt-1 font-display text-3xl text-white">04</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
                  Standard
                </dt>
                <dd className="mt-1.5 text-sm font-semibold leading-5 text-honey">
                  Care in every detail
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] lg:mx-0 lg:ml-auto">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[10rem_10rem_1.5rem_1.5rem] border border-white/10 bg-white/5 shadow-[0_30px_90px_rgba(0,0,0,0.3)] sm:aspect-[5/6]">
              <Image
                src="/images/team-brand-concept.jpeg"
                alt="D Sams brand presentation featuring team members in uniform across bakery, kitchen, service and operations roles"
                fill
                priority
                sizes="(max-width: 1024px) 88vw, 46vw"
                className="object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cocoa/85 via-transparent to-transparent" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-cocoa/80 p-4 backdrop-blur-sm sm:inset-x-5 sm:bottom-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-honey">
                  The team we&apos;re building
                </p>
                <p className="mt-1.5 text-sm leading-5 text-white/75">
                  Bakery · Kitchen · Front of house · Operations
                </p>
              </div>
            </div>
            <p className="mt-3 px-3 text-[10px] leading-4 text-white/60">
              Team photography is illustrative. Final recruitment photography and uniforms may differ.
            </p>
            <div className="absolute -left-4 top-12 hidden rounded-2xl border border-white/10 bg-white px-4 py-3 text-cocoa shadow-soft sm:block">
              <p className="flex items-center gap-2 text-xs font-bold">
                <Sparkles aria-hidden className="h-4 w-4 text-ember" />
                Launch opportunities
              </p>
              <p className="mt-1 text-[11px] text-muted">Help shape day one</p>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-shell">
        <div className="container-page grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {[
            { icon: Users, label: hiringOpen ? `${roles.length} published ${roles.length === 1 ? "vacancy" : "vacancies"}` : vacanciesUnavailable ? "Vacancies unavailable" : "No published vacancies", detail: vacanciesUnavailable ? "Please try again later" : "Approved openings only" },
            { icon: Clock3, label: applicationsOpen ? "Applications open" : "Applications closed", detail: applicationsOpen ? "For published roles" : hiringOpen ? "Online intake temporarily unavailable" : vacanciesUnavailable ? "Until vacancies can be loaded" : "Until a vacancy is published" },
            { icon: MapPin, label: "One location", detail: "Court Area Okposi, Ebonyi State" },
            { icon: CheckCircle2, label: "No application fee", detail: "Ever" },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`flex items-center gap-3 px-1 py-5 sm:px-5 lg:px-7 ${
                index === 0 ? "sm:pl-0" : ""
              }`}
            >
              <item.icon aria-hidden className="h-5 w-5 shrink-0 text-ember" />
              <div>
                <p className="text-sm font-semibold text-cocoa">{item.label}</p>
                <p className="mt-0.5 text-xs text-muted">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="container-page py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow text-ember">The people we need</p>
            <h2 className="display-title mt-3 max-w-md text-4xl text-cocoa sm:text-5xl">
              Good teams are built, not borrowed.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-muted">
              Whether your work happens at the oven, on the pass or at the front
              door, you will be part of one team creating a complete experience.
            </p>
            <div className="mt-8 border-l-2 border-honey pl-5">
              <p className="font-display text-xl italic leading-8 text-cocoa/80">
                &ldquo;We want people who care about the details customers can feel,
                not only the ones they can see.&rdquo;
              </p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-muted">
                A note from the hiring team
              </p>
            </div>
          </div>

          <div className="grid gap-x-8 gap-y-0 sm:grid-cols-2">
            {values.map((value, index) => (
              <article
                key={value.title}
                className="border-t border-line py-6 first:border-t-0 sm:[&:nth-child(2)]:border-t-0"
              >
                <span className="font-display text-sm font-semibold tabular-nums text-ember">
                  0{index + 1}
                </span>
                <h3 className="mt-2 font-display text-2xl tracking-tight text-cocoa">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{value.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="open-roles" className="scroll-mt-28 border-y border-line bg-paper py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-ember">Open roles</p>
              <h2 className="display-title mt-3 text-4xl text-cocoa sm:text-5xl">
                Find your place at the table.
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-3">
              {hiringOpen ? (
                <PublishedVacancyBadge applicationsOpen={applicationsOpen} />
              ) : null}
              <p className="max-w-xl text-base leading-7 text-muted">
                Every role includes a full description, responsibilities and requirements. Choose one
                to read the full listing.
              </p>
            </div>
            </div>
            <p className="max-w-xs text-xs leading-5 text-muted sm:pb-2 sm:text-right">
              {catalogue.message ??
                "Only approved, published vacancies are listed. Employment terms are confirmed during recruitment."}
            </p>
          </div>

          <div className="mt-9">
            <JobsExplorer
              roles={roles}
              unavailable={vacanciesUnavailable}
              applicationsOpen={applicationsOpen}
            />
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="eyebrow text-ember">Hiring process</p>
            <h2 className="display-title mt-3 max-w-sm text-4xl text-cocoa sm:text-5xl">
              Clear from first hello.
            </h2>
            <p className="mt-5 max-w-sm text-base leading-7 text-muted">
              Here is the process every candidate can expect when a published vacancy is open.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {[...departments].map((department) => (
                <span
                  key={department}
                  className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-muted"
                >
                  {department}
                </span>
              ))}
            </div>
            <p className="mt-8 border-l-2 border-ember/30 pl-4 text-xs leading-5 text-muted">
              Submitting an application does not schedule an interview. D Sams will contact shortlisted applicants.
            </p>
          </div>

          <ol className="grid gap-0 border-t border-line sm:grid-cols-2">
            {processSteps.map((step) => (
              <li
                key={step.step}
                className="border-b border-line py-6 sm:px-6 sm:odd:border-r sm:odd:pl-0 sm:even:pr-0"
              >
                <span className="font-display text-4xl font-medium text-cocoa/15">
                  {step.step}
                </span>
                <h3 className="mt-2 font-display text-2xl tracking-tight text-cocoa">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="apply" className="scroll-mt-28 bg-shell py-16 sm:py-20 lg:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow text-ember">Join the team</p>
            <h2 className="display-title mt-3 max-w-sm text-4xl text-cocoa sm:text-5xl">
              One form. A proper introduction.
            </h2>
            <p className="mt-5 max-w-sm text-base leading-7 text-muted">
              Tell us which published role fits and what you would bring. You can apply for
              any listed vacancy from this form.
            </p>
            <div className="mt-7 space-y-3 text-sm text-cocoa/70">
              {["No account needed", "No application fee", "Recorded for D Sams review"].map(
                (item) => (
                  <p key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 aria-hidden className="h-4 w-4 text-sage" />
                    {item}
                  </p>
                ),
              )}
            </div>
            <p className="mt-7 rounded-xl border border-line bg-paper/70 p-4 text-xs leading-5 text-muted">
              Applications are received by D Sams and recorded for authorised recruitment review.
              Read the{" "}
              <a href="/careers/privacy" className="font-semibold text-ember underline-offset-4 hover:underline">
                applicant privacy notice
              </a>
              .
            </p>
          </div>
          <JobApplicationForm
            roles={roles}
            unavailable={vacanciesUnavailable}
            intakeUnavailable={!intakeEnabled}
            privacyNoticeVersion={privacyNoticeVersion}
          />
        </div>
      </section>

      <section className="border-t border-line bg-cream">
        <div className="container-page py-12 sm:py-14">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-2xl text-cocoa">
                Not sure which role fits?
              </p>
              <p className="mt-1 text-sm text-muted">
                Send a general enquiry and tell us where you think you can contribute.
              </p>
            </div>
            <Link
              href="/enquiries?type=general"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-cocoa/20 px-5 text-sm font-semibold text-cocoa transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              Make a general enquiry
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function ArrowDownIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </svg>
  );
}
