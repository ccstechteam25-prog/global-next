"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Tag as TagIcon,
  User,
  Folder,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from "lucide-react";

/* ---------- HELPERS ---------- */
function stripHtmlToText(html) {
  if (html === null || html === undefined) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html), "text/html");
    return doc.body.textContent || "";
  } catch {
    return String(html).replace(/<[^>]*>/g, "");
  }
}

function truncatePlain(text, len = 60) {
  if (text == null) return "";
  const s = String(text).trim();
  return s.length <= len ? s : s.slice(0, len).trimEnd() + "…";
}

function htmlToTruncatedText(html, len = 60) {
  return truncatePlain(stripHtmlToText(html), len);
}

function buildPostUrl(post = {}, defaultCategorySlug = "") {
  const postSlug = post.slug || post.postid || "";
  const catSlug ="post";
  const parts = [];
  if (catSlug) parts.push(encodeURIComponent(catSlug));
  if (postSlug) parts.push(encodeURIComponent(postSlug));
  return "/" + parts.join("/");
}

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/* ---------- MAIN COMPONENT ---------- */
export default function TagClient({
  tag,
  posts = [],
  slug,
}) {
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const totalPosts = Array.isArray(posts) ? posts.length : 0;
  const totalPages =
    totalPosts > 0 ? Math.ceil(totalPosts / PAGE_SIZE) : 1;
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleStories = Array.isArray(posts)
    ? posts.slice(startIndex, startIndex + PAGE_SIZE)
    : [];

  const handlePageChange = (newPage) => {
    setPage((prev) => {
      if (newPage < 1) return 1;
      if (newPage > totalPages) return totalPages;
      return newPage;
    });
  };

  const tagName = tag?.name || slug;

  return (
    <div className="bg-white font-sans antialiased">
      {/* Professional Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 mt-4">
          {/* Tag Header Section */}
          <div className="flex flex-col gap-2 mb-6">
            {/* Tag Icon & Badge */}
            <div className="flex items-center gap-4">
              <div className="p-4 bg-blue-50 rounded-full border border-blue-200">
                <TagIcon className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <span className="inline-block text-xs font-semibold text-blue-600 uppercase tracking-widest">
                  Tag
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  {tagName}
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl leading-relaxed">
                  Discover latest insights and articles tagged with{" "}
                  <span className="font-semibold text-gray-900">{tagName}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        {/* Articles Section */}
        <section>
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
              All Articles
            </h2>
          </div>

          {/* Articles List */}
          <div className="space-y-0 divide-y-2 divide-gray-200">
            {visibleStories.map((story) => (
              <article
                key={story.postid || story.id || story.slug}
                className="group py-6 first:pt-0 last:pb-0 px-4 -mx-4 rounded-lg transition-all duration-200 hover:bg-gray-50"
              >
                <Link
                  href={buildPostUrl(story, story?.category?.slug)}
                  className="flex flex-col sm:flex-row gap-6"
                >
                  {/* Image */}
                  <div className="md:w-48 md:h-36 flex-shrink-0 rounded-lg overflow-hidden shadow-md group-hover:shadow-lg transition-shadow duration-300 bg-gray-200">
                    {story.feature_image ? (
                      <img
                        src={story.feature_image}
                        alt={story.feature_image_alt || story.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-300 to-gray-400 text-white">
                        <Folder className="w-8 h-8 opacity-50" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Title */}
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 leading-tight transition-colors duration-200 line-clamp-2 group-hover:text-blue-600">
                      {story.title}
                    </h3>

                    {/* Description */}
                    <p className="mt-3 text-sm md:text-base text-gray-600 line-clamp-2">
                      {htmlToTruncatedText(
                        story.meta_description || story.text_content || "",
                        120
                      )}
                    </p>

                    {/* Meta Info */}
                    <div className="flex flex-wrap items-center gap-4 mt-4 text-xs md:text-sm">
                      {/* Author */}
                      {story.author && (
                        <Link
                          href={
                            story.author.username
                              ? `/author/${story.author.username}`
                              : "#"
                          }
                          className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-blue-100 hover:text-blue-700 font-semibold transition-all duration-200"
                        >
                          <User className="w-4 h-4" />
                          <span>{story.author.name || story.author.username}</span>
                        </Link>
                      )}

                      {/* Category */}
                      {story.category?.name && (
                        <Link
                          href={`/${story.category.slug}`}
                          className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold hover:bg-blue-200 transition-all duration-200"
                        >
                          <Folder className="w-4 h-4" />
                          {story.category.name}
                        </Link>
                      )}

                      {/* Date */}
                      {story.created_at && (
                        <div className="flex items-center gap-2 text-gray-500">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(story.created_at)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPosts > 0 && (
            <div className="mt-12">
              <div className="flex items-center justify-center gap-2 flex-wrap mb-6">
                <button
                  onClick={() => handlePageChange(safePage - 1)}
                  disabled={safePage === 1}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    safePage === 1
                      ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                      : "bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white hover:shadow-md"
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 rounded-lg font-semibold transition-all duration-200 ${
                          pageNum === safePage
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg scale-105"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={() => handlePageChange(safePage + 1)}
                  disabled={safePage === totalPages}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                    safePage === totalPages
                      ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                      : "bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white hover:shadow-md"
                  }`}
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Pagination Info */}
              <div className="text-center text-sm text-gray-600">
                Showing <span className="font-semibold">{startIndex + 1}</span> to{" "}
                <span className="font-semibold">
                  {Math.min(startIndex + PAGE_SIZE, totalPosts)}
                </span>{" "}
                of <span className="font-semibold">{totalPosts}</span> articles
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}