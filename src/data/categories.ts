import type { ProductCategory } from "@/types";

export const productCategories: ProductCategory[] = [
  {
    id: "breakfast",
    name: "Breakfast",
    description: "Easy morning plates and early starts.",
    kind: "all",
    sortOrder: 10,
  },
  {
    id: "lunch",
    name: "Lunch & dinner",
    description: "Comforting plates for any hour of the day.",
    kind: "all",
    sortOrder: 20,
  },
  {
    id: "rice",
    name: "Rice dishes",
    description: "Fragrant rice favourites, made to order.",
    kind: "all",
    sortOrder: 30,
  },
  {
    id: "mains",
    name: "Main dishes",
    description: "The centre of a satisfying meal.",
    kind: "all",
    sortOrder: 40,
  },
  {
    id: "soups",
    name: "Soups & local dishes",
    description: "Deep, warming bowls served with traditional sides.",
    kind: "all",
    sortOrder: 50,
  },
  {
    id: "proteins",
    name: "Proteins",
    description: "Grilled, peppered and perfectly finished.",
    kind: "all",
    sortOrder: 60,
  },
  {
    id: "sides",
    name: "Sides",
    description: "Small additions that complete the plate.",
    kind: "all",
    sortOrder: 70,
  },
  {
    id: "snacks",
    name: "Snacks",
    description: "Quick bites from the kitchen and oven.",
    kind: "all",
    sortOrder: 80,
  },
  {
    id: "drinks",
    name: "Drinks",
    description: "Something cool, warm or refreshing.",
    kind: "all",
    sortOrder: 90,
  },

  {
    id: "loaves",
    name: "Everyday loaves",
    description: "Soft, reliable loaves for the family table.",
    kind: "bread",
    sortOrder: 110,
  },
  {
    id: "specialty-bread",
    name: "Speciality bread",
    description: "Characterful crusts, grains and slow-proved loaves.",
    kind: "bread",
    sortOrder: 120,
  },
  {
    id: "bread-rolls",
    name: "Rolls & baguettes",
    description: "Fresh rolls and crisp baguettes for any meal.",
    kind: "bread",
    sortOrder: 130,
  },
  {
    id: "bread-bundles",
    name: "Bread bundles",
    description: "Thoughtful mixes for households, events and businesses.",
    kind: "bread",
    sortOrder: 140,
  },

  {
    id: "birthday-cakes",
    name: "Birthday cakes",
    description: "Joyful centrepieces for birthdays and small celebrations.",
    kind: "cake",
    sortOrder: 210,
  },
  {
    id: "celebration-cakes",
    name: "Celebration cakes",
    description: "Elegant cakes for milestones, gatherings and thank-yous.",
    kind: "cake",
    sortOrder: 220,
  },
  {
    id: "event-cakes",
    name: "Wedding & event cakes",
    description: "Designed to order after a personal consultation.",
    kind: "cake",
    sortOrder: 230,
  },
  {
    id: "pastries",
    name: "Pastries",
    description: "Buttery, flaky and fresh from the oven.",
    kind: "cake",
    sortOrder: 240,
  },
  {
    id: "desserts",
    name: "Desserts",
    description: "Small luxuries for after the meal.",
    kind: "cake",
    sortOrder: 250,
  },
  {
    id: "bundles",
    name: "Bundles & combos",
    description: "Curated selections that make sharing easy.",
    kind: "all",
    sortOrder: 300,
  },
];

export function getCategory(id: string): ProductCategory | undefined {
  return productCategories.find((category) => category.id === id);
}
