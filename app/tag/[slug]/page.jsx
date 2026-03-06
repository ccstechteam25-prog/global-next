import TagClient from "./TagClient";
import { getApiBase } from "../../../lib/env";
import JsonLd from "../../components/JsonLd";
import { fetchSeoSettings, generatePageMetadata } from "../../../lib/generatePageMetadata";

const BASE = getApiBase();

/* ---------- HELPERS ---------- */
function resolveImageUrl(rawPath) {
  if (!rawPath) return "";

  const img = String(rawPath).trim();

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

async function getTagData(slug) {
  if (!BASE) return null;

  const json = await safeFetch(`${BASE}/api/posts/tag/${encodeURIComponent(slug)}`);

  if (!json) return null;

  const payload = json?.data || {};
  const posts = Array.isArray(payload.posts) ? payload.posts : [];

  return {
    tag: payload.tag || null,
    posts: posts.map((post) => ({
      ...post,
      feature_image: resolveImageUrl(post.feature_image),
    })),
  };
}

/* ---------- SEO ---------- */
export async function generateMetadata({ params }) {
  const { slug } = await params;

  const data = await getTagData(slug);
  const seo = await fetchSeoSettings();

  return generatePageMetadata({
    seo,
    title: data?.tag?.name || "Tag",
    description: data?.tag?.description || "",
    urlType: "tag",
    slug,
  });
}

/* ---------- PAGE ---------- */
export default async function TagPage({ params }) {
  const { slug } = await params;
  const data = await getTagData(slug);

  if (!data || data.posts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 text-center">No posts found</h2>
          <p className="text-gray-600 mt-2 text-center">
            There are no posts available for this tag yet.
          </p>
        </div>
      </div>
    );
  }
  const seo = await fetchSeoSettings();
  const { jsonLd } = generatePageMetadata({
    seo,
    title: data?.tag?.name || "Tag",
    description: data?.tag?.description || "",
    urlType: "tag",
    slug,
  });

  return (
    <>
    <JsonLd data={jsonLd} />
    <TagClient tag={data.tag} posts={data.posts} slug={slug} /></>
  );
}