import type { BusinessInfo } from "@/types";

/** Business-supplied contact details; hours and fulfilment remain unconfirmed. */
export const demoBusinessInfo: BusinessInfo = {
  name: "D Sams Oven & Table",
  tagline: "Good food. Warm moments.",
  description:
    "A bakery, restaurant and celebration kitchen bringing fresh bread, beautiful cakes and generous meals together under one roof.",
  phoneDisplay: "070 483 11757",
  emailDisplay: "hello@dsamsovenandtable.com",
  locationDisplay: "Court Area Okposi, Ohaozara LGA, Ebonyi State",
  hoursNote: "Demonstration opening hours — to be confirmed by the business.",
  openingHours: [
    { days: "Monday – Friday", hours: "8:00 AM – 8:00 PM" },
    { days: "Saturday", hours: "9:00 AM – 9:00 PM" },
    { days: "Sunday", hours: "10:00 AM – 7:00 PM" },
  ],
  socialNote: "Official social media links will be added once confirmed.",
  deliveryOptions: [
    {
      id: "collection",
      name: "Collect from D Sams",
      description: "Pick up your order from the confirmed business location.",
      charge: 0,
      estimatedTime: "Sample preparation time: 30–45 minutes",
    },
    {
      id: "delivery",
      name: "Local delivery",
      description:
        "Sample delivery option. Final areas and charges must be confirmed by the business.",
      charge: 250000,
      estimatedTime: "Sample estimate: 45–75 minutes",
    },
  ],
};
