# Komal Kedarnath — personal site

A fully static Next.js site — home, about, work, blog, and sponsor pages —
deployed to GitHub Pages at [komalkedarnath.wiki](https://komalkedarnath.wiki).
The old kodekave.github.io address redirects there.

## Getting started

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## How it's put together

- **Pages** live in `src/app/(site)/` — home, `/about`, `/work`, `/blog`,
  `/sponsor`. Copy and bio content (ventures, stats, journey) is centralized
  in `src/lib/content.ts` — edit that file to change it.
- **Blog** posts are markdown files in `content/posts/*.md`, each with
  frontmatter:
  ```md
  ---
  title: Post title
  excerpt: One or two sentences shown on the blog index.
  date: "2026-08-20"
  published: true
  ---
  Post body in markdown.
  ```
  Add a new file there, rebuild, and it appears on `/blog`. Set
  `published: false` to keep a draft out of the build without deleting it.
- **Newsletter form** posts nobody anywhere until you set `SUBSTACK_URL` in
  `src/lib/site.ts`. Once set, the form keeps this site's styling and hands
  off to your Substack subscribe page with the address prefilled, where the
  visitor confirms in one click. Substack rejects cross-origin form POSTs, so
  a fully inline signup is not possible from a static site without embedding
  their iframe. Until the constant is filled in, the form says signup is not
  live yet rather than reporting a false success.
- **Sponsor form** still opens a `mailto:` to `profile.email`.
- There is **no admin panel and no database** — this is a static export
  (`output: 'export'` in `next.config.ts`). Editing content means editing
  files and pushing.

## SEO, GEO and AEO conventions

Read this before touching metadata — two of these are easy to break silently.

**Every page builds its own complete metadata** via `buildMetadata()` in
`src/lib/seo.ts`. Do not set `alternates`, `openGraph` or `twitter` in a
layout. Next merges metadata **shallowly**, so a layout-level
`alternates.canonical` is inherited by every route (which previously made all
seven pages canonicalise to the homepage, telling Google to de-index six of
them), and a page-level `openGraph` **replaces** the inherited object rather
than merging into it (which previously dropped `og:image` from both posts).
Adding a page means calling `buildMetadata({ path, title, description })`.

- Titles: 50-60 characters, leading with the query rather than the brand.
- Descriptions: 150-160 characters.
- `src/lib/site.ts` holds `SITE_URL`. Nothing else should hardcode the
  domain, so a change of address is a one-line change plus `public/CNAME` and
  the DNS records. The domain is registered at Porkbun, whose DNS holds four
  `A` and four `AAAA` records for GitHub Pages and a `www` CNAME to
  `kodekave.github.io`. The custom domain and HTTPS are set under the
  repository's Pages settings.
- `trailingSlash: true` is deliberate. Without it GitHub Pages serves both
  `/about` and `/about.html` with a 200, and 404s on `/about/`. Canonicals
  and the sitemap use the slashed form to match — keep them consistent.

**Structured data** lives in `src/lib/seo.ts`. The root layout emits one
`@graph` with `Person` and `WebSite` nodes carrying stable `@id`s; pages add
`Article`/`BlogPosting`, `BreadcrumbList`, `FAQPage`, `Service` and
`ItemList` nodes that reference `PERSON_ID` rather than restating the author.
Keep it that way so the whole site resolves to one entity. `profile.sameAs`
is the strongest entity-consolidation signal there is — add every profile you
control.

**Answer-engine optimisation.** Posts and guides open each section with a
sentence that stands alone as an answer, because that is the unit a featured
snippet or an AI answer extracts. Posts support `faqs:` in frontmatter, which
renders a visible FAQ block and emits `FAQPage` markup. `/llms.txt` and
`/feed.xml` are generated route handlers, so they stay in sync with content
automatically — no manual editing.

**Adding a post.** Frontmatter supports `title`, `excerpt` (make it 150-160
characters — it becomes the meta description), `date`, `updated`, `published`,
`tags` and `faqs`. Tags drive the related-post links at the foot of a post.

## Things still to fill in

Search the repo for `TODO(komal)`:

- `SUBSTACK_URL` in `src/lib/site.ts` — newsletter signup is inert until set.
- `url` on each entry in `ventures` in `src/lib/content.ts` — four companies
  are named but unlinked, which is the biggest remaining trust gap.
- `currentEmployerUrl` in `profile` — strengthens the `worksFor` schema.

## Publishing from the browser

No CMS, no admin login, no extra service to keep alive — GitHub's own editor
is the admin panel. It works on a phone.

**Write a new post**

1. [Open `content/posts` and add a file](https://github.com/kodekave/kodekave.github.io/new/main/content/posts)
2. Name it `lowercase-words-with-hyphens.md` — the filename becomes the URL
   (`/blog/lowercase-words-with-hyphens/`)
3. Paste the frontmatter from [`content/posts/_template.md`](https://github.com/kodekave/kodekave.github.io/blob/main/content/posts/_template.md)
   and write below it
4. "Commit changes" at the bottom. The site rebuilds and deploys itself in
   about two minutes.

**Edit an existing post** —
[browse the folder](https://github.com/kodekave/kodekave.github.io/tree/main/content/posts)
and click the pencil icon on any file.

**Edit the bookshelf** —
[open `content/books.md`](https://github.com/kodekave/kodekave.github.io/edit/main/content/books.md)
and append to the `books:` list. Each entry needs `title` and `author`;
`year`, `category`, `url`, `blurb` and `note` are optional. `note` is your own
take and replaces `blurb` on the page when filled in.

**Full editor** — press <kbd>.</kbd> on any GitHub page of this repo to open
VS Code in the browser, with the whole repo and a file tree. Better on a
laptop than the single-file editor; poor on a phone.

**Drafts** — set `published: false` to keep something out of the build without
deleting it. Files starting with `_` are ignored entirely.

### If a commit breaks something

`npm run build` runs `scripts/validate-content.mjs` first, so a malformed post
fails the deploy instead of publishing something broken. The Actions log names
the file and the problem, for example:

```
error    content/posts/my-post.md: date must be quoted YYYY-MM-DD, got `2026-1-5`
```

The live site keeps serving the last good version until you fix it and commit
again. Run `npm run validate` locally to check before pushing.

Validation also warns (without failing) when an excerpt drifts outside
150–160 characters or a post is under 300 words — the excerpt becomes the
page's meta description, so length matters there.

## Deploying

Every push to `main` triggers `.github/workflows/deploy.yml`, which runs
`npm run build` (a static export into `out/`) and publishes it to GitHub
Pages automatically. Nothing to run manually — just commit and push.

To preview the exact static output locally before pushing:

```bash
npm run build
npm run serve   # serves the out/ folder
```

## Adding your photos

`<Portrait>` takes an **extensionless base path** (`src="/images/hero"`) and
renders a `<picture>` that offers AVIF, WebP and JPEG at two widths. It
expects these files to exist:

```
public/images/hero-1x.avif   public/images/hero-2x.avif
public/images/hero-1x.webp   public/images/hero-2x.webp
public/images/hero-1x.jpg    public/images/hero-2x.jpg
```

Generate them all from one source photo:

```bash
python3 scripts/optimize-image.py ~/path/to/photo.jpg --name hero
```

Because `output: 'export'` disables the Next.js image optimiser, these
variants have to be real files — there is no server to resize on request.
Keep the full-resolution original **outside** `public/` so it never ships.
If the files are missing, the component falls back to an initials placeholder.

Crop framing and the navy/khaki duotone are still controlled by the
`objectPosition` and `tinted` props where `<Portrait>` is used. Pass
`priority` on the above-the-fold hero only — that is the LCP element.

## Social sharing image

`public/images/og-card.jpg` is the 1200x630 card for the home page and any
page without its own; `public/images/og/` holds one per page and post. All are
generated: if a heading or the home page's opening lines change, edit and run
`python3 scripts/brand-assets/og-pages.py`, then bump the `?v=` on the image
URLs (`src/lib/site.ts`, `src/lib/seo.ts`, the pages in `public/`) so link
previews fetch the new card. A portrait headshot must not be used here;
`summary_large_image` centre-crops it to a sliver.

## Wiring up real forms later

- **Newsletter**: already wired for Substack — set `SUBSTACK_URL` in
  `src/lib/site.ts` to your publication (e.g.
  `https://yourname.substack.com`) and it starts working. To switch provider
  instead, replace `substackSubscribeUrl()` in the same file; Buttondown and
  Kit both accept a plain cross-origin form POST, which Substack does not.
- **Sponsor inquiries**: `src/components/SponsorForm.tsx` still opens a
  `mailto:`. Point it at a form backend like Formspree, or keep the mailto if
  you're fine with inquiries landing directly in your inbox.

This is a static export with no server, so any integration has to be a
client-side call to a third-party endpoint, not a route on this site.
