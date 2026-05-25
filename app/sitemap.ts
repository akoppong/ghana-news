import type { MetadataRoute } from "next";
import { CATEGORIES, getArticlesByCategory } from "@/lib/rss";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ghanadaily.com";

export const revalidate = 300; // refresh every 5 minutes

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    ...CATEGORIES.map((cat) => ({
      url: `${SITE_URL}/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "hourly" as const,
      priority: 0.9,
    })),
  ];

  const articleResults = await Promise.allSettled(
    CATEGORIES.map((cat) => getArticlesByCategory(cat.slug))
  );

  const articlePages: MetadataRoute.Sitemap = [];
  for (let i = 0; i < CATEGORIES.length; i++) {
    const result = articleResults[i];
    if (result.status === "fulfilled") {
      for (const article of result.value) {
        articlePages.push({
          url: `${SITE_URL}/${CATEGORIES[i].slug}/${article.id}`,
          lastModified: new Date(article.pubDate),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  }

  return [...staticPages, ...articlePages];
}
