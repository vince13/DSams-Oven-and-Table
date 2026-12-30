import {
  catalogueApprovedDescriptions,
  type CatalogueApprovedDescription,
} from "../data/catalogue-approved-descriptions";

/** Owner-approved wording keyed by stable website slug (used when BOMI still has demonstration import copy). */
export function approvedCatalogueCopy(slug: string): CatalogueApprovedDescription | undefined {
  return catalogueApprovedDescriptions[slug];
}