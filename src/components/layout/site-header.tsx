"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, ShoppingBag, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";
import {
  desktopHeaderNav,
  desktopMoreNav,
  mobileNav,
  primaryShopNav,
  type SiteNavItem,
} from "@/lib/site-navigation";

function navIsActive(pathname: string, href: string) {
  const path = href.split("?")[0];
  return pathname === path || pathname.startsWith(`${path}/`);
}

function NavLink({
  item,
  pathname,
  className,
  onNavigate,
}: {
  item: SiteNavItem;
  pathname: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const active = navIsActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      onNavigate={onNavigate}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {item.label}
    </Link>
  );
}

export function SiteHeader({
  connected = false,
  placementNavItems = [],
}: {
  connected?: boolean;
  placementNavItems?: readonly SiteNavItem[];
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const menuOpen = openPath === pathname;
  const { itemCount, hydrated } = useCart();
  const firstMobileLink = useRef<HTMLAnchorElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const mobileDialog = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const trigger = menuTrigger.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenPath(null);
        return;
      }
      if (event.key === "Tab") {
        const links = mobileDialog.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (!links?.length) return;
        const first = links[0];
        const last = links[links.length - 1];
        if (event.shiftKey && (document.activeElement === first || !mobileDialog.current?.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !mobileDialog.current?.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => firstMobileLink.current?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      trigger?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) {
        setOpenPath(null);
        setMoreOpen(false);
      }
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!moreMenuRef.current?.contains(event.target as Node)) setMoreOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMoreOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  const closeMobile = () => setOpenPath(null);

  const placementDesktop = placementNavItems.filter(
    (item) => !desktopHeaderNav.some((existing) => existing.href === item.href),
  );
  const headerDesktopNav = [
    ...primaryShopNav,
    ...placementDesktop,
    ...desktopHeaderNav.slice(primaryShopNav.length),
  ];
  const placementMobile = placementNavItems.filter(
    (item) => !mobileNav.some((existing) => existing.href === item.href),
  );
  const headerMobileNav = [...mobileNav, ...placementMobile];

  const desktopLinkClass = (active: boolean) =>
    cn(
      "relative rounded-full px-2.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember xl:px-3",
      active ? "text-ember" : "text-cocoa/75 hover:bg-shell hover:text-cocoa",
    );

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-cocoa text-white">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px] font-medium tracking-wide">
          <p className="truncate text-white/75">
            {connected
              ? "Bakery, restaurant and celebrations · Order online"
              : "Preview site · Menu and checkout for testing only"}
          </p>
          <span className="hidden shrink-0 rounded-full border border-honey/40 px-3 py-1 font-semibold uppercase tracking-[0.14em] text-honey sm:inline-flex">
            {connected ? "Okposi, Ebonyi State" : "Demo experience"}
          </span>
        </div>
      </div>

      <div className="border-b border-line/80 bg-cream/95 backdrop-blur-md">
        <div className="container-page flex h-[72px] items-center justify-between gap-3 sm:h-[82px] sm:gap-5">
          <Logo />

          <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex">
            {headerDesktopNav.map((item) => {
              const active = navIsActive(pathname, item.href);
              return (
                <NavLink
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  className={desktopLinkClass(active)}
                />
              );
            })}
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-2.5 text-sm font-medium text-cocoa/75 hover:bg-shell hover:text-cocoa focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember xl:px-3",
                )}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((open) => !open)}
              >
                More
                <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform", moreOpen && "rotate-180")} />
              </button>
              {moreOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-line bg-paper p-2 shadow-card"
                >
                  {desktopMoreNav.map((item) => (
                    <Link
                      key={item.href}
                      role="menuitem"
                      href={item.href}
                      className="block rounded-xl px-3 py-2.5 text-sm font-medium text-cocoa hover:bg-shell"
                      onClick={() => setMoreOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/cart"
              aria-label={`Shopping cart with ${hydrated ? itemCount : 0} items`}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <ShoppingBag aria-hidden className="h-5 w-5" />
              {hydrated && itemCount > 0 ? (
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 text-[10px] font-bold text-white ring-2 ring-cream">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              ref={menuTrigger}
              onClick={() => setOpenPath((current) => (current === pathname ? null : pathname))}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember lg:hidden"
            >
              {menuOpen ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-navigation"
          ref={mobileDialog}
          className="fixed inset-x-0 bottom-0 top-[108px] overflow-y-auto border-b border-line bg-cream sm:top-[118px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <nav aria-label="Mobile navigation" className="container-page flex flex-col py-4">
            {headerMobileNav.map((item, index) => {
              const active = navIsActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  ref={index === 0 ? firstMobileLink : undefined}
                  href={item.href}
                  onNavigate={closeMobile}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between border-b border-line/70 py-3.5 font-display text-xl tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember sm:text-2xl",
                    active ? "text-ember" : "text-cocoa",
                  )}
                >
                  {item.shortLabel ?? item.label}
                  <ArrowUpRight aria-hidden className="h-5 w-5 shrink-0 text-muted" />
                </Link>
              );
            })}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onNavigate={closeMobile}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-cocoa/20 px-4 text-sm font-semibold text-cocoa"
              >
                View cart ({hydrated ? itemCount : 0})
              </Link>
              <Link
                href="/enquiries?type=custom-cake"
                onNavigate={closeMobile}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-ember px-4 text-sm font-semibold text-white"
              >
                Start enquiry
              </Link>
            </div>
            <button
              type="button"
              onClick={closeMobile}
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line px-4 text-sm font-semibold"
            >
              <X aria-hidden className="h-4 w-4" />
              Close navigation
            </button>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              {connected
                ? "Browse as a guest. Online payment is being connected and will be available shortly."
                : "Browse as a guest. No account is required in preview mode."}
            </p>
          </nav>
        </div>
      ) : null}
    </header>
  );
}