"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function CheckoutError({ reset }: { reset: () => void }) {
  return <section className="container-page py-16"><div role="alert" className="rounded-3xl border border-line bg-paper p-7 sm:p-10"><p className="eyebrow text-ember">Checkout temporarily unavailable</p><h1 className="display-title mt-4 text-4xl">Let’s try that again.</h1><p className="mt-5 max-w-xl leading-7 text-muted">We couldn’t load the demo checkout. No order or payment has been made, and this error has not cleared your cart.</p><div className="mt-6 flex flex-wrap gap-3"><Button onClick={reset}>Try again</Button><ButtonLink href="/cart" variant="secondary">Return to cart</ButtonLink></div></div></section>;
}
