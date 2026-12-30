/** Owner-approved catalogue wording by website slug. Overrides stale BOMI import copy on the connected storefront. */
export interface CatalogueApprovedDescription {
  shortDescription: string;
  description: string;
  availabilityNote?: string;
  servingNote?: string;
  galleryNote?: string;
}

export const catalogueApprovedDescriptions: Record<string, CatalogueApprovedDescription> = {
  "party-jollof-rice": {
    "shortDescription": "Smoky tomato rice with your choice of protein.",
    "description": "Our party-style jollof is cooked with a rich tomato base and finished for that familiar smoky aroma. Choose a protein and add a fresh side.",
    "availabilityNote": "Made to order",
    "servingNote": "Serves one"
  },
  "jollof-and-grilled-fish": {
    "shortDescription": "Smoky rice with charred fish, vegetables and pepper sauce.",
    "description": "A generous plate of jollof rice paired with grilled fish, fresh vegetables and a bright pepper sauce. A composed dinner for a hungry appetite.",
    "availabilityNote": "Limited daily preparation",
    "servingNote": "Serves one"
  },
  "seafood-fried-rice": {
    "shortDescription": "A colourful pan of rice, vegetables and egg.",
    "description": "A colourful pan of fried rice tossed with vegetables and egg. A bright, satisfying addition to lunch or dinner.",
    "availabilityNote": "Made to order",
    "servingNote": "Serves one"
  },
  "grilled-chicken-and-couscous": {
    "shortDescription": "Chicken, couscous and colourful vegetables in a bowl.",
    "description": "Grilled chicken with fluffy couscous, colourful vegetables and a fresh finish. A balanced bowl for a relaxed lunch.",
    "availabilityNote": "Made to order",
    "servingNote": "Serves one"
  },
  "efo-riro-and-pounded-yam": {
    "shortDescription": "A bright tomato soup bowl with a green garnish.",
    "description": "A smooth roasted-tomato soup finished with a scatter of herbs. Pair this comforting bowl with a loaf from the bread shop.",
    "availabilityNote": "Freshly prepared",
    "servingNote": "Serves one"
  },
  "peppered-grilled-chicken": {
    "shortDescription": "Grill-marked chicken with vegetables and lemon.",
    "description": "Grill-marked chicken served with colourful vegetables and lemon. A generous plate from the restaurant collection.",
    "availabilityNote": "Made to order"
  },
  "smoky-suya-skewers": {
    "shortDescription": "Browned chicken wings with potato slices.",
    "description": "A sharing-style tray of browned chicken wings and potato slices. Add a drink and settle in for a relaxed meal.",
    "availabilityNote": "Prepared in limited batches"
  },
  "grilled-fish-and-plantain": {
    "shortDescription": "Fish with chunky potato chips, onion and lime.",
    "description": "A fish-and-chips plate with chunky potatoes, red onion and a squeeze of lime. Comfort food for a leisurely lunch.",
    "availabilityNote": "Subject to daily availability",
    "servingNote": "Serves one"
  },
  "noodles-and-fried-egg": {
    "shortDescription": "Avocado-topped toast with a sunny fried egg.",
    "description": "Golden toast topped with avocado and a sunny fried egg. A simple breakfast worth making time for.",
    "availabilityNote": "Breakfast service",
    "servingNote": "Serves one"
  },
  "cinnamon-pancake-stack": {
    "shortDescription": "A pancake stack with fruit and a syrup-style topping.",
    "description": "A generous pancake stack with berries, banana and a syrup finish. A sweet start to a slow morning.",
    "availabilityNote": "Breakfast service"
  },
  "golden-french-toast": {
    "shortDescription": "Golden toast with banana slices and blueberries.",
    "description": "Thick golden toast layered with banana and blueberries. A comforting breakfast to enjoy with a coffee.",
    "availabilityNote": "Breakfast service"
  },
  "golden-fried-plantain": {
    "shortDescription": "Golden potato pieces in a buffet-style serving tray.",
    "description": "Golden potato pieces, served as an easy side for grilled chicken, fish or a sharing plate.",
    "availabilityNote": "Prepared throughout the day"
  },
  "small-chops-selection": {
    "shortDescription": "Golden triangular pastries for a savoury snack.",
    "description": "Crisp golden samosas for a savoury snack or a little something to share. Filling options will be confirmed with the final menu.",
    "availabilityNote": "Serves 2–3"
  },
  "house-chapman": {
    "shortDescription": "A red-orange drink with a citrus garnish.",
    "description": "A bright red-orange citrus cooler with a fresh garnish. Choose a regular glass, a larger serving or a pitcher for the table.",
    "availabilityNote": "Served chilled"
  },
  "fresh-orange-juice": {
    "shortDescription": "An orange-coloured juice drink with citrus garnish.",
    "description": "A refreshing orange juice option, served chilled with a citrus garnish. An easy companion to breakfast.",
    "availabilityNote": "Prepared to order"
  },
  "tropical-smoothie": {
    "shortDescription": "A pink-red smoothie topped with berries.",
    "description": "A colourful berry smoothie with a fresh berry garnish. A cool, fruity addition to your order.",
    "availabilityNote": "Made to order"
  },
  "house-coffee": {
    "shortDescription": "A café coffee option illustrated by a shared coffee moment.",
    "description": "A warming cafe coffee for a quiet moment or a catch-up with friends. Pair it with a pastry from the oven.",
    "availabilityNote": "Available during café hours"
  },
  "classic-sandwich-loaf": {
    "shortDescription": "A sliced white loaf for sandwiches and toast.",
    "description": "A soft white sandwich loaf with a golden crust, made for toast, sandwiches and the family breakfast table. Choose a small or family size.",
    "availabilityNote": "Baked fresh daily"
  },
  "golden-seeded-loaf": {
    "shortDescription": "Rustic round loaves with visible seed toppings.",
    "description": "Rustic round loaves with textured, seed-topped crusts. A bakery favourite for sharing, slicing and toasting.",
    "availabilityNote": "Baked fresh daily"
  },
  "wholegrain-brown-loaf": {
    "shortDescription": "A flour-dusted round loaf with a scored crust.",
    "description": "A flour-dusted round loaf with a scored golden crust. Serve thick slices with soup or add your favourite breakfast toppings.",
    "availabilityNote": "Sliced on request"
  },
  "sliced-rye-loaf": {
    "shortDescription": "Rustic bread slices with a visibly seeded crumb.",
    "description": "Rustic slices with a visibly seeded crumb. A characterful loaf for toast, sandwiches and the breakfast table.",
    "availabilityNote": "Weekend preparation"
  },
  "artisan-baguette": {
    "shortDescription": "A golden selection of long loaves and bread rolls.",
    "description": "A golden selection of long loaves and bread rolls. An easy choice for a family meal, soup or sharing platter.",
    "availabilityNote": "Baked fresh daily"
  },
  "butter-breakfast-rolls": {
    "shortDescription": "A mixed selection inspired by A bakery display.",
    "description": "An assorted bread selection inspired by the bakery counter. Choose a six- or twelve-piece pack for breakfast or sharing.",
    "availabilityNote": "Morning bake"
  },
  "weekend-bread-box": {
    "shortDescription": "A sharing selection of assorted bakery breads.",
    "description": "A curated rotating selection of assorted breads for a slower weekend breakfast. The bakery-counter image illustrates the range, rather than exact box contents.",
    "availabilityNote": "Order 24 hours ahead",
    "servingNote": "Family selection"
  },
  "vanilla-celebration-cake": {
    "shortDescription": "A colourful layer cake with frosting and sprinkles.",
    "description": "A joyful sprinkle-covered layer cake for birthdays and celebrations. Choose your size and flavour; decoration and colours are illustrative.",
    "availabilityNote": "starting price",
    "servingNote": "Serves 8–12 as a starting size"
  },
  "chocolate-fudge-cake": {
    "shortDescription": "A chocolate-style cake with piped swirls and a drip finish.",
    "description": "A chocolate celebration cake with piped frosting swirls and a dark drip finish. Choose a size for your next special occasion.",
    "availabilityNote": "starting price"
  },
  "red-velvet-layer-cake": {
    "shortDescription": "Deep red cake layers separated by pale frosting.",
    "description": "Deep red cake layers with a generous pale frosting. A classic centrepiece for a birthday, gathering or thoughtful surprise.",
    "availabilityNote": "starting price"
  },
  "strawberry-dream-cake": {
    "shortDescription": "Pale cake layers with frosting and red berries.",
    "description": "Pale cake layers, soft frosting and a bright berry finish. A fresh-looking celebration cake for a smaller gathering.",
    "availabilityNote": "Seasonal fruit permitting"
  },
  "wedding-and-event-cake": {
    "shortDescription": "A tiered statement cake designed after consultation.",
    "description": "An elegant celebration cake for weddings and large occasions. Design, flavour, finishing and final price are confirmed through a personal consultation.",
    "availabilityNote": "Consultation required",
    "galleryNote": "Design inspiration only. These are different cakes, not additional views of one cake or a portfolio of D Sams work. Share your preferred direction in an enquiry; designs and availability are not confirmed."
  },
  "butter-croissants": {
    "shortDescription": "Flaky, golden and best enjoyed fresh.",
    "description": "Golden croissants with delicate pastry layers. Choose a pack of two or four and make a little room for coffee.",
    "availabilityNote": "Morning bake"
  },
  "cinnamon-rolls": {
    "shortDescription": "Spiral pastries with a dark swirl and light sugar dusting.",
    "description": "Swirled pastries with a dark filling and a light sugar dusting. A comforting treat for breakfast or an afternoon pause.",
    "availabilityNote": "Baked in small batches"
  },
  "chocolate-doughnuts": {
    "shortDescription": "Soft doughnuts with chocolate glaze and sprinkles.",
    "description": "A playful doughnut with a soft crumb and chocolate finish.",
    "availabilityNote": "Fresh daily"
  },
  "berry-cheesecake": {
    "shortDescription": "Creamy baked cheesecake with a berry finish.",
    "description": "A smooth, rich cheesecake with a biscuit base and bright berry topping.",
    "availabilityNote": "Weekend availability"
  },
  "bakery-cookies": {
    "shortDescription": "Soft-centred cookies baked in small batches.",
    "description": "A bakery cookie with a golden edge, soft centre and satisfying chocolate finish.",
    "availabilityNote": "Packed by the piece"
  },
  "the-sunday-table-bundle": {
    "shortDescription": "A sharing platter of rice, fish and skewers.",
    "description": "A sharing collection inspired by rice, fish, skewers and colourful vegetables. Portions and plating may vary.",
    "availabilityNote": "Order 24 hours ahead",
    "servingNote": "Serves 4–6"
  }
};
