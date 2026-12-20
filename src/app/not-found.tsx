import { Wheat } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return <section className="container-page py-20 text-center sm:py-28"><Wheat aria-hidden className="mx-auto h-12 w-12 text-ember" /><p className="eyebrow mt-6 text-ember">A little detour · 404</p><h1 className="display-title mx-auto mt-4 max-w-2xl text-4xl sm:text-6xl">Not on the menu.</h1><p className="mx-auto mt-6 max-w-lg text-base leading-8 text-muted">This page may have moved, or the product may no longer be available. It has not been replaced with another item. There’s still plenty to discover.</p><div className="mt-8 flex flex-wrap justify-center gap-3"><ButtonLink href="/">Back to the table</ButtonLink><ButtonLink href="/products" variant="secondary">Explore the collection</ButtonLink></div></section>;
}
