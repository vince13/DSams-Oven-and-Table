import type { DemoServiceContainer } from "@/services/contracts";
import { demoProductCatalogue } from "@/services/demo/catalogue";
import { demoMenuService } from "@/services/demo/menu";
import { demoCartService } from "@/services/demo/cart";
import { demoOrderService } from "@/services/demo/orders";
import { demoEnquiryService } from "@/services/demo/enquiries";
import { demoBusinessInfoService } from "@/services/demo/business-info";
import { demoCareersService } from "@/services/demo/careers";

export { serverServices } from "@/services/server";
export { clientServices } from "@/services/client";

/**
 * Legacy unified service container kept for compatibility. Prefer importing
 * `serverServices` in Server Components and `clientServices` in Client Components.
 */
export const services: DemoServiceContainer = {
  catalogue: demoProductCatalogue,
  menu: demoMenuService,
  cart: demoCartService,
  orders: demoOrderService,
  enquiries: demoEnquiryService,
  businessInfo: demoBusinessInfoService,
  careers: demoCareersService,
};

export type ServiceContainer = typeof services;
