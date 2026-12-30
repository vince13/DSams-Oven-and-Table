export interface SiteNavItem {
  href: string;
  label: string;
  /** Shorter label for tight mobile rows */
  shortLabel?: string;
}

/** Primary shopping destinations — shown in header on all breakpoints (mobile menu includes all). */
export const primaryShopNav: SiteNavItem[] = [
  { href: "/restaurant", label: "Restaurant" },
  { href: "/bakery", label: "Bakery" },
  { href: "/bread", label: "Bread shop", shortLabel: "Bread" },
  { href: "/cakes", label: "Cakes & pastries", shortLabel: "Cakes" },
  { href: "/products", label: "Shop all", shortLabel: "Shop all" },
];

/** Secondary discovery — desktop dropdown / mobile menu continuation. */
export const secondaryNav: SiteNavItem[] = [
  { href: "/menu", label: "Full menu" },
  { href: "/about", label: "Our story" },
  { href: "/contact", label: "Contact" },
  { href: "/enquiries?type=custom-cake", label: "Custom orders", shortLabel: "Custom order" },
];

/** Inline desktop header: shop links plus About and Contact; Menu and custom orders in “More”. */
export const desktopHeaderNav: SiteNavItem[] = [
  ...primaryShopNav,
  { href: "/about", label: "Our story" },
  { href: "/contact", label: "Contact" },
];

export const desktopMoreNav: SiteNavItem[] = [
  { href: "/menu", label: "Full menu" },
  { href: "/enquiries?type=custom-cake", label: "Custom orders" },
];

export const mobileNav: SiteNavItem[] = [...primaryShopNav, ...secondaryNav];