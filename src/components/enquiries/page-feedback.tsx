"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";

export function SupportingPageLoading() {
  return <div className="container-page py-20"><div role="status" className="flex items-center gap-3 rounded-3xl border border-line bg-paper p-8 text-muted"><LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-ember" /><p>Preparing this page… No enquiry is being submitted.</p></div></div>;
}

export function SupportingPageError({ reset }: { reset: () => void }) {
  return <div className="container-page py-16"><section role="alert" className="max-w-2xl rounded-3xl border border-line bg-paper p-8 shadow-soft"><p className="eyebrow text-ember">A little pause</p><h1 className="mt-4 font-display text-4xl">We couldn’t prepare this page.</h1><p className="mt-5 leading-7 text-muted">The demonstration content could not be loaded. Try again to reload this section. Reloading may clear any unsaved form entries; no real enquiry is sent by this preview.</p><div className="mt-6 flex flex-wrap gap-4"><button type="button" onClick={reset} className="min-h-12 rounded-full bg-ember px-6 text-sm font-semibold text-white hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">Try again</button><Link href="/about" className="inline-flex min-h-12 items-center rounded-full border border-line px-6 text-sm font-semibold hover:bg-shell focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember">About the demo</Link></div></section></div>;
}
