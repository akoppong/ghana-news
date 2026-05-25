import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ghanadaily.com";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ghana Daily – Latest Ghana News",
    template: "%s | Ghana Daily",
  },
  description:
    "Breaking news from Ghana – Politics, Business, Sports and more. Stay informed with Ghana Daily.",
  keywords: ["Ghana news", "Ghana politics", "Ghana business", "Ghana sports"],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: "Ghana Daily",
    locale: "en_GH",
    type: "website",
    url: SITE_URL,
    title: "Ghana Daily – Latest Ghana News",
    description:
      "Breaking news from Ghana – Politics, Business, Sports and more.",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "Ghana Daily – Latest Ghana News",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ghana Daily – Latest Ghana News",
    description:
      "Breaking news from Ghana – Politics, Business, Sports and more.",
    images: ["/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: "Ghana Daily",
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
    sameAs: [],
  });

  return (
    <html lang="en" className="h-full">
      <head>
        <Script
          id="org-schema"
          type="application/ld+json"
          strategy="beforeInteractive"
        >
          {orgSchema}
        </Script>
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
