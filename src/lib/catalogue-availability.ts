import type { CatalogueSnapshotAvailability } from "@/services/bomi/safe-catalogue";

export function catalogueIsBrowseable(availability: CatalogueSnapshotAvailability): boolean {
  return availability === "healthy" || availability === "degraded";
}

export function formatCatalogueRefreshTime(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}