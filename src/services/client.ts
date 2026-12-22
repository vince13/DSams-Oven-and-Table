import type { ClientServiceContainer } from "@/services/contracts";
import { websiteCartService } from "@/services/cart";
import { websiteOrderService } from "@/services/bomi/orders";
import { websiteEnquiryService } from "@/services/enquiries-client";
import { websiteCareersService } from "@/services/careers-client";

/**
 * Browser-facing composition root. Careers applications go through the
 * website BFF and never keep BOMI signing credentials in the browser.
 */
export const clientServices: ClientServiceContainer = {
  cart: websiteCartService,
  orders: websiteOrderService,
  enquiries: websiteEnquiryService,
  careers: websiteCareersService,
};
