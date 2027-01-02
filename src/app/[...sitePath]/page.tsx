import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadAppDeployments } from "@/services/bomi/deployments";
import {
  defaultMomentsBasePath,
  placementHeading,
  resolveMomentsDedicatedRoute,
} from "@/lib/moments-placement";
import { loadMomentsEvent, loadMomentsEvents } from "@/services/bomi/moments";
import {
  MomentsDiscoveryPage,
  MomentsEventDetailView,
  MomentsEventUnavailableView,
  MomentsRouteSkeleton,
} from "@/components/moments/moments-ui";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

function safePathname(segments: string[]): string | null {
  if (!Array.isArray(segments) || segments.length === 0 || segments.length > 4) return null;
  for (const segment of segments) {
    if (!segment || segment.length > 80 || segment.includes("/") || segment.includes("\\")) return null;
    if (segment === "." || segment === "..") return null;
  }
  return `/${segments.join("/")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sitePath: string[] }>;
}): Promise<Metadata> {
  const { sitePath } = await params;
  const pathname = safePathname(sitePath);
  if (!pathname) notFound();
  const deployment = await loadAppDeployments();
  const route = resolveMomentsDedicatedRoute(deployment, pathname);
  if (!route) notFound();
  if (route.kind === "event") {
    const result = await loadMomentsEvent(route.slug);
    if (result.status === "not_found") notFound();
    if (result.status === "ready") {
      return pageMetadata({
        title: `${result.detail.event.name} — Events`,
        description:
          result.detail.event.description ??
          "View this event and its approved guest photo gallery from D Sams Oven & Table.",
        path: pathname,
      });
    }
  }
  const title =
    route.kind === "discovery"
      ? placementHeading(route.placement, "Events & celebrations")
      : `${route.slug
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join(" ")} — Events`;
  return pageMetadata({
    title,
    description:
      route.kind === "discovery"
        ? "Published events and approved guest photo galleries from D Sams Oven & Table."
        : "View this event and its approved guest photo gallery from D Sams Oven & Table.",
    path: pathname,
  });
}

async function MomentsDiscoveryData({
  placement,
  basePath,
}: {
  placement: Parameters<typeof MomentsDiscoveryPage>[0]["placement"];
  basePath: string;
}) {
  const result = await loadMomentsEvents();
  return <MomentsDiscoveryPage placement={placement} result={result} basePath={basePath} />;
}

export default async function MomentsDedicatedRoutePage({
  params,
}: {
  params: Promise<{ sitePath: string[] }>;
}) {
  const { sitePath } = await params;
  const pathname = safePathname(sitePath);
  if (!pathname) notFound();
  const deployment = await loadAppDeployments();
  const route = resolveMomentsDedicatedRoute(deployment, pathname);
  if (!route) notFound();

  if (route.kind === "discovery") {
    return (
      <Suspense fallback={<MomentsRouteSkeleton />}>
        <MomentsDiscoveryData placement={route.placement} basePath={route.basePath} />
      </Suspense>
    );
  }

  const result = await loadMomentsEvent(route.slug);
  if (result.status === "not_found") notFound();
  if (result.status !== "ready") {
    return (
      <MomentsEventUnavailableView
        placement={route.placement}
        basePath={defaultMomentsBasePath(deployment) ?? route.basePath}
      />
    );
  }
  return (
    <MomentsEventDetailView
      placement={route.placement}
      basePath={route.basePath}
      detail={result.detail}
    />
  );
}
