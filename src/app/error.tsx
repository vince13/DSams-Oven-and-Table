"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="container-page py-20 text-center sm:py-28"><p className="eyebrow text-ember">A moment to reset</p><h1 className="display-title mt-4 text-4xl sm:text-5xl">Something didn’t quite come together.</h1><p className="mx-auto mt-6 max-w-lg text-base leading-8 text-muted">We couldn’t display this part of the demonstration. Try again, or return home. No real order or payment has been made.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><Button type="button" onClick={reset}>Try again</Button><ButtonLink href="/" variant="secondary">Return home</ButtonLink></div></section>;
}
