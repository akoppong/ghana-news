import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, getArticlesByCategory } from "@/lib/rss";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ghanadaily.com";

type Props = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) return {};

  const title = `${cat.label} News – Ghana Daily`;
  const description = `Latest ${cat.label} news from Ghana. Stay up to date with Ghana Daily.`;
  const url = `${SITE_URL}/${cat.slug}`;

  return {
    title: cat.label,
    description,
    alternates: { canonical: `/${cat.slug}` },
    openGraph: {
      title,
      description,
      url,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) notFound();

  const articles = await getArticlesByCategory(category);

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{cat.label} News</h1>
      <ul className="space-y-6">
        {articles.map((article) => (
          <li key={article.id} className="border-b pb-6">
            <a href={`/${category}/${article.id}`} className="group">
              {article.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-48 object-cover rounded mb-3"
                  loading="lazy"
                />
              )}
              <h2 className="text-xl font-semibold group-hover:underline">
                {article.title}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {article.source} ·{" "}
                {new Date(article.pubDate).toLocaleDateString("en-GH", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              {article.description && (
                <p className="text-gray-700 mt-2 line-clamp-3">
                  {article.description}
                </p>
              )}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
