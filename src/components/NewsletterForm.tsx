"use client";

import { useId, useState } from "react";
import { SUBSTACK_URL, substackSubscribeUrl } from "@/lib/site";

/**
 * Newsletter signup, drawn as an airmail envelope (`.env` in globals.css). The
 * address goes on the "To" line and the Dispatch postmark is the button that
 * posts it; Enter in the field does the same.
 *
 * Substack rejects cross-origin form POSTs, so a static site cannot subscribe
 * someone inline without embedding Substack's iframe. This hands off to the
 * Substack subscribe page with the address prefilled, where the visitor
 * confirms in one click.
 */
export default function NewsletterForm({
  compact = false,
}: {
  /** Under a heading of its own, where the sender's lines would say it twice. */
  compact?: boolean;
}) {
  // This component renders more than once per page (footer plus post CTA),
  // so the input id has to be unique or the labels point at the wrong field.
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "unconfigured">("idle");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = substackSubscribeUrl(email);
    if (!target) {
      setState("unconfigured");
      return;
    }
    setState("sent");
    window.location.href = target;
  }

  return (
    <div className="env-wrap">
      <form onSubmit={handleSubmit} className="env">
        <div className="env-stripes">
          <div className="env-face">
            {!compact && (
              <p className="env-from">
                From Kompound HQ
                <br />
                The next issue
              </p>
            )}
            <div className="env-to">
              <label htmlFor={fieldId}>
                To:<span className="sr-only"> your email address</span>
              </label>
              <input
                id={fieldId}
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="write your email here"
                aria-describedby={hintId}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p id={hintId} className="env-hint">
                Press the stamp to post it
              </p>
            </div>
            <button type="submit" className="env-stamp" aria-label="Subscribe">
              <svg viewBox="-212 -212 424 424" aria-hidden="true">
                <use href="/dpd-postmark.svg#mark" />
              </svg>
            </button>
          </div>
        </div>
      </form>

      <p aria-live="polite" className="mt-3 text-center text-[0.8125rem] leading-relaxed text-ink-faint">
        {state === "sent" && "Taking you to Substack to confirm…"}
        {state === "unconfigured" &&
          "Signup isn’t live yet — the newsletter launches shortly."}
        {state === "idle" &&
          (SUBSTACK_URL
            ? "One click to confirm on Substack. No spam, unsubscribe anytime."
            : "Launching shortly.")}
      </p>
    </div>
  );
}
