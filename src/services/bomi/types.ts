export interface BomiCatalogueVariant {
  id: string;
  sku: string;
  name: string;
  optionValues: Record<string, unknown>;
  amountMinor: number;
  availabilityStatus: string;
}

export interface BomiCatalogueProduct {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  productType: string;
  attributes: Record<string, unknown>;
  categorySlug: string | null;
  categoryName: string | null;
  variants: BomiCatalogueVariant[];
  media: Array<{ url: string | null; altText: string | null }>;
}

export interface BomiCatalogue {
  products: BomiCatalogueProduct[];
}

export interface BomiPolicy {
  id: string;
  policyType: string;
  version: string;
  documentUrl?: string;
}

export interface BomiDeliveryOptions {
  capabilities: { delivery: boolean; collection: boolean };
  delivery: { available: boolean };
  collection: { available: boolean; points: Array<{ id: string; name: string; addressLine: string }> };
  zones: Array<{
    id: string;
    name: string;
    deliveryAvailable: boolean;
    deliveryFeeMinor: number;
  }>;
}

export interface BomiGeography {
  states: Array<{ id: string; name: string }>;
  lgas: Array<{ id: string; stateId?: string; state_id?: string; name: string }>;
}
