import PostClient from "./PostClient";
import { getApiBase } from "../../../lib/env";
import { fetchSeoSettings, generatePageMetadata } from "../../../lib/generatePageMetadata";
import JsonLd from "../../components/JsonLd";


const BASE = getApiBase();

/* ---------- HELPERS ---------- */
function buildFeatureImagePath(img) {
  if (!img) return "";
  if (/^(https?:)?\/\//i.test(img)) return img;

  if (img.startsWith("/static")) return `${BASE}/uploads${img}`;
  if (img.startsWith("/uploads/static")) return `${BASE}${img}`;

  return `${BASE}/uploads/static/${img}`;
}

function slugify(s) {
  if (!s) return "";
  return String(s)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function sanitizeHtml(htmlString) {
  if (!htmlString && htmlString !== "") return "";

  // Basic server-side sanitization - remove dangerous tags
  return String(htmlString)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "");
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

async function getPostData(slug) {
  if (!BASE) return null;

  const json = await safeFetch(`${BASE}/api/posts/slug/${encodeURIComponent(slug)}`);

  if (!json) return null;

  const raw = json?.data || json;
  if (!raw) return null;

  const categoryObj = raw.category || {};

  return {
    ...raw,
    category: categoryObj,
    category_name: categoryObj.name || raw.category_name || "",
    category_slug: categoryObj.slug || slugify(categoryObj.name || ""),
    author: raw.author?.name || raw.author_name || "Unknown",
    author_username: raw.author?.username || raw.author_username || null,
    feature_image: buildFeatureImagePath(raw.feature_image),
    safeHtml: sanitizeHtml(raw.text_content || raw.content || raw.html || ""),
    moreTopStories: (raw.moreTopStories || []).map((post) => ({
      ...post,
      feature_image: buildFeatureImagePath(post.feature_image),
    })),
  };
}

/* ---------- SEO ---------- */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const seo = await fetchSeoSettings();
  const post = await getPostData(slug);


  return generatePageMetadata({
    seo,
    title: post.title,
    description: post.excerpt,
    image: post.feature_image,
    urlType: "post",
    slug: post.slug,
    author: post.author,
    publishedAt: post.created_at,
    updatedAt: post.updated_at,
    category: post.category,
    faqs: post.faqs,
  });
}
/* ---------- PAGE ---------- */
export default async function PostPage({ params }) {
  const { slug } = await params; // ✅ remove await

  const post = await getPostData(slug);
  const seo = await fetchSeoSettings();

  if (!post) {
    return (
      <div className="flex items-start justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mt-20">
          <h2 className="text-3xl font-bold text-gray-900">Not Found</h2>
          <p className="text-gray-600 mt-2">
            The article you&apos;re looking for doesn&apos;t exist.
          </p>
        </div>
      </div>
    );
  }

  const { jsonLd } = generatePageMetadata({
    seo,
    title: post.title,
    description: post.excerpt,
    image: post.feature_image,
    urlType: "post",
    slug: post.slug,
    author: post.author,
    publishedAt: post.created_at,
    updatedAt: post.updated_at,
    category: post.category,
    faqs: post.faqs,
  });

  return (
    <>
      {/* ✅ Inject structured data */}
     <JsonLd data={jsonLd} />

      <PostClient post={post} />
    </>
  );
}