import Masthead from "@/components/Masthead";
import { profile, publication } from "@/lib/content";
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  jsonLdScript,
} from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/copyright",
  title: "Copyright and Use of This Site",
  description:
    "Who owns the writing, drawings, design and code on komalkedarnath.wiki, what you may do with them, and what needs written permission.",
});

/**
 * The rights page. The static pages, the Next pages, the feed and llms.txt all
 * point here. It must stay true: anything released under an open licence (the
 * TYCHO-6 repository, the published study) has to stay listed as an exception,
 * and so does any new third-party material.
 */
export default function CopyrightPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          jsonLdGraph(
            breadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Copyright", path: "/copyright" },
            ])
          )
        )}
      />

      <Masthead
        label="Copyright"
        breadcrumb={[
          { name: "Home", href: "/" },
          { name: "Copyright" },
        ]}
        title={<>Copyright and use.</>}
        lead={<>&copy; 2026 {profile.name}. All rights reserved.</>}
      />

      <section className="on-paper">
        <div className="mx-auto max-w-3xl px-6 py-20">
          <div className="prose-post">
            <h2>What is mine</h2>
            <p>
              I, {profile.name}, write and edit this site. The writing, drawings,
              diagrams, animations, page design, code and other work I produce
              here are mine, as are the photographs I took or hold the rights to.
              The exceptions are listed below.
            </p>

            <h2>What I don&rsquo;t claim</h2>
            <ul>
              <li>Facts and information that are already public.</li>
              <li>
                Quotations and material from sources I link to. They belong to
                their authors and publishers.
              </li>
              <li>
                Names, logos and trademarks of other people, companies, products
                and publications, and the titles of books.
              </li>
              <li>
                Marvel and DC character names that turn up on the home page. They
                are a fan&rsquo;s nod, belong to their owners, and imply no
                affiliation or endorsement.
              </li>
              <li>
                The typefaces Cormorant Garamond, Manrope and Courier Prime, used
                under the SIL Open Font License.
              </li>
              <li>
                Other people&rsquo;s open-source code, which stays under its own
                licence.
              </li>
            </ul>

            <h2>What I have released openly</h2>
            <p>
              Some of my work carries an open licence. That licence applies to
              it, and nothing on this page takes it back.
            </p>
            <ul>
              <li>
                The code, CAD, drawings and documents of the{" "}
                <a
                  href="https://github.com/kodekave/tycho-lunar-rover"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  TYCHO-6 lunar rover repository
                </a>
                : Apache License 2.0.
              </li>
              <li>
                The published study,{" "}
                <a
                  href={publication.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {publication.title}
                </a>
                : CC BY 4.0.
              </li>
            </ul>

            <h2>What you may do</h2>
            <ul>
              <li>Read it, and share a link to it.</li>
              <li>Quote a short passage, with my name and a link to the page.</li>
              <li>
                Index it in a search engine, or quote and cite it with a link
                when an AI assistant answers someone&rsquo;s question.
              </li>
            </ul>

            <h2>What needs my written permission</h2>
            <ul>
              <li>Copying or republishing a page, or a large part of one.</li>
              <li>Reusing the drawings, animations, design or code.</li>
              <li>
                Selling any of it, putting another name on it, passing yourself
                off as me or suggesting that I endorse you.
              </li>
              <li>
                Using any of it to train AI models, or mining its text or data
                for that purpose. I reserve those rights, including under Article
                4(3) of Directive (EU) 2019/790.
              </li>
            </ul>
            <p>
              When you copy a long passage from a page here, a line with my name
              and the page address may be added to what you copied.
            </p>

            <h2>Permission, and copies you find</h2>
            <p>
              To ask for permission, or to tell me my work has been copied,{" "}
              <a href="/about/#hello" data-mail="open">
                email me
              </a>
              . If you believe something here is yours and should be credited or
              removed, tell me the same way.
            </p>

            <p>Last updated: 3 December 2026.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
