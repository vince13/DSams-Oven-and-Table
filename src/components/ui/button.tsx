import Link from "next/link";
import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary:
    "bg-ember text-white shadow-[0_8px_24px_rgba(150,60,36,0.2)] hover:bg-ember-dark hover:shadow-[0_10px_30px_rgba(150,60,36,0.26)]",
  secondary:
    "border border-cocoa/20 bg-transparent text-cocoa hover:border-cocoa/40 hover:bg-cocoa/5",
  light:
    "bg-cream text-cocoa shadow-[0_8px_24px_rgba(40,35,30,0.12)] hover:bg-white",
  outlineLight:
    "border border-white/35 text-white hover:border-white/70 hover:bg-white/10",
  dark: "bg-cocoa text-white hover:bg-ink",
};

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
  ...props
}: React.ComponentProps<typeof import("next/link").default> & {
  variant?: keyof typeof variants;
}) {
  return (
    <Link href={href} className={cn(base, variants[variant], className)} {...props}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
}) {
  return (
    <button className={cn(base, variants[variant], className)} {...props}>
      {children}
    </button>
  );
}
