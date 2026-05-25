import Link from "next/link";
import type { Article } from "@/lib/rss";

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
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

interface Props {
  article: Article;
  featured?: boolean;
}

export default function ArticleCard({ article, featured = false }: Props) {
  const color = categoryColors[article.category] || "#9ca3af";
  const label = categoryLabels[article.category] || article.category;

  if (featured) {
    return (
      <Link
        href={`/article/${article.category}/${article.id}`}
        style={{
          display: "block",
          background: "#111827",
          borderRadius: 10,
          overflow: "hidden",
          border: "1px solid #374151",
          transition: "transform 0.2s, border-color 0.2s",
        }}
      >
        {article.imageUrl && (
          <div
            style={{
              position: "relative",
              width: "100%",
              paddingTop: "52%",
              overflow: "hidden",
              background: "#1f2937",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.title}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
              loading="lazy"
            />
          </div>
        )}
        <div style={{ padding: "20px" }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 1,
              color,
            }}
          >
            {label}
          </span>
          <h2
            style={{
              fontSize: 20,
              fontWeight: 700,
              margin: "8px 0",
              color: "#f9fafb",
              lineHeight: 1.3,
            }}
          >
            {article.title}
          </h2>
          {article.description && (
            <p
              className="line-clamp-3"
              style={{ fontSize: 14, color: "#9ca3af", lineHeight: 1.6 }}
            >
              {article.description}
            </p>
          )}
          <div
            style={{
              marginTop: 12,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 12,
              color: "#6b7280",
            }}
          >
            <span>{article.source}</span>
            <span>·</span>
            <span>{formatDate(article.pubDate)}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/article/${article.category}/${article.id}`}
      style={{
        display: "flex",
        gap: 12,
        padding: "16px 0",
        borderBottom: "1px solid #1f2937",
      }}
    >
      {article.imageUrl && (
        <div
          style={{
            flexShrink: 0,
            width: 88,
            height: 66,
            borderRadius: 6,
            overflow: "hidden",
            background: "#1f2937",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.imageUrl}
            alt={article.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            loading="lazy"
          />
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 1,
            color,
          }}
        >
          {label}
        </span>
        <h3
          className="line-clamp-2"
          style={{
            fontSize: 15,
            fontWeight: 600,
            margin: "4px 0",
            color: "#f9fafb",
            lineHeight: 1.4,
          }}
        >
          {article.title}
        </h3>
        <span style={{ fontSize: 12, color: "#6b7280" }}>
          {article.source} · {formatDate(article.pubDate)}
        </span>
      </div>
    </Link>
  );
}
