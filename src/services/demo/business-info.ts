import { demoBusinessInfo } from "@/data/business";
import type { BusinessInfoService } from "@/services/contracts";

export const demoBusinessInfoService: BusinessInfoService = {
  async getBusinessInfo() {
    return structuredClone(demoBusinessInfo);
  },
};
