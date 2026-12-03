import type { ClientServiceContainer } from "@/services/contracts";
import { demoCartService } from "@/services/demo/cart";
import { demoOrderService } from "@/services/demo/orders";
import { demoEnquiryService } from "@/services/demo/enquiries";
import { demoCareersService } from "@/services/demo/careers";

/**
 * Browser-facing composition root for interactive flows and local demo
 * persistence. In future BOMI integration, these bindings call Next.js Route
 * Handlers / Server Actions instead of bundling backend logic or datasets.
 */
export const clientServices: ClientServiceContainer = {
  cart: demoCartService,
  orders: demoOrderService,
  enquiries: demoEnquiryService,
  careers: {
    submitApplication: demoCareersService.submitApplication,
    countDemonstrationApplications:
      demoCareersService.countDemonstrationApplications,
    getExpiryNotice: demoCareersService.getExpiryNotice,
    clearDemonstrationApplications:
      demoCareersService.clearDemonstrationApplications,
  },
};
