import type {
  BusinessInfo,
  Cart,
  CreateOrderInput,
  CustomOrderEnquiry,
  EnquiryType,
  Order,
  Product,
  ProductCategory,
} from "@/types";
import type { JobApplication, JobPosition } from "@/types/careers";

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
  getPersistenceWarning(): string | null;
}

export interface OrderService {
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrder(reference: string): Promise<Order | undefined>;
  /** Erase only locally saved demonstrations; never cancels a real order. */
  clearDemonstrationOrders(): Promise<void>;
}

export interface CustomerEnquiryService {
  submitEnquiry(input: Omit<CustomOrderEnquiry, "id" | "reference" | "createdAt">): Promise<
    Pick<CustomOrderEnquiry, "reference">
  >;
}

export interface BusinessInfoService {
  getBusinessInfo(): Promise<BusinessInfo>;
}

export interface CareersService {
  listOpenRoles(): Promise<JobPosition[]>;
  getRole(slug: string): Promise<JobPosition | undefined>;
  submitApplication(
    input: Omit<JobApplication, "id" | "reference" | "status" | "createdAt">,
  ): Promise<{ reference: string }>;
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
