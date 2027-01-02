"use client";

import { useState } from "react";
import { Camera, Loader2, QrCode, RefreshCw } from "lucide-react";

interface UploadLinkState {
  url: string;
  qrSvg: string;
  expiresAt: string;
}

function safeQrDataUrl(svg: string): string | null {
  const trimmed = svg.trim();
  if (
    !trimmed.startsWith("<svg") ||
    !trimmed.endsWith("</svg>") ||
    trimmed.length > 200_000 ||
    /<\s*(script|foreignObject|iframe|object|embed)\b/i.test(trimmed)
  ) {
    return null;
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trimmed)}`;
}

export function MomentsUploadPanel({
  slug,
  eventName,
  uploadAvailable,
}: {
  slug: string;
  eventName: string;
  uploadAvailable: boolean;
}) {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error" | "closed">("idle");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState<UploadLinkState | null>(null);

  async function requestLink() {
    setState("loading");
    setMessage("");
    try {
      const response = await fetch(
        `/api/apps/moments/events/${encodeURIComponent(slug)}/upload-link`,
        { method: "POST", headers: { accept: "application/json" }, cache: "no-store" },
      );
      const payload = (await response.json().catch(() => null)) as
        | { code?: string; message?: string; url?: string; qrSvg?: string; expiresAt?: string }
        | null;
      if (response.status === 409) {
        setState("closed");
        setLink(null);
        setMessage(payload?.message ?? "Photo uploads are closed for this event.");
        return;
      }
      if (!response.ok || !payload) {
        setState("error");
        setMessage(payload?.message ?? "We could not prepare the photo upload link. Please try again.");
        return;
      }
      let url: URL | null = null;
      try {
        url = typeof payload.url === "string" ? new URL(payload.url) : null;
      } catch {
        url = null;
      }
      const qrSvg = typeof payload.qrSvg === "string" ? payload.qrSvg : "";
      const expiresAt = typeof payload.expiresAt === "string" ? payload.expiresAt : "";
      if (
        !url ||
        (url.protocol !== "https:" && url.protocol !== "http:") ||
        !url.pathname.startsWith("/moments/upload/") ||
        !safeQrDataUrl(qrSvg) ||
        !expiresAt
      ) {
        setState("error");
        setMessage("We could not prepare the photo upload link safely. Please try again.");
        return;
      }
      setLink({ url: url.toString(), qrSvg, expiresAt });
      setState("ready");
    } catch {
      setState("error");
      setMessage("Photo uploads are temporarily unavailable. Please try again.");
    }
  }

  if (!uploadAvailable) {
    return (
      <div className="rounded-2xl border border-line bg-shell/60 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Camera aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ember" />
          <div>
            <h2 className="font-display text-2xl text-cocoa">Photo uploads are closed</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Guest uploads for {eventName} are not open at the moment. The approved gallery remains
              available below.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const qrDataUrl = link ? safeQrDataUrl(link.qrSvg) : null;

  return (
    <div className="rounded-2xl border border-line bg-paper p-5 shadow-soft sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ember/10 text-ember">
          <Camera aria-hidden className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-ember">Share your photos</p>
          <h2 className="mt-2 font-display text-2xl text-cocoa sm:text-3xl">
            Were you there? Add your view of {eventName}.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Generate a private event upload link, then scan the QR code with your phone or open the
            upload page on this device. You can take a photo or choose one from your gallery. No D
            Sams or BOMI account is needed.
          </p>

          <div className="mt-5" aria-live="polite">
            {state === "idle" ? (
              <button
                type="button"
                onClick={requestLink}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <QrCode aria-hidden className="h-4 w-4" />
                Get upload QR code
              </button>
            ) : null}

            {state === "loading" ? (
              <span className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-cocoa">
                <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                Preparing your private upload link…
              </span>
            ) : null}

            {state === "error" ? (
              <div className="rounded-xl border border-ember/30 bg-ember/5 p-4">
                <p className="text-sm font-medium text-cocoa">{message}</p>
                <button
                  type="button"
                  onClick={requestLink}
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-cocoa/20 px-4 text-xs font-semibold text-cocoa transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  <RefreshCw aria-hidden className="h-3.5 w-3.5" />
                  Try again
                </button>
              </div>
            ) : null}

            {state === "closed" ? (
              <div className="rounded-xl border border-line bg-shell/60 p-4">
                <p className="text-sm font-medium text-cocoa">{message}</p>
              </div>
            ) : null}

            {state === "ready" && link && qrDataUrl ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="w-fit rounded-2xl border border-line bg-white p-3">
                  {/* BOMI-generated SVG QR; validated as inert SVG before embedding. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt={`QR code to upload photos to ${eventName}`}
                    width={180}
                    height={180}
                    className="h-[160px] w-[160px] sm:h-[180px] sm:w-[180px]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-cocoa">
                    Scan with your phone camera to upload
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Or open the upload page on this device. Link expires at{" "}
                    {new Date(link.expiresAt).toLocaleTimeString("en-NG", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                    . If it expires, generate a fresh code.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-full bg-ember px-5 text-sm font-semibold text-white transition-colors hover:bg-ember-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                    >
                      Open upload page
                    </a>
                    <button
                      type="button"
                      onClick={requestLink}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-cocoa/20 px-5 text-sm font-semibold text-cocoa transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                    >
                      <RefreshCw aria-hidden className="h-3.5 w-3.5" />
                      New code
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
