import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { CATEGORIES, getArticleById, getArticlesByCategory } from "@/lib/rss";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ghanadaily.com";

type Props = { params: Promise<{ category: string; articleId: string }> };

export async function generateStaticParams() {
  const params: { category: string; articleId: string }[] = [];
  for (const cat of CATEGORIES) {
    const articles = await getArticlesByCategory(cat.slug);
    for (const article of articles) {
      params.push({ category: cat.slug, articleId: article.id });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, articleId } = await params;
  const article = await getArticleById(category, articleId);
  if (!article) return {};

  const url = `${SITE_URL}/${category}/${articleId}`;
  const images = article.imageUrl
    ? [{ url: article.imageUrl, alt: article.title }]
    : [{ url: "/og-default.png", width: 1200, height: 630, alt: article.title }];

  return {
    title: article.title,
    description: article.description || undefined,
    alternates: { canonical: `/${category}/${articleId}` },
    openGraph: {
      title: article.title,
      description: article.description || undefined,
      url,
      type: "article",
      publishedTime: article.pubDate,
      section: category,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description || undefined,
      images: article.imageUrl ? [article.imageUrl] : ["/og-default.png"],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { category, articleId } = await params;
  const article = await getArticleById(category, articleId);
  if (!article) notFound();

  const cat = CATEGORIES.find((c) => c.slug === category);
  const pageUrl = `${SITE_URL}/${category}/${articleId}`;

  const newsArticleSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.description || undefined,
    url: pageUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    datePublished: article.pubDate,
    dateModified: article.pubDate,
    image: article.imageUrl
      ? [article.imageUrl]
      : [`${SITE_URL}/og-default.png`],
    author: {
      "@type": "Organization",
      name: article.source,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: "Ghana Daily",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
    },
    isPartOf: { "@type": "WebSite", name: "Ghana Daily", url: SITE_URL },
  });

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Script id="article-schema" type="application/ld+json" strategy="beforeInteractive">
        {newsArticleSchema}
      </Script>

      <nav className="text-sm text-gray-500 mb-4">
        <a href="/" className="hover:underline">Home</a>
        {" / "}
        <a href={`/${category}`} className="hover:underline capitalize">
          {cat?.label ?? category}
        </a>
      </nav>

      <h1 className="text-3xl font-bold leading-tight mb-3">{article.title}</h1>

      <p className="text-sm text-gray-500 mb-6">
        {article.source} ·{" "}
        <time dateTime={article.pubDate}>
          {new Date(article.pubDate).toLocaleDateString("en-GH", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </time>
      </p>

      {article.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full rounded-lg mb-6 object-cover max-h-96"
        />
      )}

      {article.description && (
        <p className="text-lg text-gray-700 leading-relaxed mb-8">
          {article.description}
        </p>
      )}

      <a
        href={article.link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors"
      >
        Read Full Article on {article.source} →
      </a>
    </main>
  );
}
