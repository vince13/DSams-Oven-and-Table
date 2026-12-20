import type { ServerServiceContainer } from "@/services/contracts";
import { demoProductCatalogue } from "@/services/demo/catalogue";
import { demoMenuService } from "@/services/demo/menu";
import { demoBusinessInfoService } from "@/services/demo/business-info";
import { demoCareersService } from "@/services/demo/careers";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { bomiMenuService, bomiProductCatalogue } from "@/services/bomi/catalogue";

const connected = bomiStorefrontConfigured();

/**
 * Server-side composition root. When BOMI storefront credentials are configured,
 * catalogue and menu reads come from the signed public API and never fall back
 * to demonstration products. Careers and business copy stay on the existing website content.
 */
export const serverServices: ServerServiceContainer = {
  catalogue: connected ? bomiProductCatalogue : demoProductCatalogue,
  menu: connected ? bomiMenuService : demoMenuService,
  businessInfo: demoBusinessInfoService,
  careers: {
    listOpenRoles: demoCareersService.listOpenRoles,
    getRole: demoCareersService.getRole,
  },
};
