import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/**
 * robots.txt
 *
 * Search engines and the crawlers that fetch a page to answer a question and
 * link to it (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot,
 * Claude-User) stay allowed: being cited is distribution. The crawlers below
 * collect text to train models, which the /copyright page does not permit, so
 * they are asked to stay out. Google-Extended also covers grounding in the
 * Gemini apps; Google Search itself is not affected by it.
 *
 * robots.txt is a request. A crawler that ignores it is not stopped.
 */
const TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "CCBot",
  "Applebot-Extended",
  "meta-externalagent",
  "Bytespider",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
      {
        userAgent: TRAINING_CRAWLERS,
        disallow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
