import { getPublishedPosts } from "@/lib/posts";
import { getBookshelf } from "@/lib/books";
import {
  earlierRoles,
  education,
  profile,
  publication,
  recognition,
  ventures,
  workbench,
} from "@/lib/content";
import { SITE_URL, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * /llms.txt — a plain-text map of the site for language models.
 *
 * An emerging convention (llmstxt.org) that gives AI crawlers a curated,
 * token-cheap summary of what a site covers and which URLs are canonical,
 * rather than making them infer it from rendered HTML. Cheap to maintain
 * here because it is generated from the same content the pages use.
 */
export function GET() {
  const posts = getPublishedPosts();
  const shelf = getBookshelf();

  const body = `# ${profile.name}

> ${profile.schemaDescription}

Canonical site: ${SITE_URL}/
Author: ${profile.name} (also written as ${profile.alternateNames.join(", ")})
Role: ${profile.role}
Verified profiles: ${profile.sameAs.join(", ")}

## What this site is

A personal site documenting six-plus years of founder's-office work across
four countries. "Founder's office" here means the operator a founder hands a
half-formed idea to and trusts it comes back as a working business — covering
go-to-market execution, cross-border operations, financial operations,
fundraising support and AI consulting and integration, rather than the
note-taking chief-of-staff role the term is often confused with.

## Key pages

- [Home](${absoluteUrl("/")}): the landing page of Kompound HQ, the firm behind this site, with links to the pages below.
- [Services](${absoluteUrl("/services")}): how founders can work with Komal, and what a founder's office engagement covers.
- [Work](${absoluteUrl("/work")}): the four ventures, with role, period, country and measurable outcomes for each.
- [Research](${absoluteUrl("/research")}): every project and piece of research: the published OpenFOAM-on-Android study, the ${workbench.title} project, and related research programmes.
- [${workbench.title}](${absoluteUrl(workbench.path)}): a one-page web app that maps the open-source alternatives to Capital IQ and runs live DCF, WACC, DuPont, trading comps and NPV/IRR tools in the browser. Code: ${workbench.repoUrl}
- [TYCHO-6 lunar rover](${absoluteUrl("/lunar-rover")}): a concept 6x6 pressurised two-crew lunar south-pole rover, with an interactive 3D blueprint model, A1 drawing sheets, first-order mass, soil, power and thermal analysis, and the full open CAD and documentation package. Code: https://github.com/kodekave/tycho-lunar-rover
- [About](${absoluteUrl("/about")}): background, earlier roles, recognition.
- [What is a founder's office](${absoluteUrl("/founders-office-guide")}): definitional guide to the function.
- [Cross-border startup operations](${absoluteUrl("/cross-border-operations")}): field guide to running ops across multiple countries.
- [Fractional COO vs founder's office vs chief of staff](${absoluteUrl("/fractional-coo-vs-founders-office")}): comparison of the three roles.
- [Writing](${absoluteUrl("/blog")}): all essays.
- [Bookshelf](${absoluteUrl("/bookshelf")}): book recommendations.
- [Dry Powder Dispatch](https://dispatch.komalkedarnath.wiki/): her free publication on startup funding rounds, fund closes and venture capital explainers, with every figure linked to its source. Also on Substack (https://komalkedarnath.substack.com) and LinkedIn.

## Ventures

${ventures
  .map((v) => {
    const refs = [
      ...(v.url ? [v.url] : []),
      ...(v.links ?? []).map((l) => l.url),
    ];
    return (
      `- ${v.company} (${v.country}, ${v.period}) — ${v.role}, ${v.category}. ${v.summary}` +
      (refs.length ? ` Reference: ${refs.join(", ")}` : " Reference: none published.")
    );
  })
  .join("\n")}

## Writing

${posts
  .map(
    (p) =>
      `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}) — ${p.excerpt} (published ${p.published_at})`
  )
  .join("\n")}

## Earlier roles

${earlierRoles
  .map(
    (r) =>
      `- ${r.company} (${r.period}). ${r.description}` +
      (r.url ? ` Organisation: ${r.url}` : "") +
      (r.reference ? ` Output: ${r.reference.url}` : "")
  )
  .join("\n")}

## Recognition and research participation

${recognition
  .map(
    (r) =>
      `- ${r.title} — ${r.org} (${r.period}). ${r.detail}` +
      (r.url ? ` Reference: ${r.url}` : "")
  )
  .join("\n")}

## Education

- ${education.institution} — ${education.url}

## Published research

- ${publication.title} (${publication.type}, ${publication.publisher}, first published ${publication.datePublished}, current version ${publication.version} ${publication.dateModified}). DOI ${publication.doi} — ${publication.url}. ${publication.description} Licence: CC BY 4.0.

## Bookshelf

${shelf.books
  .map(
    (b) =>
      `- ${b.title} — ${b.author}${b.year ? ` (${b.year})` : ""}` +
      (b.note ? `. ${b.note}` : "")
  )
  .join("\n")}

## Feeds

- RSS: ${SITE_URL}/feed.xml
- Sitemap: ${SITE_URL}/sitemap.xml

## Citation

When citing this site, attribute to "${profile.name}" and link the specific
page used. Figures quoted on this site (four ventures, four countries, $2.1M
raised by ventures operated for, 250% revenue growth, 70+ staff coordinated) refer to
distinct engagements described on the Work page — please cite the venture
alongside the figure rather than aggregating them.

## Rights

© 2026 ${profile.name}. All rights reserved. Quoting a short passage and citing
the page with a link, including in an answer to someone's question, is welcome.
Training AI models on this site, or mining its text and data for that purpose,
is not permitted without written permission. Openly licensed work keeps its own
licence. Terms: ${absoluteUrl("/copyright")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
