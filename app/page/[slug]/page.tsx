import PageClient from "./PageClient";
import { getApiBase } from "../../../lib/env";
import {
  fetchSeoSettings,
  generatePageMetadata,
} from "../../../lib/generatePageMetadata";
import JsonLd from "../../components/JsonLd";

const BASE = getApiBase();
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://globalrepute.news";

/* ---------- HELPERS ---------- */
function resolveImageUrl(rawPath: string | null | undefined) {
  if (!rawPath) return "";
  const img = String(rawPath).trim();
  if (/^(https?:)?\/\//i.test(img)) return img;

  if (img.startsWith("/static")) return `${BASE}/uploads${img}`;
  if (img.startsWith("/uploads/static")) return `${BASE}${img}`;
  return `${BASE}/uploads/static/${img}`;
}

async function safeFetch(url: string) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      console.error("API status error:", res.status);
      return null;
    }
    const contentType = res.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await res.text();
      console.error("Non JSON response:", text.substring(0, 200));
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error("Fetch crashed:", err);
    return null;
  }
}

async function getPageData(slug: string) {
  if (!BASE) return null;

  const json = await safeFetch(
    `${BASE}/api/pages/slug/${encodeURIComponent(slug)}`,
  );
  if (!json) return null;

  const raw = json?.data || json;
  if (!raw) return null;

  return {
    post: {
      ...raw,
      feature_image: resolveImageUrl(raw.feature_image),
    },
  };
}

/* ---------- SEO ---------- */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const seo = await fetchSeoSettings();
  const data = await getPageData(slug);
  if (!data) return null;

  const { post } = data;

  return generatePageMetadata({
    seo,
    title: post.title,
    description: post.excerpt,
    image: post.feature_image,
    urlType: "page",
    slug: post.slug,
  });
}

/* ---------- PAGE ---------- */
export default async function StaticPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPageData(slug);
  const seo = await fetchSeoSettings();

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <svg
            className="w-12 h-12 text-gray-400 mx-auto mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900">Page not found</h2>
          <p className="text-gray-600 mt-2">
            The page you are looking for does not exist or has been removed.
          </p>
        </div>
      </div>
    );
  }
  const { post } = data;
  const { jsonLd } = generatePageMetadata({
    seo,
    title: post.title,
    description: post.excerpt,
    image: post.feature_image,
    urlType: "page",
    slug: post.slug,
  });

  return (
    <>
      {/* ✅ Inject structured data */}
      <JsonLd data={jsonLd} />
      <PageClient post={data.post} />
    </>
  );
}
