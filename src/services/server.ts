import type { ServerServiceContainer } from "@/services/contracts";
import { demoProductCatalogue } from "@/services/demo/catalogue";
import { demoMenuService } from "@/services/demo/menu";
import { demoBusinessInfoService } from "@/services/demo/business-info";
import { bomiStorefrontConfigured } from "@/services/bomi/config";
import { bomiMenuService, bomiProductCatalogue } from "@/services/bomi/catalogue";
import { bomiCareersReadService } from "@/services/bomi/careers";
import { bomiBusinessInfoService } from "@/services/bomi/business-info";

const connected = bomiStorefrontConfigured();

/**
 * Server-side composition root. When BOMI storefront credentials are configured,
 * catalogue and menu reads come from the signed public API and never fall back
 * to demonstration products. Careers reads come only from published BOMI openings.
 */
export const serverServices: ServerServiceContainer = {
  catalogue: connected ? bomiProductCatalogue : demoProductCatalogue,
  menu: connected ? bomiMenuService : demoMenuService,
  businessInfo: connected ? bomiBusinessInfoService : demoBusinessInfoService,
  careers: bomiCareersReadService,
};
