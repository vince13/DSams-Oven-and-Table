import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function ProductNotFound() {
  return (
    <section className="container-page py-20 text-center sm:py-28">
      <Search aria-hidden className="mx-auto h-9 w-9 text-ember" />
      <p className="eyebrow mt-6 text-ember">Not on the menu</p>
      <h1 className="display-title mt-4 text-4xl sm:text-5xl">This little delight is missing.</h1>
      <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-muted">This product is not available in the current catalogue. It has not been replaced with another item. There’s still plenty of good food to discover.</p>
      <Link href="/products" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"><ArrowLeft aria-hidden className="h-4 w-4" />Explore the collection</Link>
    </section>
  );
}
