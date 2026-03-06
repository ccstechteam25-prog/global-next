
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE||
  "http://localhost:4000";

/* ── helpers ── */

const cleanSlug = (slug = "") => String(slug).replace(/^\/+|\/+$/g, "");

export function buildImageUrl(img) {
  if (!img) return "";
  if (/^(https?:)?\/\//i.test(img)) return img;

  const BASE = `${API_BASE}`;
  const clean = img?.replace?.(/^\/+/, "") || "";

  if (clean.startsWith("uploads/")) return `${BASE}/${clean}`;
  if (clean.startsWith("site/"))    return `${BASE}/uploads/${clean}`;
  if (clean.startsWith("static/"))  return `${BASE}/uploads/${clean}`;

  return `${BASE}/uploads/static/${clean}`;
}

function buildCanonicalUrl({ siteUrl, urlType, slug }) {
  const s = cleanSlug(slug);
  switch (urlType) {
    case "post":     return `${siteUrl}/post/${s}`;
    case "category": return `${siteUrl}/category/${s}`;
    case "tag":      return `${siteUrl}/tag/${s}`;
    case "author":   return `${siteUrl}/author/${s}`;
    case "page":     return `${siteUrl}/${s}`;
    default:         return siteUrl;
  }
}

/* ── fetch site SEO settings (server-side, cached) ── */

export async function fetchSeoSettings() {
  try {
    const res = await fetch(`${API_BASE}/api/site/seo`, {
      next: { revalidate: 3600 }, // cache for 1 hour
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data || null;
  } catch {
    return null;
  }
}

/* ── structured data builders ── */

function buildOrganizationLd(seo, siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: seo.site_title,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: buildImageUrl(seo.logo),
    },
    sameAs: [
      seo.facebook_url,
      seo.twitter_url,
      seo.linkedin_url,
      seo.youtube_url,
    ].filter(Boolean),
  };
}

function buildArticleLd({ seo, canonicalUrl, finalTitle, finalDescription, finalImage, finalAuthor, publishedAt, updatedAt }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    headline: finalTitle,
    description: finalDescription,
    image: [finalImage],
    author: { "@type": "Person", name: finalAuthor },
    publisher: {
      "@type": "Organization",
      name: seo.site_title,
      logo: {
        "@type": "ImageObject",
        url: buildImageUrl(seo.logo),
        width: 600,
        height: 60,
      },
    },
    datePublished: publishedAt,
    dateModified: updatedAt || publishedAt,
  };
}

function buildBreadcrumbLd({ siteUrl, category, finalTitle, canonicalUrl }) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${siteUrl}/category/${cleanSlug(category.slug)}`,
      },
      { "@type": "ListItem", position: 3, name: finalTitle, item: canonicalUrl },
    ],
  };
}

function buildFaqLd(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/* ── MAIN EXPORT ── */

/**
 * Call this inside generateMetadata() in any Next.js page.
 * Returns a Next.js Metadata object + `jsonLd` array for <script> tags.
 *
 * @param {object} opts
 * @param {string}  opts.title
 * @param {string}  opts.description
 * @param {string}  [opts.author]
 * @param {string}  [opts.slug]
 * @param {string}  [opts.image]
 * @param {string}  [opts.urlType]   - "post"|"category"|"tag"|"author"|"page"|"website"
 * @param {object}  [opts.category]  - { name, slug } — post pages only
 * @param {string}  [opts.publishedAt]
 * @param {string}  [opts.updatedAt]
 * @param {Array}   [opts.faqs]
 * @param {boolean} [opts.noIndex]
 * @param {object}  [opts.seo]       - pass in result of fetchSeoSettings()
 * @returns {import("next").Metadata & { jsonLd: object[] }}
 */
export function generatePageMetadata({
  title,
  description,
  author,
  slug,
  image,
  urlType = "website",
  category,
  publishedAt,
  updatedAt,
  faqs = [],
  noIndex = false,
  seo,
}) {
  if (!seo) return { title: title || "Untitled", jsonLd: [] };

  const siteUrl = typeof seo.site_url === "string"
    ? seo.site_url.replace(/\/+$/, "")
    : "";

  const finalTitle       = title       || seo.seo_title       || seo.site_title;
  const finalDescription = description || seo.seo_description || seo.tagline || "";
  const finalAuthor      = author?.trim?.() || seo.site_title;
  const finalImage       = buildImageUrl(image || seo.logo);

  const shouldCanonicalize =
    slug && ["post", "category", "tag", "author", "page"].includes(urlType);

  const canonicalUrl = shouldCanonicalize
    ? buildCanonicalUrl({ siteUrl, urlType, slug })
    : siteUrl;

  /* ── JSON-LD blocks ── */
  const jsonLd = [buildOrganizationLd(seo, siteUrl)];

  if (urlType === "post") {
    jsonLd.push(buildArticleLd({ seo, canonicalUrl, finalTitle, finalDescription, finalImage, finalAuthor, publishedAt, updatedAt }));
    if (category) jsonLd.push(buildBreadcrumbLd({ siteUrl, category, finalTitle, canonicalUrl }));
    if (Array.isArray(faqs) && faqs.length) jsonLd.push(buildFaqLd(faqs));
  }

  /* ── Next.js Metadata object ── */
  return {
    title: `${finalTitle} - ${finalDescription}` ,
    description: finalDescription,
    authors: [{ name: finalAuthor }],
    robots: noIndex ? "noindex,follow" : undefined,

    alternates: shouldCanonicalize ? { canonical: canonicalUrl } : undefined,

    openGraph: {
      type: urlType === "post" ? "article" : "website",
      title: finalTitle,
      description: finalDescription,
      url: canonicalUrl,
      siteName: seo.site_title,
      images: finalImage ? [{ url: finalImage }] : undefined,
      ...(urlType === "post" && {
        publishedTime: publishedAt,
        modifiedTime: updatedAt || publishedAt,
        authors: [finalAuthor],
      }),
    },

    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: finalImage ? [finalImage] : undefined,
    },

    verification: seo.google_search_console_api_key
      ? { google: seo.google_search_console_api_key }
      : undefined,

    // Pass structured data back so the page can inject <script> tags
    jsonLd,
  };
}