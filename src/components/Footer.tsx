import Link from "next/link";
import LocalTime from "@/components/LocalTime";
import { MEANING, PLATE_SVG } from "@/lib/kmark";
import { profile } from "@/lib/content";
import NewsletterForm from "./NewsletterForm";

/**
 * The pages that are not in the header, so they stay one click from anywhere.
 * Beyond usability this is the crawl path to the writing and the guide pages,
 * which are otherwise only reachable from in-body links.
 */
const more = [
  { href: "/blog/", label: "Writing" },
  { href: "/research/", label: "Research" },
  // static HTML in /public, so a plain anchor, not a client-side route
  { href: "/ventures/", label: "Ventures", plain: true },
  { href: "/journey/", label: "Journey" },
  { href: "/bookshelf/", label: "Bookshelf" },
  { href: "/founders-office-guide/", label: "Founder’s-office guide" },
  { href: "/cross-border-operations/", label: "Cross-border operations" },
  { href: "/privacy/", label: "Privacy" },
  { href: "/copyright/", label: "Copyright" },
];

const elsewhere = [
  { href: profile.linkedin, label: "LinkedIn", me: true },
  { href: "https://github.com/kodekave", label: "GitHub", me: true },
  { href: "https://orcid.org/0000-0003-4980-5945", label: "ORCID", me: true },
  // no address in the page: /rights.js opens the mail app when this is clicked
  { href: "/about/#hello", label: "Email", me: false, mail: "open" },
  { href: "/feed.xml", label: "RSS", me: false },
];

/**
 * The newsletter closes every page that has one: one centred line, one field,
 * one button. Under it the Kompound sign-off, the places she can be found, the
 * rest of the pages, and the colophon. The static pages (Home, Services, About,
 * Playbook, Dispatch) end with the same sign-off and link rows.
 */
export default function Footer() {
  return (
    <footer className="k-foot">
      <div id="newsletter" className="scroll-mt-20 border-b border-hair">
        <div className="mx-auto max-w-2xl px-6 py-20 text-center md:py-24">
          <p className="label label-dot justify-center text-ink-faint">The newsletter</p>
          <h2 className="font-display mt-6 text-[clamp(2.1rem,4.6vw,3.2rem)] leading-[1.05]">
            Get the next issue.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-ink-soft">
            Notes on founder&rsquo;s-office operations, GTM strategy, and building across
            borders &mdash; sent when there&rsquo;s something worth saying, not on a schedule.
          </p>
          <div className="mt-9">
            <NewsletterForm />
          </div>
        </div>
      </div>

      <div className="k-wrap k-signoff">
        <span
          className="k-big-mark"
          role="img"
          aria-label="Kompound HQ mark, with its three parts numbered"
          dangerouslySetInnerHTML={{ __html: PLATE_SVG }}
        />
        <p>
          {MEANING.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>

      <div className="k-wrap k-links">
        <a href="/dispatch/">Dry Powder Dispatch</a>
        {elsewhere.map((link) => (
          <a
            key={link.label}
            href={link.href}
            data-mail={link.mail}
            {...(link.href.startsWith("http")
              ? {
                  target: "_blank",
                  /* rel="me" marks these as profiles of the same person as the
                     site: the HTML counterpart to schema sameAs. */
                  rel: link.me ? "me noopener noreferrer" : "noopener noreferrer",
                }
              : {})}
          >
            {link.label}
          </a>
        ))}
      </div>

      <nav className="k-wrap k-more" aria-label="More pages">
        {more.map((link) =>
          link.plain ? (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ) : (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          )
        )}
      </nav>

      <div className="k-wrap k-colophon">
        <p>
          © {new Date().getFullYear()} {profile.name}.{" "}
          <Link href="/copyright/">All rights reserved.</Link>
        </p>
        <p>Set in Cormorant Garamond and Manrope. Figures drawn by code.</p>
        <p>
          India <LocalTime />
        </p>
      </div>
    </footer>
  );
}
