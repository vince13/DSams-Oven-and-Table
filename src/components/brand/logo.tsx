import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  compact = false,
  variant = "transparent",
  className,
}: {
  compact?: boolean;
  variant?: "transparent" | "black";
  className?: string;
}) {
  const blackBackground = variant === "black";

  return (
    <Link
      href="/"
      aria-label="D Sams Oven and Table home"
      className={cn(
        "inline-flex shrink-0 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember",
        blackBackground && "bg-black p-3",
        className,
      )}
    >
      <Image
        src={blackBackground ? "/images/dsams-logo-black.jpg" : "/images/dsams-logo-transparent.png"}
        alt="D Sams Oven & Table"
        width={608}
        height={440}
        priority={!blackBackground}
        sizes={blackBackground ? (compact ? "160px" : "208px") : (compact ? "72px" : "(min-width: 640px) 100px, 89px")}
        className={cn(
          "object-contain",
          blackBackground
            ? (compact ? "h-auto w-40" : "h-auto w-52")
            : (compact ? "h-[52px] w-auto" : "h-16 w-auto sm:h-[72px]"),
        )}
      />
    </Link>
  );
}
