import Header from "@/components/Header";
import ArticleCard from "@/components/ArticleCard";
import Link from "next/link";
import { getAllArticles, getArticlesByCategory, CATEGORIES } from "@/lib/rss";

export const revalidate = 300;

const categoryColors: Record<string, string> = {
  politics: "#10b981",
  business: "#3b82f6",
  sports: "#ef4444",
};

export default async function HomePage() {
  const [allArticles, ...categoryArticles] = await Promise.all([
    getAllArticles(),
    ...CATEGORIES.map((c) => getArticlesByCategory(c.slug)),
  ]);

  const featured = allArticles.slice(0, 4);
  const latest = allArticles.slice(4, 16);

  return (
    <>
      <Header />
      <main
        style={{
          flex: 1,
          maxWidth: 1200,
          margin: "0 auto",
          padding: "24px 16px",
          width: "100%",
        }}
      >
        {/* Breaking ticker */}
        <div
          style={{
            background: "#f59e0b",
            borderRadius: 6,
            padding: "8px 16px",
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 12,
            overflow: "hidden",
          }}
        >
          <span
            style={{
              fontWeight: 800,
              fontSize: 12,
              color: "#000",
              whiteSpace: "nowrap",
              textTransform: "uppercase",
            }}
          >
            Breaking
          </span>
          <span
            style={{
              fontSize: 13,
              color: "#000",
              fontWeight: 500,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {featured[0]?.title ||
              "Latest Ghana news – stay informed with Ghana Daily"}
          </span>
        </div>

        {/* Featured grid */}
        {featured.length > 0 && (
          <section style={{ marginBottom: 40 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 16,
              }}
            >
              {featured.map((article, i) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  featured={i === 0}
                />
              ))}
            </div>
          </section>
        )}

        {/* Latest news */}
        <section style={{ marginBottom: 48 }}>
          <h2
            style={{
              fontSize: 18,
              fontWeight: 800,
              marginBottom: 4,
              paddingBottom: 12,
              borderBottom: "2px solid #f59e0b",
              color: "#f9fafb",
            }}
          >
            Latest News
          </h2>
          <div>
            {latest.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
            {latest.length === 0 && (
              <p style={{ color: "#9ca3af", padding: "20px 0" }}>
                Loading latest news...
              </p>
            )}
          </div>
        </section>

        {/* Category sections */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 32,
          }}
        >
          {CATEGORIES.map((cat, i) => {
            const articles = categoryArticles[i] || [];
            const color = categoryColors[cat.slug] || "#9ca3af";
            return (
              <section key={cat.slug}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 4,
                    paddingBottom: 12,
                    borderBottom: `2px solid ${color}`,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "#f9fafb",
                    }}
                  >
                    {cat.label}
                  </h2>
                  <Link
                    href={`/category/${cat.slug}`}
                    style={{ fontSize: 13, color, fontWeight: 600 }}
                  >
                    More →
                  </Link>
                </div>
                <div>
                  {articles.slice(0, 5).map((article) => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                  {articles.length === 0 && (
                    <p
                      style={{
                        color: "#9ca3af",
                        padding: "20px 0",
                        fontSize: 14,
                      }}
                    >
                      Fetching {cat.label.toLowerCase()} news...
                    </p>
                  )}
                </div>
              </section>
            );
          })}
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
          © {new Date().getFullYear()} Ghana Daily · Powered by Ghana&apos;s
          leading news sources
        </p>
      </footer>
    </>
  );
}
