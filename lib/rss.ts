import Parser from "rss-parser";

export interface Article {
  id: string;
  title: string;
  description: string;
  link: string;
  pubDate: string;
  category: string;
  imageUrl?: string;
  source: string;
}

export interface Category {
  slug: string;
  label: string;
  feeds: string[];
  color: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: "politics",
    label: "Politics",
    feeds: [
      "https://www.myjoyonline.com/category/politics/feed/",
      "https://citinewsroom.com/category/politics/feed/",
    ],
    color: "green",
  },
  {
    slug: "business",
    label: "Business",
    feeds: [
      "https://www.myjoyonline.com/category/business/feed/",
      "https://citinewsroom.com/category/business/feed/",
    ],
    color: "blue",
  },
  {
    slug: "sports",
    label: "Sports",
    feeds: [
      "https://www.myjoyonline.com/category/sports/feed/",
      "https://citinewsroom.com/category/sports/feed/",
    ],
    color: "red",
  },
];

const parser = new Parser({
  customFields: {
    item: [["media:content", "mediaContent", { keepArray: false }]],
  },
  timeout: 8000,
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 80);
}

function extractImage(item: Record<string, unknown>): string | undefined {
  const mediaContent = item["mediaContent"] as Record<string, Record<string, Record<string, string>>> | undefined;
  const mcUrl = mediaContent?.["$"]?.["url"];
  if (mcUrl) return String(mcUrl);
  const content = String(item["content:encoded"] || item["content"] || "");
  const imgMatch = content.match(/src="([^"]+\.(jpg|jpeg|png|webp)[^"]*)"/i);
  return imgMatch?.[1];
}

async function fetchFeed(url: string, categorySlug: string): Promise<Article[]> {
  try {
    const feed = await parser.parseURL(url);
    const source = feed.title || url;
    return (feed.items || []).slice(0, 10).map((item) => {
      const title = item.title || "Untitled";
      return {
        id: slugify(title) + "-" + Date.now().toString(36),
        title,
        description: item.contentSnippet || item.summary || "",
        link: item.link || "",
        pubDate: item.isoDate || item.pubDate || new Date().toISOString(),
        category: categorySlug,
        imageUrl: extractImage(item as unknown as Record<string, unknown>),
        source,
      };
    });
  } catch {
    return [];
  }
}

const cache = new Map<string, { data: Article[]; ts: number }>();
const TTL = 5 * 60 * 1000; // 5 minutes

export async function getArticlesByCategory(slug: string): Promise<Article[]> {
  const cached = cache.get(slug);
  if (cached && Date.now() - cached.ts < TTL) return cached.data;

  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return [];

  const results = await Promise.allSettled(
    cat.feeds.map((url) => fetchFeed(url, slug))
  );

  const articles: Article[] = [];
  const seen = new Set<string>();
  for (const r of results) {
    if (r.status === "fulfilled") {
      for (const a of r.value) {
        const key = a.title.toLowerCase().trim();
        if (!seen.has(key)) {
          seen.add(key);
          articles.push(a);
        }
      }
    }
  }

  // Re-assign stable IDs based on title slug
  const final = articles.slice(0, 20).map((a, i) => ({
    ...a,
    id: slugify(a.title) + "-" + i,
  }));

  cache.set(slug, { data: final, ts: Date.now() });
  return final;
}

export async function getAllArticles(): Promise<Article[]> {
  const all = await Promise.all(CATEGORIES.map((c) => getArticlesByCategory(c.slug)));
  return all.flat().sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );
}

export async function getArticleById(
  category: string,
  id: string
): Promise<Article | undefined> {
  const articles = await getArticlesByCategory(category);
  return articles.find((a) => a.id === id);
}
