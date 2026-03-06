import CategoryClient from "./CategoryClient";
import JsonLd from "../../components/JsonLd";
import { getApiBase } from "../../../lib/env";
import { fetchSeoSettings, generatePageMetadata } from "../../../lib/generatePageMetadata";


const BASE = getApiBase();
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

/* ---------- HELPERS ---------- */
function resolveImageUrl(img) {
  if (!img || !BASE) return "";
  if (/^(https?:)?\/\//i.test(img)) return img;

  if (img.startsWith("/static")) return `${BASE}/uploads${img}`;
  if (img.startsWith("/uploads/static")) return `${BASE}${img}`;

  return `${BASE}/uploads/static/${img}`;
}

async function safeFetch(url) {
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

/* ---------- SEO ---------- */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const seo = await fetchSeoSettings();
  const category = await getCategoryData(slug);

  return generatePageMetadata({
    seo,
    title: category?.category?.name,
    description: category?.category?.description,
    urlType: "category",
    slug: slug,
  });
  
}

/* ---------- DATA ---------- */
async function getCategoryData(slug) {
  if (!API_BASE) {
    return null;
  }

  const json = await safeFetch(`${API_BASE}/api/articles/today/${slug}`);

  if (!json) return null;

  // Resolve image URLs
  const resolvePostImage = (post) => ({
    ...post,
    feature_image: resolveImageUrl(post.feature_image),
  });

  return {
    category: json.category,
    heroPost: json.heroPost ? resolvePostImage(json.heroPost) : null,
    moreTopStories: (json.moreTopStories || []).map(resolvePostImage),
    discoverPosts: (json.discoverPosts || []).map(resolvePostImage),
    diveDeeper: (json.diveDeeper || []).map((section) => ({
      ...section,
      posts: (section.posts || []).map(resolvePostImage),
    })),
    moreStories: (json.moreStories || []).map(resolvePostImage),
    recommended: (json.recommended || []).map(resolvePostImage),
    headlines: (json.headlines || []).map(resolvePostImage),
  };
}

/* ---------- PAGE ---------- */
export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const data = await getCategoryData(slug);
  const seo = await fetchSeoSettings();

  if (!data) {
    return (
      <div className="flex items-start justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mt-20">
          <h2 className="text-3xl font-bold text-gray-900">Not Found</h2>
          <p className="text-gray-600 text-md mt-2">
            The article you&apos;re looking for doesn&apos;t exist.
          </p>
        </div>
      </div>
    );
  }

  const { jsonLd } = generatePageMetadata({
    seo,
    title: data?.category?.name,
    description: data?.category?.description,
    urlType: "category",
    slug: slug,
  });

  return (
    <>
     {/* ✅ Inject structured data */}
    <JsonLd data={jsonLd} />
    <CategoryClient {...data} slug={slug} />
    </>
  );
}