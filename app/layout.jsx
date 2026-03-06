import Header from "./components/Header";
import Footer from "./components/Footer";
import { SeoProvider } from "./components/seoprovider";
import { fetchSeoSettings } from "../lib/generatePageMetadata";
import GoogleTagManager from "./components/GoogleTagManager";
import "./globals.css";

export default async function RootLayout({ children }) {
  const seoRes = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE}/api/site/seo`,
    { cache: "no-store" }
  );
  const seo = await seoRes.json();

  const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
  const favicon = seo?.data?.site_icon;
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          href={`${API_BASE}/${favicon}` }
        />
      </head>
      <body>
        {seo?.google_analytics_id && (
          <GoogleTagManager gtmId={seo.google_analytics_id} />
        )}
         <SeoProvider seo={seo?.data}>
          <Header logo={seo?.data?.logo} />
          {children}
          <Footer />
        </SeoProvider>
      </body>
    </html>
  );
}