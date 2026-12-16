import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/api";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Uplift: property rates and infrastructure signals",
    template: "%s | Uplift",
  },
  description:
    "Area reports for Indian property markets: asking and registered rates, ready reckoner values and the infrastructure projects that move prices, with every figure sourced.",
  applicationName: "Uplift",
  openGraph: { type: "website", siteName: "Uplift", locale: "en_IN" },
  twitter: { card: "summary" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            Uplift
          </Link>
          <span className="tagline">Areas, rates and signals</span>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <p>
            Uplift compiles public information for research. It is not financial, legal or investment advice and not
            an offer to buy or sell property. Verify every figure before acting on it.
          </p>
        </footer>
      </body>
    </html>
  );
}
