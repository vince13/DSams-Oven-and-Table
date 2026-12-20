"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, ShoppingBag, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/restaurant", label: "Restaurant" },
  { href: "/bread", label: "Bread Shop" },
  { href: "/cakes", label: "Cakes & Pastries" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ connected = false }: { connected?: boolean }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;
  const { itemCount, hydrated } = useCart();
  const firstMobileLink = useRef<HTMLAnchorElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const mobileDialog = useRef<HTMLDivElement>(null);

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
    const closeOnDesktop = () => { if (desktop.matches) setOpenPath(null); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-cocoa text-white">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px] font-medium tracking-wide">
          <p className="truncate text-white/75">
            {connected
              ? "Bakery, restaurant and celebrations · Online ordering"
              : "Frontend demonstration · Sample menu, pricing and ordering"}
          </p>
          <span className="hidden shrink-0 rounded-full border border-honey/40 px-3 py-1 font-semibold uppercase tracking-[0.14em] text-honey sm:inline-flex">
            {connected ? "Okposi, Ebonyi State" : "Demo experience"}
          </span>
        </div>
      </div>

      <div className="border-b border-line/80 bg-cream/95 backdrop-blur-md">
        <div className="container-page flex h-[72px] items-center justify-between gap-5 sm:h-[82px]">
          <Logo />

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {navigation.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
                    active ? "text-ember" : "text-cocoa/75 hover:bg-shell hover:text-cocoa",
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden
                      className="absolute inset-x-4 -bottom-px h-0.5 rounded-full bg-ember"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/enquiries?type=custom-cake"
              className="hidden rounded-full border border-cocoa/20 px-4 py-2.5 text-xs font-semibold text-cocoa transition-colors hover:border-cocoa/40 hover:bg-cocoa/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember xl:inline-flex"
            >
              Custom order
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping cart with ${hydrated ? itemCount : 0} items`}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <ShoppingBag aria-hidden className="h-5 w-5" />
              {hydrated && itemCount > 0 && (
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 text-[10px] font-bold text-white ring-2 ring-cream">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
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

      {menuOpen && (
        <div
          id="mobile-navigation"
          ref={mobileDialog}
          className="fixed inset-x-0 bottom-0 top-[108px] overflow-y-auto border-b border-line bg-cream sm:top-[118px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <nav aria-label="Mobile navigation" className="container-page flex flex-col py-4">
            {navigation.map((item, index) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  ref={index === 0 ? firstMobileLink : undefined}
                  href={item.href}
                  onNavigate={() => setOpenPath(null)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between border-b border-line/70 py-4 font-display text-2xl tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
                    active ? "text-ember" : "text-cocoa",
                  )}
                >
                  {item.label}
                  <ArrowUpRight aria-hidden className="h-5 w-5 text-muted" />
                </Link>
              );
            })}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onNavigate={() => setOpenPath(null)}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-cocoa/20 px-4 text-sm font-semibold text-cocoa"
              >
                View cart ({hydrated ? itemCount : 0})
              </Link>
              <Link
                href="/enquiries?type=custom-cake"
                onNavigate={() => setOpenPath(null)}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-ember px-4 text-sm font-semibold text-white"
              >
                Custom order
              </Link>
            </div>
            <button type="button" onClick={() => setOpenPath(null)} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line px-4 text-sm font-semibold"><X aria-hidden className="h-4 w-4" />Close navigation</button>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              {connected
                ? "Browse as a guest. Payment is not taken on this website."
                : "Browse as a guest. No account or payment is required for this demonstration."}
            </p>
          </nav>
        </div>
      )}
    </header>
  );
}
