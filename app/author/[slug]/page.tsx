import AuthorClient from "./AuthorClient";
import { getApiBase } from "../../../lib/env";
import { fetchSeoSettings, generatePageMetadata } from "../../../lib/generatePageMetadata";
import JsonLd from "../../components/JsonLd";

const BASE = getApiBase();

/* ---------- HELPERS ---------- */
function resolveImageUrl(rawPath: string | null | undefined) {
  if (!rawPath) return "";
  const img = String(rawPath).trim();
  if (/^(https?:)?\/\//i.test(img)) return img;

  if (img.startsWith("/static")) return `${BASE}/uploads${img}`;
  if (img.startsWith("/uploads/static")) return `${BASE}${img}`;
  return `${BASE}/uploads/static/${img}`;
}

function avatharImageUrl(img: string | null | undefined) {
  if (!img) return "";
  const imgStr = String(img).trim();
  if (/^(https?:)?\/\//i.test(imgStr)) return imgStr;

  const base = BASE.replace(/\/+$/, "");
  const normalized = imgStr.startsWith("/") ? imgStr.slice(1) : imgStr;
  return `${base}/${normalized}`;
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

async function getAuthorData(slug: string) {
  if (!BASE) return null;

  const json = await safeFetch(`${BASE}/api/posts/author/${encodeURIComponent(slug)}`);
  if (!json) return null;

  const payload = json?.data || {};
  const author = payload.author || null;
  let posts = Array.isArray(payload.posts) ? payload.posts : [];

  // Resolve images
  const resolvedPosts = posts.map((post: any) => ({
    ...post,
    feature_image: resolveImageUrl(post.feature_image),
  }));

  const resolvedAuthor = author
    ? {
        ...author,
        avatar: author.avatar ? avatharImageUrl(author.avatar) : null,
      }
    : null;

  return {
    author: resolvedAuthor,
    posts: resolvedPosts,
  };
}

/* ---------- SEO ---------- */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const seo = await fetchSeoSettings();
  const data = await getAuthorData(slug);

  if (!data || !data.author) {
    return generatePageMetadata({
      seo,
      title: "Author Not Found",
      description: "The requested author could not be found.",
    });
  }

  const { author } = data;

  return generatePageMetadata({
    seo,
    title: `${author.name} | Author`,
    description: author.profile?.bio || `Posts by ${author.name}`,
    image: author.avatar || undefined,
    urlType: "author",
    slug,
  });
}

/* ---------- PAGE ---------- */
export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getAuthorData(slug);

  if (!data || data.posts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 text-center">No posts found</h2>
          <p className="text-gray-600 mt-2 text-center">
            This author hasn&apos;t published any posts yet.
          </p>
        </div>
      </div>
    );
  }
  const seo = await fetchSeoSettings();
  const { jsonLd } = generatePageMetadata({
    seo,
    title: data?.author?.name || "Author",
    description: data?.author?.bio || "",
    urlType: "author",
    slug,
  });

  return (
    <>
    <JsonLd data={jsonLd} />
    <AuthorClient author={data.author} posts={data.posts} slug={slug} />
    </>
  );
}