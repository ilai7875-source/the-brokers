import type { MetadataRoute } from "next";
import { site } from "@/site.config";

export const dynamic = "force-static";

// מאפשרים במפורש לסורקי מנועי חיפוש ומנועי AI לקרוא את האתר.
// זה תנאי בסיסי להופעה בתשובות של ChatGPT, Gemini, Perplexity ו-Claude.
export default function robots(): MetadataRoute.Robots {
  const agents = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Google-Extended", "ClaudeBot", "Claude-SearchBot", "Applebot"];
  return {
    rules: [...agents.map((userAgent) => ({ userAgent, allow: "/" })), { userAgent: "*", allow: "/" }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
