// app/page.jsx
import HomeClient from "./HomeClient";
import { getApiBase } from "../lib/env";
import {
  fetchSeoSettings,
  generatePageMetadata,
} from "../lib/generatePageMetadata";
import JsonLd from "./components/JsonLd";

/* ---------- BASE URL ---------- */
const BASE = getApiBase();
const API_BASE = process.env.API_BASE; // ✅ use server env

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
    console.log("Fetching API:", url); // 👈 ADD THIS

    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      console.error("API status error:", res.status, "URL:", url);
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
export async function generateMetadata() {
  const seo = await fetchSeoSettings();
  return generatePageMetadata({ seo, urlType: "website" });
}

/* ---------- DATA ---------- */
async function getHomeData() {
  if (!API_BASE) {
    return {
      hero: null,
      headlines: [],
      slides: [],
      leftColumn: [],
      forYou: [],
      topicStrips: [],
      moreTopStories: [],
    };
  }

  const json = await safeFetch(`${API_BASE}/api/home`);
  const data = json?.data || {};

  const hero =
    Array.isArray(data.hero) && data.hero.length
      ? {
          ...data.hero[0],
          feature_image: resolveImageUrl(data.hero[0].feature_image),
        }
      : null;

  return {
    hero,

    headlines:
      data.headlines?.items ||
      data.headlines ||
      [],

    slides: [
      hero,
      ...(data.centerPosts || []).slice(0, 4).map((p) => ({
        ...p,
        feature_image: resolveImageUrl(p.feature_image),
      })),
    ].filter(Boolean),

    leftColumn: (data.leftColumn || []).map((p) => ({
      ...p,
      feature_image: resolveImageUrl(p.feature_image),
    })),

    forYou: (data.forYou || []).map((p) => ({
      ...p,
      feature_image: resolveImageUrl(p.feature_image),
    })),

    topicStrips: (data.topicStrips || []).map((strip) => ({
      ...strip,
      posts: (strip.posts || []).map((post) => ({
        ...post,
        feature_image: resolveImageUrl(post.feature_image),
      })),
    })),

    moreTopStories: (data.moreTopStories || []).map((p) => ({
      ...p,
      feature_image: resolveImageUrl(p.feature_image),
    })),
  };
}

/* ---------- PAGE ---------- */
export default async function Page() {
  const data = await getHomeData();
  const seo = await fetchSeoSettings();
  const {jsonLd} = generatePageMetadata({ seo, urlType: "website" });
  return (
    <>
    <JsonLd data={jsonLd} />
      <HomeClient {...data} />
    </>
  );
}