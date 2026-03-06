"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Calendar,
  Folder,
  ChevronLeft,
  ChevronRight,
  Award,
  Twitter,
  Linkedin,
  Facebook,
  Instagram,
} from "lucide-react";

/* ---------- HELPERS ---------- */
function stripHtmlToText(html: any) {
  if (html === null || html === undefined) return "";
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(String(html), "text/html");
    return doc.body.textContent || "";
  } catch {
    return String(html).replace(/<[^>]*>/g, "");
  }
}

function truncatePlain(text: string, len = 60) {
  if (text == null) return "";
  const s = String(text).trim();
  return s.length <= len ? s : s.slice(0, len).trimEnd() + "…";
}

function htmlToTruncatedText(html: any, len = 60) {
  return truncatePlain(stripHtmlToText(html), len);
}

function buildPostUrl(post: any = {}) {
  const postSlug = post.slug || post.postid || "";
  return postSlug ? `/post/${encodeURIComponent(postSlug)}` : "#";
}

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function truncateWords(text: string, count = 30) {
  if (!text) return "";
  const words = text.split(/\s+/);
  if (words.length <= count) return text;
  return words.slice(0, count).join(" ");
}

/* ---------- MAIN COMPONENT ---------- */
export default function AuthorClient({
  author,
  posts = [],
  slug,
}: {
  author: any;
  posts: any[];
  slug: string;
}) {
  const [showFullAbout, setShowFullAbout] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const totalPosts = Array.isArray(posts) ? posts.length : 0;
  const totalPages = totalPosts > 0 ? Math.ceil(totalPosts / PAGE_SIZE) : 1;
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleStories = Array.isArray(posts)
    ? posts.slice(startIndex, startIndex + PAGE_SIZE)
    : [];

  const handlePageChange = (newPage: number) => {
    setPage((prev) => {
      if (newPage < 1) return 1;
      if (newPage > totalPages) return totalPages;
      return newPage;
    });
  };

  const authorName = author?.name || slug || "Author";
  const authorBio = author?.profile?.bio || author?.bio || null;
  const authorAbout = author?.profile?.about || null;
  const authorEmail = author?.email;
  const authorProfile = author?.profile || {};

  const hasSocialLinks =
    authorProfile.twitter ||
    authorProfile.linkedin ||
    authorProfile.facebook ||
    authorProfile.instagram;

  return (
    <main className="w-full bg-white font-sans antialiased">
      {/* Professional Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6">
          {author && (
            <div className="flex flex-col md:flex-row gap-8 md:gap-12 items-start">
              {/* Avatar Section */}
              <div className="flex-shrink-0">
                <div className="relative">
                  {author.avatar ? (
                    <img
                      src={author.avatar}
                      alt={author.name}
                      className="w-40 h-40 md:w-48 md:h-48 rounded-full object-cover shadow-lg border-4 border-white"
                    />
                  ) : (
                    <div className="w-40 h-40 md:w-48 md:h-48 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-6xl font-bold shadow-lg">
                      {author.name ? author.name.charAt(0).toUpperCase() : "A"}
                    </div>
                  )}
                  <div className="absolute -bottom-0 -right-0 bg-blue-600 text-white rounded-full p-3 shadow-lg">
                    <Award className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Author Info Section */}
              <div className="flex-1 min-w-0">
                <div>
                  <span className="inline-block text-xs font-semibold text-blue-600 uppercase tracking-widest">
                    Author
                  </span>
                  <h1 className="text-4xl md:text-5xl lg:text-5xl font-bold text-gray-900 leading-tight">
                    {author.name}
                  </h1>
                </div>

                <div>
                  <p className="text-lg text-gray-700 leading-relaxed max-w-3xl font-medium">
                    {authorBio?.trim()
                      ? authorBio
                      : "Journalist and storyteller passionate about delivering impactful news."}
                  </p>
                </div>

                {authorAbout && (
                  <div className="mb-6 max-w-3xl">
                    <p className="text-base text-gray-600 leading-relaxed transition-all duration-500 ease-in-out">
                      {showFullAbout
                        ? authorAbout
                        : truncateWords(authorAbout, 20) + "..."}
                    </p>
                    {authorAbout.split(/\s+/).length > 20 && (
                      <button
                        onClick={() => setShowFullAbout((prev) => !prev)}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors duration-200"
                      >
                        {showFullAbout ? "Read less" : "Read more"}
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-6 mt-3">
                  {authorEmail && (
                    <a
                      href={`mailto:${authorEmail}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
                    >
                      <Mail className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium text-gray-700">
                        {authorEmail}
                      </span>
                    </a>
                  )}

                  {hasSocialLinks && (
                    <div className="flex items-center gap-4">
                      {authorProfile.twitter && (
                        <a
                          href={authorProfile.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-all duration-200"
                          aria-label="Twitter"
                        >
                          <Twitter className="w-5 h-5" />
                        </a>
                      )}
                      {authorProfile.linkedin && (
                        <a
                          href={authorProfile.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-all duration-200"
                          aria-label="LinkedIn"
                        >
                          <Linkedin className="w-5 h-5" />
                        </a>
                      )}
                      {authorProfile.facebook && (
                        <a
                          href={authorProfile.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-all duration-200"
                          aria-label="Facebook"
                        >
                          <Facebook className="w-5 h-5" />
                        </a>
                      )}
                      {authorProfile.instagram && (
                        <a
                          href={authorProfile.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-blue-100 hover:text-blue-600 transition-all duration-200"
                          aria-label="Instagram"
                        >
                          <Instagram className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Stats Card */}
              <div className="flex-shrink-0 w-full md:w-auto">
                <div className="rounded-xl p-8 text-center">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {totalPosts}
                  </div>
                  <div className="text-sm font-semibold text-gray-700">
                    {totalPosts === 1 ? "Article Published" : "Articles Published"}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
        {posts.length > 0 && (
          <section>
            <div className="mb-8">
              <h2 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
                All Articles
              </h2>
            </div>

            <div className="space-y-0 divide-y-2 divide-gray-200">
              {visibleStories.map((story: any) => (
                <article
                  key={story.postid || story.id || story.slug}
                  className="group py-6 first:pt-0 last:pb-0 px-4 -mx-4 rounded-lg transition-all duration-200"
                >
                  <Link
                    href={buildPostUrl(story)}
                    className="flex flex-col sm:flex-row gap-6"
                  >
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

                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 leading-tight transition-colors duration-200 line-clamp-2">
                        {story.title}
                      </h3>

                      <p className="mt-3 text-sm md:text-base text-gray-600 line-clamp-2">
                        {htmlToTruncatedText(
                          story.meta_description || story.text_content || "",
                          120
                        )}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 mt-4 text-xs md:text-sm">
                        {story.category?.name && (
                          <Link
                            href={`/${story.category.slug}`}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold hover:bg-blue-200 transition-colors duration-200"
                          >
                            <Folder className="w-4 h-4" />
                            {story.category.name}
                          </Link>
                        )}

                        {story.created_at && (
                          <div className="flex items-center gap-1 text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(story.created_at)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>

            {totalPosts > 0 && (
              <div className="mt-12">
                <div className="flex items-center justify-center gap-2 flex-wrap mb-6">
                  <button
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage === 1}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                      safePage === 1
                        ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                        : "bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Prev
                  </button>

                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 rounded-lg font-semibold transition-all duration-200 ${
                          pageNum === safePage
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage === totalPages}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                      safePage === totalPages
                        ? "opacity-50 cursor-not-allowed bg-gray-100 text-gray-400"
                        : "bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white"
                    }`}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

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
        )}
      </div>
    </main>
  );
}