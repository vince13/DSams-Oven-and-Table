export type Currency = "NGN";
export type ProductKind =
  | "restaurant"
  | "bread"
  | "cake"
  | "pastry"
  | "drink"
  | "bundle";

export type Availability = "available" | "limited" | "sold-out" | "pre-order";

export interface ProductImage {
  src: string;
  alt: string;
  position?: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  description: string;
  kind: ProductKind | "all";
  sortOrder: number;
}

export interface VariationOption {
  id: string;
  name: string;
  /** Price difference in kobo. */
  priceDelta: number;
  description?: string;
}

export interface ProductVariation {
  id: string;
  name: string;
  type: "size" | "flavour" | "portion" | "option";
  required: boolean;
  options: VariationOption[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  kind: ProductKind;
  /** Base price in kobo. Illustrative demonstration value. */
  price: number;
  currency: Currency;
  /** BOMI variant used when the product has a single sellable option. */
  defaultVariantId?: string;
  image: ProductImage;
  gallery?: ProductImage[];
  galleryNote?: string;
  availability: Availability;
  availabilityNote?: string;
  variations?: ProductVariation[];
  tags: string[];
  mealPeriods?: Array<"breakfast" | "lunch" | "dinner">;
  featured?: boolean;
  bestseller?: boolean;
  enquiryOnly?: boolean;
  servingNote?: string;
}

/** Domain aliases keep future API responses explicit without duplicating fields. */
export interface MenuItem extends Product {
  kind: "restaurant" | "drink";
}
export interface BreadProduct extends Product {
  kind: "bread" | "bundle";
}
export interface CakeProduct extends Product {
  kind: "cake";
}

export interface SelectedVariation {
  variationId: string;
  variationName: string;
  optionId: string;
  optionName: string;
  priceDelta: number;
}

export interface CartItem {
  lineId: string;
  productId: string;
  slug: string;
  name: string;
  kind: ProductKind;
  image: ProductImage;
  quantity: number;
  /** Unit price including selected variations, in kobo. */
  unitPrice: number;
  currency: Currency;
  selectedVariations: SelectedVariation[];
  /** BOMI variant identifier when the website is connected. */
  variantId?: string;
}

export interface UnresolvedCartItem {
  key: string;
  name: string;
  slug?: string;
  quantity: number;
  reason: string;
  saved?: unknown;
}

export interface Cart {
  id: string;
  items: CartItem[];
  /** Saved lines that could not be matched unambiguously after a catalogue change. */
  unresolvedItems?: UnresolvedCartItem[];
  currency: Currency;
  updatedAt: string;
}

export interface Customer {
  id?: string;
  name: string;
  phone: string;
  email: string;
}

export interface Address {
  line1: string;
  line2?: string;
  area: string;
  city: string;
  state?: string;
  landmark?: string;
}

export type FulfilmentType = "collection" | "delivery";

export interface DeliveryOption {
  id: FulfilmentType;
  name: string;
  description: string;
  /** Charge in kobo. */
  charge: number;
  estimatedTime: string;
}

export interface CreateOrderInput {
  customer: Customer;
  fulfilment: FulfilmentType;
  address?: Address;
  preferredTime: string;
  notes?: string;
  items: CartItem[];
  collectionPointId?: string;
  stateId?: string;
  lgaId?: string;
}

export interface OrderItem extends CartItem {
  lineTotal: number;
}

export interface Order {
  id: string;
  reference: string;
  status: "demonstration" | "pending" | "confirmed" | "preparing" | "ready" | "out_for_delivery" | "completed" | "cancelled" | "rejected";
  createdAt: string;
  expiresAt?: string;
  customer: Customer;
  fulfilment: FulfilmentType;
  address?: Address;
  preferredTime: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  currency: Currency;
  estimatedTime: string;
}

export type EnquiryType =
  | "custom-cake"
  | "bulk-bread"
  | "catering"
  | "restaurant"
  | "events"
  | "general";

export interface CustomOrderEnquiry {
  id?: string;
  reference?: string;
  type: EnquiryType;
  customer: Customer;
  productSlug?: string;
  optionsText?: string;
  eventDate?: string;
  occasion?: string;
  servings?: string;
  budget?: string;
  message: string;
  createdAt?: string;
  expiresAt?: string;
}

export interface OpeningHours {
  days: string;
  hours: string;
}

export interface BusinessInfo {
  name: string;
  tagline: string;
  description: string;
  phoneDisplay: string;
  emailDisplay: string;
  locationDisplay: string;
  hoursNote: string;
  openingHours: OpeningHours[];
  socialNote: string;
  deliveryOptions: DeliveryOption[];
}
