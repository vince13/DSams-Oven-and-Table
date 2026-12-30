import { demoBusinessInfo } from "@/data/business";
import type { BusinessInfoService } from "@/services/contracts";
import { hoursAreConfirmed, loadStorefrontSiteContent } from "./site-content";

export const bomiBusinessInfoService: BusinessInfoService = {
  async getBusinessInfo() {
    const site = await loadStorefrontSiteContent();
    const hours = hoursAreConfirmed(site.openingHoursNote) ? site.openingHoursNote : "";
    return {
      ...structuredClone(demoBusinessInfo),
      hoursNote: hours,
      openingHours: hours ? [{ days: "Opening hours", hours }] : [],
      socialNote: "Follow D Sams for news and updates.",
      deliveryOptions: demoBusinessInfo.deliveryOptions.map((option) => ({
        ...option,
        description: option.description
          .replace(/\bSample delivery option\.?\s*/i, "")
          .replace(/\bthe confirmed business location\.?/i, "our kitchen in Okposi.")
          .trim(),
        estimatedTime: option.estimatedTime
          .replace(/\bSample estimate:\s*/i, "")
          .replace(/\bSample preparation time:\s*/i, "")
          .trim(),
      })),
    };
  },
};