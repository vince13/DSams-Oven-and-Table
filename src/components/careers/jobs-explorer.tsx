"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { JobDepartment, JobPosition } from "@/types/careers";
import { cn } from "@/lib/utils";
import { PublishedVacancyBadge } from "@/components/careers/published-vacancy-badge";

const departments = ["All roles", "Bakery", "Kitchen", "Front of House", "Operations"] as const;
type DepartmentFilter = (typeof departments)[number];

const departmentStyles: Record<string, string> = {
  Bakery: "bg-[#f4e5cb] text-[#664716]",
  Kitchen: "bg-[#f3ddd4] text-[#7d321f]",
  "Front of House": "bg-[#e2e8dc] text-[#3f5038]",
  Operations: "bg-[#e6e2db] text-[#4d473f]",
};

function departmentStyle(department: JobDepartment): string {
  return departmentStyles[department] ?? departmentStyles.Operations;
}

export function JobsExplorer({
  roles,
  unavailable = false,
  applicationsOpen = false,
  testMode = false,
}: {
  roles: JobPosition[];
  unavailable?: boolean;
  applicationsOpen?: boolean;
  testMode?: boolean;
}) {
  const [department, setDepartment] = useState<DepartmentFilter>("All roles");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return roles.filter((role) => {
      const departmentMatches =
        department === "All roles" || role.department === department;
      const textMatches =
        !needle ||
        `${role.title} ${role.department} ${role.summary}`
          .toLowerCase()
          .includes(needle);
      return departmentMatches && textMatches;
    });
  }, [department, query, roles]);

  return (
    <div>
      <div className="flex flex-col gap-5 rounded-2xl border border-line bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div
          role="group"
          aria-label="Filter roles by department"
          className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {departments.map((item) => {
            const active = department === item;
            const count =
              item === "All roles"
                ? roles.length
                : roles.filter((role) => role.department === item).length;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setDepartment(item)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
                  active
                    ? "bg-cocoa text-white"
                    : "text-cocoa/70 hover:bg-shell hover:text-cocoa",
                )}
              >
                {item}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    active ? "bg-white/15" : "bg-shell",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative block shrink-0 sm:w-52">
          <span className="sr-only">Search open roles</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search roles"
            className="h-11 w-full rounded-full border border-line bg-cream pl-10 pr-4 text-sm text-cocoa placeholder:text-muted/70 focus:border-ember focus:outline-none focus:ring-2 focus:ring-ember/20"
          />
        </label>
      </div>

      <p aria-live="polite" className="mt-5 text-sm text-muted">
        {filtered.length} {filtered.length === 1 ? "role" : "roles"} shown
      </p>

      {roles.length === 0 ? (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-cocoa/20 bg-paper px-6 py-14 text-center">
          <p className="font-display text-2xl text-cocoa">
            {unavailable ? "Vacancies could not be loaded." : "No published vacancies."}
          </p>
          <p className="mt-2 text-sm text-muted">
            {unavailable
              ? "Published openings are temporarily unavailable. Please try again later."
              : "There are currently no approved openings listed for applications."}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-cocoa/20 bg-paper px-6 py-14 text-center">
          <p className="font-display text-2xl text-cocoa">No matching roles found.</p>
          <p className="mt-2 text-sm text-muted">
            Try another search, or clear the department filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setDepartment("All roles");
            }}
            className="mt-5 rounded-full border border-cocoa/20 px-5 py-2.5 text-sm font-semibold text-cocoa hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            Show all roles
          </button>
        </div>
      ) : (
        <div className="mt-5 divide-y divide-line border-y border-line">
          {filtered.map((role, index) => (
            <article
              key={role.id}
              className="group grid gap-4 py-7 sm:grid-cols-[56px_1fr_auto] sm:items-start sm:gap-6 lg:py-8"
            >
              <span aria-hidden="true" className="font-display text-2xl font-medium tabular-nums text-cocoa/40">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <PublishedVacancyBadge
                    applicationsOpen={applicationsOpen}
                    testMode={testMode}
                    className="!px-2.5 !py-1 !text-[9px]"
                  />
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
                      departmentStyle(role.department),
                    )}
                  >
                    {role.department}
                  </span>
                  <span className="text-[11px] font-medium text-muted">
                    {role.employmentType} · {role.workPattern}
                  </span>
                  <span className="text-[11px] font-semibold text-ember">
                    {role.openings} {role.openings === 1 ? "opening" : "openings"}
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-2xl tracking-tight text-cocoa sm:text-[1.7rem]">
                  <Link
                    href={`/careers/${role.slug}`}
                    className="underline-offset-4 transition-colors group-hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
                  >
                    {role.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{role.summary}</p>
              </div>
              <Link
                href={`/careers/${role.slug}`}
                className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-cocoa/20 px-4 text-xs font-semibold text-cocoa transition-colors hover:border-cocoa/40 hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember sm:mt-7"
              >
                View role
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
