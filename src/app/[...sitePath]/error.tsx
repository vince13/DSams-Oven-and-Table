"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function MomentsRouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="container-page py-20 text-center sm:py-28">
      <p className="eyebrow text-ember">Moments unavailable</p>
      <h1 className="display-title mt-4 text-4xl text-cocoa sm:text-5xl">
        We could not open this event.
      </h1>
      <p className="mx-auto mt-6 max-w-lg text-base leading-8 text-muted">
        The event gallery is temporarily unavailable. Try again, or return home. Online ordering and
        checkout are not affected.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset}>
          Try again
        </Button>
        <ButtonLink href="/" variant="secondary">
          Return home
        </ButtonLink>
      </div>
    </section>
  );
}
