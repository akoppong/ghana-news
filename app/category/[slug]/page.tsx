import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Header from "@/components/Header";
import ArticleCard from "@/components/ArticleCard";
import { CATEGORIES, getArticlesByCategory } from "@/lib/rss";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return {};
  return {
    title: `${cat.label} News`,
    description: `Latest ${cat.label} news from Ghana`,
  };
}

const categoryColors: Record<string, string> = {
  politics: "#10b981",
  business: "#3b82f6",
  sports: "#ef4444",
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) notFound();

  const articles = await getArticlesByCategory(slug);
  const color = categoryColors[slug] || "#9ca3af";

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
            borderLeft: `4px solid ${color}`,
            paddingLeft: 16,
            marginBottom: 32,
          }}
        >
          <h1
            style={{
              fontSize: 32,
              fontWeight: 900,
              color: "#f9fafb",
              marginBottom: 4,
            }}
          >
            {cat.label}
          </h1>
          <p style={{ color: "#9ca3af", fontSize: 15 }}>
            Latest {cat.label.toLowerCase()} news from Ghana
          </p>
        </div>

        {/* Featured articles */}
        {articles.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 16,
              marginBottom: 32,
            }}
          >
            {articles.slice(0, 3).map((article, i) => (
              <ArticleCard key={article.id} article={article} featured={i === 0} />
            ))}
          </div>
        )}

        {/* Rest of articles */}
        <div>
          {articles.slice(3).map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>

        {articles.length === 0 && (
          <p style={{ color: "#9ca3af", textAlign: "center", padding: "60px 0" }}>
            Loading {cat.label.toLowerCase()} news...
          </p>
        )}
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
