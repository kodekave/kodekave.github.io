import HeaderGauge from "@/components/HeaderGauge";
import ThemeToggle from "@/components/ThemeToggle";

/**
 * The header, as on the static pages (Home, Services, About, Playbook,
 * Dispatch): the Kompound HQ logo, the five pages, the Night / Day switch and
 * one button. All five pages are static HTML in /public, so these are plain
 * links and a click is a full page load, the same as between the static pages.
 * Writing, Research and the rest stay one click away in the footer.
 */
export default function Nav() {
  return (
    <header className="k-bar">
      <div className="k-wrap k-bar-in">
        <a className="k-logo" href="/">
          {/* Two plain images, one per theme; the stylesheet shows the right one. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="k-n" src="/brand/kompound-logo-night.svg" alt="Kompound HQ" width={176} height={25} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="k-d" src="/brand/kompound-logo-day.svg" alt="Kompound HQ" width={176} height={25} />
        </a>
        <nav className="k-nav" aria-label="Main">
          <a href="/services/">Services</a>
          <a href="/about/">About</a>
          <a href="/ventures/">Ventures</a>
          <a href="/playbook/">Playbook</a>
          <a href="/dispatch/" aria-label="Dry Powder Dispatch">
            <span className="k-pre">Dry Powder&nbsp;</span>Dispatch
          </a>
        </nav>
        <ThemeToggle />
        <a className="k-btn k-cta" href="/about/#hello">
          Say hello
        </a>
      </div>
      <HeaderGauge />
    </header>
  );
}
