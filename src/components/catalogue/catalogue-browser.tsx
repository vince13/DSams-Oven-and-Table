"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product, ProductCategory } from "@/types";
import { ProductGrid } from "@/components/product/product-grid";
import { productPriceRange } from "@/components/product/product-options";
import { cn } from "@/lib/utils";

const meals = ["breakfast", "lunch", "dinner"] as const;
const controlBase = "min-h-11 rounded-full border px-4 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember";
const control = cn(controlBase, "border-line bg-paper text-cocoa");

export function CatalogueBrowser({
  products,
  categories,
  showMealPeriods = false,
  title = "Find your favourite",
  connected = false,
}: {
  products: Product[];
  categories: ProductCategory[];
  showMealPeriods?: boolean;
  title?: string;
  connected?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [meal, setMeal] = useState("all");
  const [sort, setSort] = useState("recommended");
  const searchAndMeal = useMemo(() => {
    const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    return products.filter((product) => {
      const categoryName = categories.find((item) => item.id === product.categoryId)?.name ?? "";
      const text = `${product.name} ${product.shortDescription} ${categoryName} ${(product.tags ?? []).join(" ")}`.toLocaleLowerCase();
      return terms.every((term) => text.includes(term)) &&
        (meal === "all" || product.mealPeriods?.some((period) => period === meal));
    });
  }, [products, categories, query, meal]);
  const filtered = useMemo(() => {
    const results = searchAndMeal.filter((product) => category === "all" || product.categoryId === category);
    return [...results].sort((a, b) => {
      if (sort === "price-asc") return productPriceRange(a).minimum - productPriceRange(b).minimum;
      if (sort === "price-desc") return productPriceRange(b).minimum - productPriceRange(a).minimum;
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [searchAndMeal, category, sort]);
  const active = query !== "" || category !== "all" || meal !== "all" || sort !== "recommended";
  function reset() {
    setQuery("");
    setCategory("all");
    setMeal("all");
    setSort("recommended");
  }

  return (
    <section id="catalogue" aria-labelledby="catalogue-title" className="container-page scroll-mt-36 py-12 sm:py-16">
      <div className="mb-7 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow text-ember">A little something for everyone</p>
          <h2 id="catalogue-title" className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">{title}</h2>
        </div>
        <div className="relative w-full md:max-w-sm">
          <label htmlFor="catalogue-search" className="sr-only">Search this collection</label>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-muted" />
          <input id="catalogue-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search something delicious…" className={`${control} h-12 w-full pl-12 pr-4`} />
        </div>
      </div>

      {showMealPeriods && (
        <fieldset className="mb-6">
          <legend className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">What time is your table?</legend>
          <div className="flex flex-wrap gap-2">
            {["all", ...meals].map((period) => (
              <button key={period} type="button" aria-pressed={meal === period} aria-controls="catalogue-results" onClick={() => setMeal(period)} className={cn(controlBase, "capitalize transition-colors", meal === period ? "border-cocoa bg-cocoa text-white" : "border-line bg-paper text-cocoa hover:border-cocoa/40 hover:bg-shell")}>
                {period === "all" ? "All day" : period}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="border-y border-line py-5">
        <legend className="sr-only">Product category</legend>
        <div className="flex flex-wrap gap-2">
          {[{ id: "all", name: "All" }, ...categories].map((item) => {
            const count = item.id === "all" ? searchAndMeal.length : searchAndMeal.filter((product) => product.categoryId === item.id).length;
            return (
              <button key={item.id} type="button" aria-pressed={category === item.id} aria-controls="catalogue-results" onClick={() => setCategory(item.id)} className={cn(controlBase, "inline-flex items-center gap-2 transition-colors", category === item.id ? "border-ember bg-ember text-white" : "border-line bg-paper text-cocoa hover:border-ember/40 hover:bg-shell")}>
                {item.name}<span className={cn("text-xs tabular-nums", category === item.id ? "text-white/80" : "text-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted"><span className="font-semibold text-cocoa">{filtered.length}</span> of {products.length} {products.length === 1 ? "item" : "items"}{query.trim() ? ` matching “${query.trim()}”` : ""}</p>
          {active && <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-xs font-semibold text-ember underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ember"><X aria-hidden className="h-3.5 w-3.5" /> Clear filters</button>}
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal aria-hidden className="h-4 w-4 text-muted" />
          <label htmlFor="catalogue-sort" className="sr-only">Sort products</label>
          <select id="catalogue-sort" value={sort} onChange={(event) => setSort(event.target.value)} className={control}>
            <option value="recommended">Recommended</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>
      </div>

      <div id="catalogue-results">
        {filtered.length > 0 ? <ProductGrid products={filtered} categories={categories} /> : (
          <div className="rounded-3xl border border-dashed border-cocoa/20 bg-shell/50 px-6 py-16 text-center">
            <Search aria-hidden className="mx-auto mb-4 h-8 w-8 text-ember" />
            <h3 className="font-display text-3xl">Nothing on this table just yet.</h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">Try another category, a different meal period or a shorter search.{connected ? "" : " This is a sample catalogue, so some selections may be empty."}</p>
            <button type="button" onClick={reset} className="mt-6 min-h-12 rounded-full bg-ember px-6 text-sm font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember">Show all items</button>
          </div>
        )}
      </div>
      <p className="mt-7 text-xs leading-6 text-muted">{connected ? "Prices in NGN. “From” includes the lowest-priced required options. Prices and availability come from the published catalogue." : "Demonstration menu · Prices in NGN. “From” includes the lowest-priced required options. Photography, portions, prices and availability are illustrative, not confirmed business offerings."}</p>
    </section>
  );
}
