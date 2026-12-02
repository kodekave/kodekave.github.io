/**
 * The Kompound HQ mark as inline SVG, for the footer sign-off and the corner
 * button. Same drawings as the static pages (Home, Services, About, Playbook,
 * Dispatch in /public), so the sign-off looks the same on every page.
 *
 * The K is the founder, the orbit is the system that compounds around them,
 * the node is the one thing in motion. Colours come from `--mk` (line) and
 * `--mkn` (node), set in kompound.css for Night and Day.
 */

/** The footer figure: the mark with its three parts numbered by leader lines. */
export const PLATE_SVG =
  '<svg class="kmark" viewBox="-52 -32 202 156" aria-hidden="true" focusable="false">' +
  '<g><path d="M110.41 41.51A61 61 0 1 1 96.73 10.79" fill="none" stroke="var(--mk)" stroke-width="8.08" stroke-linecap="round"/>' +
  '<circle cx="105.73" cy="25.19" r="12.92" fill="var(--mkn)"/></g>' +
  '<g fill="none" stroke="var(--mk)" stroke-width="13.03" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M30 12V88"/><path d="M30 52A40 40 0 0 0 70 12"/><path d="M30 52L66 88"/></g>' +
  '<path class="mk-l" d="M30 76L-36 108"/><circle class="mk-p" cx="30" cy="76" r="1.8"/>' +
  '<circle class="mk-c" cx="-36" cy="108" r="11"/><text x="-36" y="113" text-anchor="middle">1</text>' +
  '<path class="mk-l" d="M-5.3 24.2L-36 -14"/><circle class="mk-p" cx="-5.3" cy="24.2" r="1.8"/>' +
  '<circle class="mk-c" cx="-36" cy="-14" r="11"/><text x="-36" y="-9" text-anchor="middle">2</text>' +
  '<path class="mk-l" d="M111 17L134 -16"/><circle class="mk-p" cx="111" cy="17" r="1.8"/>' +
  '<circle class="mk-c" cx="134" cy="-16" r="11"/><text x="134" y="-11" text-anchor="middle">3</text></svg>';

/** The corner button's mark: the orbit and node turn with the scroll position. */
export const CORNER_SVG =
  '<svg class="kmark" viewBox="-20 -20 140 140" aria-hidden="true" focusable="false">' +
  '<g class="orb"><path d="M110.41 41.51A61 61 0 1 1 96.73 10.79" fill="none" stroke="var(--mk)" stroke-width="8.08" stroke-linecap="round"/>' +
  '<circle cx="105.73" cy="25.19" r="12.92" fill="var(--mkn)"/></g>' +
  '<g fill="none" stroke="var(--mk)" stroke-width="13.03" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M30 12V88"/><path d="M30 52A40 40 0 0 0 70 12"/><path d="M30 52L66 88"/></g></svg>';

/** The three lines of the sign-off, in order. */
export const MEANING = [
  "The K is the founder.",
  "The orbit is the system that compounds around them.",
  "The node is the one thing in motion.",
] as const;
