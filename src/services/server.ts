import type { ServerServiceContainer } from "@/services/contracts";
import { demoProductCatalogue } from "@/services/demo/catalogue";
import { demoMenuService } from "@/services/demo/menu";
import { demoBusinessInfoService } from "@/services/demo/business-info";
import { demoCareersService } from "@/services/demo/careers";

/**
 * Server-side composition root for catalogue, menu, business info, and open
 * role reads. In future BOMI integration, these bindings read from BOMI server
 * APIs with caching/revalidation without exposing credentials to the browser.
 */
export const serverServices: ServerServiceContainer = {
  catalogue: demoProductCatalogue,
  menu: demoMenuService,
  businessInfo: demoBusinessInfoService,
  careers: {
    listOpenRoles: demoCareersService.listOpenRoles,
    getRole: demoCareersService.getRole,
  },
};
