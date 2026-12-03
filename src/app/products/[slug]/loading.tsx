export default function ProductLoading() {
  return (
    <div role="status" aria-label="Loading product" className="container-page py-10">
      <span className="sr-only">Setting the table. Loading product…</span>
      <div aria-hidden className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="aspect-square rounded-[1.8rem] bg-shell motion-safe:animate-pulse" />
        <div className="space-y-5 pt-6"><div className="h-4 w-32 rounded-full bg-line" /><div className="h-14 w-4/5 rounded-2xl bg-shell" /><div className="h-20 rounded-2xl bg-shell" /><div className="h-64 rounded-3xl bg-shell motion-safe:animate-pulse" /></div>
      </div>
    </div>
  );
}
