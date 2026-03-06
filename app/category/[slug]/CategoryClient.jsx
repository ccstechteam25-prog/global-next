"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Tag,
  ArrowRight,
} from "lucide-react";

const MORE_TOP_STORIES_PAGE_SIZE = 15;

/* ---------- HELPERS ---------- */
function MoreDropdown({ items, label = "More" }) {
  const [open, setOpen] = useState(false);

  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 py-2 px-3 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
      >
        <span className="font-semibold text-sm">{label}</span>
        <ChevronDown
          className={`w-4 h-4 transform transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-48 bg-white shadow-xl border border-gray-200 rounded-lg z-20 overflow-hidden">
          {items.map((item, i) => (
            <Link
              key={i}
              href={`/${item.slug}`}
              className="block w-full text-left px-4 py-3 text-sm font-semibold hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 transition-all duration-200 border-b border-gray-100 last:border-b-0"
            >
              {item.name || item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const formatDateTime = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  return date
    .toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .replace(",", "");
};

const isNonEmptyArray = (a) => Array.isArray(a) && a.length > 0;

function stripHtmlToText(html) {
  if (!html && html !== "") return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html), "text/html");
    return doc.body.textContent || "";
  } catch (e) {
    return String(html).replace(/<[^>]*>/g, "");
  }
}

function truncatePlain(text, len = 60) {
  if (text == null) return "";
  const s = String(text).trim();
  if (s.length <= len) return s;
  return s.slice(0, len).trimEnd() + "…";
}

function htmlToTruncatedText(html, len = 30) {
  const plain = stripHtmlToText(html);
  return truncatePlain(plain, len);
}

function buildPostUrl(post = {}, defaultCategorySlug = "") {
  const postSlug = post.slug || post.postid || "";
  const catSlug ="post";
  const pathParts = [];
  if (catSlug) pathParts.push(encodeURIComponent(catSlug));
  if (postSlug) pathParts.push(encodeURIComponent(postSlug));
  return "/" + pathParts.join("/");
}

/* ---------- MAIN COMPONENT ---------- */
export default function CategoryClient({
  category,
  heroPost,
  moreTopStories = [],
  discoverPosts = [],
  diveDeeper = [],
  moreStories = [],
  recommended = [],
  headlines = [],
  slug,
}) {
  const [mtsPage, setMtsPage] = useState(1);

  // Pagination calculations for "More Top Stories"
  const totalMtsPosts = Array.isArray(moreTopStories) ? moreTopStories.length : 0;
  const totalMtsPages =
    totalMtsPosts > 0 ? Math.ceil(totalMtsPosts / MORE_TOP_STORIES_PAGE_SIZE) : 1;
  const safeMtsPage = Math.min(Math.max(mtsPage, 1), totalMtsPages);
  const startMts = (safeMtsPage - 1) * MORE_TOP_STORIES_PAGE_SIZE;
  const visibleMoreTopStories = Array.isArray(moreTopStories)
    ? moreTopStories.slice(startMts, startMts + MORE_TOP_STORIES_PAGE_SIZE)
    : [];

  const handleMtsPageChange = (newPage) => {
    setMtsPage((prev) => {
      if (newPage < 1) return 1;
      if (newPage > totalMtsPages) return totalMtsPages;
      return newPage;
    });
  };

  const NAV_ITEMS = (Array.isArray(diveDeeper) ? diveDeeper : [])
    .map((d) => d && d.subcategory)
    .filter(Boolean)
    .map((sub) => ({
      id: sub.id,
      label: sub.name,
      slug: sub.slug,
    }));

  const mdPrimaryNav = NAV_ITEMS.slice(0, 4);
  const mdMoreNav = NAV_ITEMS.slice(4);

  const smPrimaryNav = NAV_ITEMS.slice(0, 3);
  const smMoreNav = NAV_ITEMS.slice(3);

  return (
    <div className="relative bg-white font-sans antialiased leading-normal min-h-[380px]">
      <div className="bg-gradient-to-r from-[#005086] to-[#005093] h-[320px] sm:h-[380px] lg:h-[450px]" />

      <div className="md:px-15 -mt-[300px] sm:-mt-[350px] lg:-mt-[420px] mx-4 sm:mx-8 lg:mx-10 flex justify-center item-center sm:flex sm:justify-center sm:item-center md:flex md:justify-center md:item-center">
        <div className="bg-white px-2 md:px-10 pt-6 md:pt-8 pb-10">
          <header className="flex flex-col gap-4 md:gap-6 border-b-2 border-gray-100">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight font-black text-gray-900">
              {category?.name || "Section"}
            </h1>

            {/* Navigation */}
            <nav className="text-sm sm:text-base md:text-lg font-bold text-gray-800">
              <div className="hidden lg:flex items-center gap-8">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.id}
                    href={`/${item.slug}`}
                    className="relative py-2 text-gray-700 hover:text-blue-600 transition-colors duration-200 group"
                  >
                    {item.label}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:w-full transition-all duration-300" />
                  </Link>
                ))}
              </div>

              <div className="hidden md:flex lg:hidden flex-wrap items-center gap-6">
                {mdPrimaryNav.map((item, idx) => (
                  <Link
                    key={item.id}
                    href={`/${item.slug}`}
                    className={
                      "relative py-2 transition-colors duration-200 group " +
                      (idx === 0
                        ? "text-blue-700 font-extrabold"
                        : "text-gray-700 hover:text-blue-600")
                    }
                  >
                    {item.label}
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:opacity-100 opacity-0 transition-opacity duration-300" />
                  </Link>
                ))}

                {isNonEmptyArray(mdMoreNav) && <MoreDropdown items={mdMoreNav} />}
              </div>

              <div className="flex flex-wrap items-center gap-4 md:hidden">
                {smPrimaryNav.map((item, idx) => (
                  <Link
                    key={item.id}
                    href={`/${item.slug}`}
                    className={
                      "relative py-2 transition-colors duration-200 group " +
                      (idx === 0
                        ? "text-blue-700 font-extrabold"
                        : "text-gray-700 hover:text-blue-600")
                    }
                  >
                    {item.label}
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover:opacity-100 opacity-0 transition-opacity duration-300" />
                  </Link>
                ))}

                {isNonEmptyArray(smMoreNav) && <MoreDropdown items={smMoreNav} />}
              </div>
            </nav>
          </header>

          {!heroPost ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                No featured article found
              </h2>
              <p className="text-gray-600 mt-3">
                We couldn't find a featured article for this section right now.
              </p>
            </div>
          ) : (
            <>
              <section className="mt-2 grid gap-8 lg:grid-cols-[3fr_1fr]">
                <article className="mb-8">
                  <div className="flex flex-col gap-6">
                    {/* Hero Image */}
                    <Link
                      href={buildPostUrl(heroPost, category?.slug)}
                      className="group overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300"
                    >
                      <img
                        src={heroPost.feature_image}
                        alt={heroPost.feature_image_alt || heroPost.title}
                        loading="lazy"
                        className="w-full h-[240px] sm:h-[320px] md:h-[400px] lg:h-[500px] object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    {/* Article Title & Meta */}
                    <div className="px-2">
                      <Link href={buildPostUrl(heroPost, category?.slug)}>
                        <h2 className="text-2xl sm:text-3xl lg:text-5xl font-black text-gray-900 leading-tight hover:text-blue-700 transition-colors duration-200">
                          {heroPost.title}
                        </h2>
                      </Link>

                      <div className="mt-4 flex items-center gap-4 text-sm text-gray-600 flex-wrap">
                        {heroPost.tags?.[0] && (
                          <Link
                            href={`/tag/${heroPost.tags?.[0]?.slug || ""}`}
                            className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold hover:bg-blue-200 transition-colors duration-200"
                          >
                            <Tag className="w-4 h-4" />
                            {heroPost.tags?.[0]?.name}
                          </Link>
                        )}
                        {heroPost.created_at && (
                          <div className="flex items-center gap-2 text-gray-500">
                            <Clock className="w-4 h-4" />
                            {formatDateTime(heroPost.created_at)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* MORE TOP STORIES with pagination */}
                  {isNonEmptyArray(moreTopStories) && (
                    <section className="mt-12 pt-8 border-t-2 border-gray-100">
                      <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-6">
                        More Top Stories
                      </h2>

                      <ul className="space-y-4">
                        {visibleMoreTopStories.map((story) => (
                          <li
                            key={story.postid}
                            className="flex gap-4 rounded-lg hover:bg-gray-50 transition-colors duration-200 group"
                          >
                            <Link
                              href={buildPostUrl(story, category?.slug)}
                              className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200 shadow-md group-hover:shadow-lg transition-shadow duration-200"
                            >
                              {story.feature_image ? (
                                <img
                                  src={story.feature_image}
                                  alt={story.feature_image_alt || story.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                              ) : (
                                <span className="sr-only">Story image</span>
                              )}
                            </Link>

                            <div className="flex-1 min-w-0">
                              <Link href={buildPostUrl(story, category?.slug)}>
                                <span className="text-base sm:text-lg md:text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors duration-200 line-clamp-2">
                                  {story.title}
                                </span>
                                <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                                  {htmlToTruncatedText(story.meta_description, 40)}
                                </p>

                                <div className="mt-3 flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                                  {story.tags?.[0] && (
                                    <Link
                                      href={`/tag/${story.tags?.[0]?.slug || ""}`}
                                      className="font-semibold text-blue-600 hover:text-blue-700"
                                    >
                                      {story.tags?.[0]?.name}
                                    </Link>
                                  )}
                                  <span>{formatDateTime(story.created_at)}</span>
                                </div>
                              </Link>
                            </div>
                          </li>
                        ))}
                      </ul>

                      {/* Pagination for More Top Stories */}
                      {totalMtsPosts > 0 && (
                        <div className="mt-8 flex items-center justify-center gap-2 flex-wrap">
                          <button
                            onClick={() => handleMtsPageChange(safeMtsPage - 1)}
                            disabled={safeMtsPage === 1}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                              safeMtsPage === 1
                                ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                                : "bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white"
                            }`}
                          >
                            <ChevronLeft className="w-4 h-4" />
                            Prev
                          </button>

                          <div className="flex gap-1">
                            {Array.from({ length: totalMtsPages }, (_, i) => i + 1).map(
                              (pageNum) => (
                                <button
                                  key={pageNum}
                                  onClick={() => handleMtsPageChange(pageNum)}
                                  className={`px-3 py-2 rounded-lg font-semibold transition-all duration-200 ${
                                    pageNum === safeMtsPage
                                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                  }`}
                                >
                                  {pageNum}
                                </button>
                              )
                            )}
                          </div>

                          <button
                            onClick={() => handleMtsPageChange(safeMtsPage + 1)}
                            disabled={safeMtsPage === totalMtsPages}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                              safeMtsPage === totalMtsPages
                                ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                                : "bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white"
                            }`}
                          >
                            Next
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </section>
                  )}

                  {/* Discover Section */}
                  {isNonEmptyArray(discoverPosts) && (
                    <section className="py-12 mt-12 border-t-2 border-gray-100">
                      <h2 className="text-2xl md:text-3xl font-serif italic font-bold text-gray-900 mb-8">
                        Discover
                      </h2>

                      <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible pb-2">
                        {discoverPosts.map((item, i) => (
                          <div
                            key={i}
                            className="flex flex-col flex-shrink-0 w-80 sm:w-96 md:w-auto group"
                          >
                            <Link href={buildPostUrl(item, category?.slug)}>
                              <div className="rounded-lg overflow-hidden shadow-lg group-hover:shadow-2xl transition-shadow duration-300 h-48 md:h-56">
                                <img
                                  src={item.feature_image}
                                  alt={item.feature_image_alt || item.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                              </div>
                            </Link>

                            <div className="mt-4">
                              <Link
                                href={buildPostUrl(item, category?.slug)}
                                className="group/title"
                              >
                                <h3 className="font-bold text-lg md:text-xl leading-tight text-gray-900 group-hover/title:text-blue-700 transition-colors duration-200 flex items-center gap-2">
                                  {item.title}
                                  <ArrowRight className="w-5 h-5 text-blue-600 group-hover/title:translate-x-1 transition-transform duration-300" />
                                </h3>
                              </Link>
                              <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                                {htmlToTruncatedText(item.meta_description, 40)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Dive Deeper Section */}
                  {isNonEmptyArray(diveDeeper) &&
                    diveDeeper.some((s) => isNonEmptyArray(s.posts)) && (
                      <section className="py-12 mt-2 border-t-2 border-gray-100">
                        <h2 className="text-2xl md:text-3xl font-serif italic font-bold text-gray-900 mb-2">
                          Dive Deeper
                        </h2>
                        <div className="h-1 w-20 bg-gradient-to-r from-blue-600 to-indigo-600 mb-8" />

                        {diveDeeper
                          .filter((section) => isNonEmptyArray(section.posts))
                          .map((section) => (
                            <div key={section.subcategory.id} className="mb-12">
                              <div className="flex items-baseline justify-between mb-6">
                                <h3 className="text-xl md:text-2xl font-bold text-gray-900">
                                  {section.subcategory.name}
                                </h3>

                                <Link
                                  href={`/${section.subcategory.slug}`}
                                  className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-2 transition-colors duration-200"
                                >
                                  More in {section.subcategory.name}
                                  <ArrowRight className="w-4 h-4" />
                                </Link>
                              </div>

                              <div className="flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible pb-2">
                                {section.posts.slice(0, 3).map((item) => (
                                  <article
                                    key={item.postid}
                                    className="flex flex-col flex-shrink-0 w-72 sm:w-80 md:w-auto group"
                                  >
                                    <Link href={buildPostUrl(item, category?.slug)}>
                                      <div className="rounded-lg overflow-hidden shadow-md group-hover:shadow-xl transition-shadow duration-300 h-40 md:h-48">
                                        <img
                                          src={item.feature_image}
                                          alt={item.feature_image_alt || item.title}
                                          loading="lazy"
                                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                      </div>
                                    </Link>

                                    <Link
                                      href={buildPostUrl(item, category?.slug)}
                                      className="mt-3 text-base font-semibold text-gray-900 group-hover:text-blue-700 transition-colors duration-200 hover:underline line-clamp-2"
                                    >
                                      {item.title}
                                    </Link>
                                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                      {htmlToTruncatedText(item.meta_description, 40)}
                                    </p>
                                  </article>
                                ))}
                              </div>
                            </div>
                          ))}
                      </section>
                    )}

                  {/* More Stories & Recommended */}
                  {(isNonEmptyArray(moreStories) || isNonEmptyArray(recommended)) && (
                    <section className="mt-4">
                      {isNonEmptyArray(moreStories) && (
                        <>
                          <div className="mb-8 border-b-4 border-gradient-to-r from-blue-600 to-indigo-600 pb-4">
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                              More Stories
                            </h2>
                          </div>

                          <div className="space-y-6">
                            {moreStories.map((item) => (
                              <article
                                key={item.postid}
                                className="flex flex-col sm:flex-row gap-5 p-5 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-colors duration-200 group"
                              >
                                <Link
                                  href={buildPostUrl(item, category?.slug)}
                                  className="sm:w-48 md:w-56 h-40 sm:h-32 md:h-36 rounded-lg overflow-hidden flex-shrink-0 shadow-md group-hover:shadow-lg transition-shadow duration-200"
                                >
                                  <img
                                    src={item.feature_image}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    alt={item.feature_image_alt || item.title}
                                    loading="lazy"
                                  />
                                </Link>

                                <div className="flex-1">
                                  <Link
                                    href={buildPostUrl(item, category?.slug)}
                                    className="group/title"
                                  >
                                    <h3 className="font-bold text-lg md:text-xl leading-tight text-gray-900 group-hover/title:text-blue-700 transition-colors duration-200">
                                      {item.title}
                                    </h3>
                                  </Link>
                                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                    {htmlToTruncatedText(item.meta_description, 50)}
                                  </p>
                                </div>
                              </article>
                            ))}
                          </div>
                        </>
                      )}

                      {isNonEmptyArray(recommended) && (
                        <>
                          <div className="border-b-4 border-gradient-to-r from-blue-600 to-indigo-600 pb-4">
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                              Recommended
                            </h2>
                          </div>

                          <div className="space-y-6">
                            {recommended.map((i) => (
                              <article
                                key={i.postid}
                                className="flex flex-col sm:flex-row gap-5 p-3 rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-colors duration-200 group"
                              >
                                <Link
                                  href={buildPostUrl(i, category?.slug)}
                                  className="w-full sm:w-48 md:w-56 h-40 sm:h-32 md:h-36 rounded-lg overflow-hidden flex-shrink-0 shadow-md group-hover:shadow-lg transition-shadow duration-200"
                                >
                                  <img
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    src={i.feature_image}
                                    alt={i.feature_image_alt || i.title}
                                    loading="lazy"
                                  />
                                </Link>
                                <Link href={buildPostUrl(i, category?.slug)}>
                                  <div className="flex-1">
                                    <h3 className="font-bold text-lg md:text-xl leading-tight text-gray-900 hover:text-blue-700 transition-colors duration-200">
                                      {i.title}
                                    </h3>
                                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                      {htmlToTruncatedText(i.meta_description, 150)}
                                    </p>
                                  </div>
                                </Link>
                              </article>
                            ))}
                          </div>
                        </>
                      )}
                    </section>
                  )}
                </article>

                {/* Top Headlines Sidebar */}
                {isNonEmptyArray(headlines) && (
                  <aside className="hidden lg:block sticky top-35 h-fit space-y-4">
                    <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl p-6 shadow-lg">
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 pb-4 border-b-2 border-blue-200">
                        Top Headlines
                      </h2>
                      <div className="space-y-5">
                        {headlines.map((item, idx) => (
                          <div
                            key={item.postid}
                            className={`pb-5 transition-all duration-200 hover:pl-2 ${
                              idx !== headlines.length - 1
                                ? "border-b border-gray-200"
                                : ""
                            }`}
                          >
                            {item.tags?.[0] && (
                              <div className="text-xs font-extrabold text-blue-600 uppercase mb-2">
                                {item.tags[0].name}
                              </div>
                            )}
                            <Link href={buildPostUrl(item, category?.slug)}>
                              <div className="text-sm font-bold text-gray-900 leading-snug hover:text-blue-700 transition-colors duration-200">
                                {item.title}
                              </div>
                            </Link>
                            {item.created_at && (
                              <div className="text-xs font-semibold text-gray-500 mt-2 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDateTime(item.created_at)}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </aside>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}