import Link from "next/link";
import { CATEGORIES } from "@/lib/rss";

const categoryColors: Record<string, string> = {
  politics: "#10b981",
  business: "#3b82f6",
  sports: "#ef4444",
};

export default function Header() {
  return (
    <header
      style={{
        background: "#111827",
        borderBottom: "1px solid #374151",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 16px",
        }}
      >
        {/* Logo bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 0 8px",
          }}
        >
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                background: "#f59e0b",
                color: "#000",
                fontWeight: 900,
                fontSize: 18,
                padding: "4px 10px",
                borderRadius: 4,
                letterSpacing: 1,
              }}
            >
              GH
            </span>
            <span
              style={{
                fontWeight: 800,
                fontSize: 22,
                color: "#f9fafb",
                letterSpacing: -0.5,
              }}
            >
              Ghana Daily
            </span>
          </Link>
          <span style={{ fontSize: 12, color: "#9ca3af" }}>
            {new Date().toLocaleDateString("en-GH", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>

        {/* Category nav */}
        <nav style={{ display: "flex", gap: 0, borderTop: "1px solid #374151" }}>
          <Link
            href="/"
            style={{
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: 600,
              color: "#9ca3af",
              borderBottom: "2px solid transparent",
              transition: "color 0.2s",
            }}
          >
            Home
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              style={{
                padding: "10px 16px",
                fontSize: 13,
                fontWeight: 600,
                color: categoryColors[cat.slug] || "#9ca3af",
                borderBottom: `2px solid ${categoryColors[cat.slug] || "transparent"}`,
              }}
            >
              {cat.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
