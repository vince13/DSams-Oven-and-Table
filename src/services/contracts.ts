import type {
  BusinessInfo,
  Cart,
  CreateOrderInput,
  CustomOrderEnquiry,
  Order,
  Product,
  ProductCategory,
} from "@/types";
import type { JobApplication, JobPosition } from "@/types/careers";

export type ServiceErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "STORAGE_UNAVAILABLE"
  | "CONFLICT"
  | "SERVICE_UNAVAILABLE";

export class ServiceError extends Error {
  readonly code: ServiceErrorCode;

  constructor(code: ServiceErrorCode, message: string) {
    super(message);
    this.name = "ServiceError";
    this.code = code;
  }
}

export interface ProductCatalogService {
  listProducts(options?: {
    kind?: Product["kind"];
    categoryId?: string;
    featured?: boolean;
    bestseller?: boolean;
  }): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  listCategories(): Promise<ProductCategory[]>;
  getRelatedProducts(productId: string, limit?: number): Promise<Product[]>;
}

export interface MenuService {
  listMenuItems(options?: { categoryId?: string }): Promise<Product[]>;
}

export interface CartService {
  loadCart(): Promise<Cart>;
  /** Updates the in-memory fallback before attempting browser persistence. Rejects if saving fails. */
  persistCart(cart: Cart): Promise<void>;
  clearCart?(): Promise<void>;
  getPersistenceWarning(): string | null;
  getExpiryNotice?(): string | null;
}

export interface OrderService {
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrder(reference: string): Promise<Order | undefined>;
  countDemonstrationOrders?(): Promise<number>;
  getExpiryNotice?(): string | null;
  /** Erase only locally saved demonstrations; never cancels a real order. */
  clearDemonstrationOrders(): Promise<void>;
}

export interface CustomerEnquiryService {
  submitEnquiry(
    input: Omit<CustomOrderEnquiry, "id" | "reference" | "createdAt" | "expiresAt">,
  ): Promise<Pick<CustomOrderEnquiry, "reference">>;
  countDemonstrationEnquiries?(): Promise<number>;
  getExpiryNotice?(): string | null;
  clearDemonstrationEnquiries?(): Promise<void>;
}

export interface BusinessInfoService {
  getBusinessInfo(): Promise<BusinessInfo>;
}

export interface CareersReadService {
  listOpenRoles(): Promise<JobPosition[]>;
  getRole(slug: string): Promise<JobPosition | undefined>;
}

export interface CareersApplicationService {
  submitApplication(
    input: Omit<JobApplication, "id" | "reference" | "status" | "createdAt" | "expiresAt">,
  ): Promise<{ reference: string }>;
  countDemonstrationApplications?(): Promise<number>;
  getExpiryNotice?(): string | null;
  clearDemonstrationApplications?(): Promise<void>;
}

export interface CareersService
  extends CareersReadService,
    CareersApplicationService {}

/**
 * Server-side data & catalogue boundary. In future BOMI integration, these
 * implementations read from BOMI server endpoints with cache/revalidation.
 */
export interface ServerServiceContainer {
  catalogue: ProductCatalogService;
  menu: MenuService;
  businessInfo: BusinessInfoService;
  careers: CareersReadService;
}

/**
 * Browser-facing interactive service boundary. In future BOMI integration, these
 * implementations call Next.js Route Handlers / Server Actions rather than
 * holding BOMI credentials or business data in client bundles.
 */
export interface ClientServiceContainer {
  cart: CartService;
  orders: OrderService;
  enquiries: CustomerEnquiryService;
  careers: CareersApplicationService;
}

export interface DemoServiceContainer {
  catalogue: ProductCatalogService;
  menu: MenuService;
  cart: CartService;
  orders: OrderService;
  enquiries: CustomerEnquiryService;
  businessInfo: BusinessInfoService;
  careers: CareersService;
}
