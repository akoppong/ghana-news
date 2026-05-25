import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import {
  CATEGORIES,
  getArticlesByCategory,
  getArticleById,
} from "@/lib/rss";

export const revalidate = 300;

type Props = { params: Promise<{ category: string; slug: string }> };

export async function generateStaticParams() {
  const all = await Promise.all(
    CATEGORIES.map(async (cat) => {
      const articles = await getArticlesByCategory(cat.slug);
      return articles.map((a) => ({ category: cat.slug, slug: a.id }));
    })
  );
  return all.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const article = await getArticleById(category, slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description?.substring(0, 160),
    openGraph: {
      title: article.title,
      description: article.description?.substring(0, 160),
      images: article.imageUrl ? [article.imageUrl] : [],
      type: "article",
    },
  };
}

const categoryColors: Record<string, string> = {
  politics: "#10b981",
  business: "#3b82f6",
  sports: "#ef4444",
};

const categoryLabels: Record<string, string> = {
  politics: "Politics",
  business: "Business",
  sports: "Sports",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-GH", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default async function ArticlePage({ params }: Props) {
  const { category, slug } = await params;
  const article = await getArticleById(category, slug);
  if (!article) notFound();

  const color = categoryColors[category] || "#9ca3af";
  const label = categoryLabels[category] || category;

  // Fetch related articles (excluding current)
  const related = (await getArticlesByCategory(category))
    .filter((a) => a.id !== slug)
    .slice(0, 4);

  return (
    <>
      <Header />
      <main
        style={{
          flex: 1,
          maxWidth: 1200,
          margin: "0 auto",
          padding: "32px 16px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) 300px",
            gap: 40,
          }}
          className="article-grid"
        >
          {/* Article */}
          <article>
            {/* Breadcrumb */}
            <nav
              style={{
                fontSize: 13,
                color: "#9ca3af",
                marginBottom: 20,
                display: "flex",
                gap: 8,
                alignItems: "center",
              }}
            >
              <Link href="/" style={{ color: "#9ca3af" }}>
                Home
              </Link>
              <span>/</span>
              <Link
                href={`/category/${category}`}
                style={{ color }}
              >
                {label}
              </Link>
            </nav>

            {/* Category badge */}
            <span
              style={{
                display: "inline-block",
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 1,
                color: "#000",
                background: color,
                padding: "3px 10px",
                borderRadius: 4,
                marginBottom: 16,
              }}
            >
              {label}
            </span>

            {/* Title */}
            <h1
              style={{
                fontSize: "clamp(24px, 4vw, 36px)",
                fontWeight: 900,
                lineHeight: 1.2,
                color: "#f9fafb",
                marginBottom: 16,
              }}
            >
              {article.title}
            </h1>

            {/* Meta */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                fontSize: 13,
                color: "#9ca3af",
                marginBottom: 24,
                paddingBottom: 16,
                borderBottom: "1px solid #1f2937",
              }}
            >
              <span style={{ fontWeight: 600, color: "#f9fafb" }}>
                {article.source}
              </span>
              <span>·</span>
              <span>{formatDate(article.pubDate)}</span>
            </div>

            {/* Hero image */}
            {article.imageUrl && (
              <div
                style={{
                  borderRadius: 8,
                  overflow: "hidden",
                  marginBottom: 28,
                  background: "#1f2937",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  style={{
                    width: "100%",
                    maxHeight: 420,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>
            )}

            {/* Description */}
            {article.description && (
              <p
                style={{
                  fontSize: 18,
                  lineHeight: 1.8,
                  color: "#d1d5db",
                  marginBottom: 28,
                }}
              >
                {article.description}
              </p>
            )}

            {/* Read full article CTA */}
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: 10,
                padding: 24,
                textAlign: "center",
              }}
            >
              <p style={{ color: "#9ca3af", marginBottom: 16, fontSize: 14 }}>
                This is a summary. Read the full article on {article.source}.
              </p>
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  background: color,
                  color: "#fff",
                  fontWeight: 700,
                  padding: "12px 28px",
                  borderRadius: 8,
                  fontSize: 15,
                  textDecoration: "none",
                }}
              >
                Read Full Article →
              </a>
            </div>
          </article>

          {/* Sidebar: Related */}
          <aside>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 800,
                marginBottom: 16,
                paddingBottom: 10,
                borderBottom: `2px solid ${color}`,
                color: "#f9fafb",
              }}
            >
              More {label}
            </h3>
            {related.map((a) => (
              <Link
                key={a.id}
                href={`/article/${category}/${a.id}`}
                style={{
                  display: "block",
                  padding: "12px 0",
                  borderBottom: "1px solid #1f2937",
                }}
              >
                {a.imageUrl && (
                  <div
                    style={{
                      borderRadius: 6,
                      overflow: "hidden",
                      marginBottom: 8,
                      background: "#1f2937",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={a.imageUrl}
                      alt={a.title}
                      style={{
                        width: "100%",
                        height: 100,
                        objectFit: "cover",
                        display: "block",
                      }}
                      loading="lazy"
                    />
                  </div>
                )}
                <p
                  className="line-clamp-2"
                  style={{ fontSize: 14, fontWeight: 600, color: "#f9fafb", lineHeight: 1.4 }}
                >
                  {a.title}
                </p>
                <span style={{ fontSize: 12, color: "#6b7280" }}>
                  {a.source}
                </span>
              </Link>
            ))}
          </aside>
        </div>
      </main>

      <footer
        style={{
          background: "#111827",
          borderTop: "1px solid #374151",
          padding: "24px 16px",
          textAlign: "center",
          marginTop: 48,
        }}
      >
        <p style={{ fontSize: 13, color: "#6b7280" }}>
          © {new Date().getFullYear()} Ghana Daily
        </p>
      </footer>
    </>
  );
}
