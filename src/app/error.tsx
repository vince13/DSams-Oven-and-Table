"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="container-page py-20 text-center sm:py-28"><p className="eyebrow text-ember">Catalogue unavailable</p><h1 className="display-title mt-4 text-4xl sm:text-5xl">Online ordering is not open yet.</h1><p className="mx-auto mt-6 max-w-lg text-base leading-8 text-muted">The approved catalogue is unavailable, so sample products are not shown in its place. Try again later, or return home. No order or payment has been made.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Button type="button" onClick={reset}>Try again</Button><ButtonLink href="/" variant="secondary">Return home</ButtonLink></div></section>;
}
