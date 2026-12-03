import type { DemoServiceContainer } from "@/services/contracts";
import { demoProductCatalogue } from "@/services/demo/catalogue";
import { demoMenuService } from "@/services/demo/menu";
import { demoCartService } from "@/services/demo/cart";
import { demoOrderService } from "@/services/demo/orders";
import { demoEnquiryService } from "@/services/demo/enquiries";
import { demoBusinessInfoService } from "@/services/demo/business-info";
import { demoCareersService } from "@/services/demo/careers";

/**
 * Current composition root. The demonstration adapter is the only data source.
 * A future BOMI API adapter can replace these bindings without changing pages.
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
