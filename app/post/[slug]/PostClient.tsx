"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Share2,
  Twitter,
  Facebook,
  Mail,
  Tag,
  Calendar,
} from "lucide-react";
import MoreTopStories from "../../components/MoreTopStories";
import Comments from "../../components/Comments";
import "../../post.css";

/* ---------- HELPERS ---------- */
const formatUpdated = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

/* ---------- MAIN COMPONENT ---------- */
export default function PostClient({ post }) {
  const [copied, setCopied] = useState(false);

  if (!post) {
    return (
      <div className="flex items-start justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <p className="text-gray-600">No content available</p>
        </div>
      </div>
    );
  }

  const updatedSource = post.updated_at || post.publish_date || post.created_at;

  const handleShare = (platform) => {
    const shareUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent(post.title || "");

    const urls = {
      twitter: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
      email: `mailto:?subject=${shareText}&body=${shareUrl}`,
      copy: null,
    };

    if (platform === "copy") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      window.open(
        urls[platform],
        "_blank",
        "noopener,noreferrer,width=600,height=500"
      );
    }
  };

  return (
    <main className="w-full font-sans antialiased">
      <div className="max-w-9xl lg:mx-15 px-1 md:px-6 lg:px-20 py-6 md:py-10">
        {/* Category Breadcrumb */}
        <div className="flex items-center gap-3 mb-4">
          <Link
            href={`/category/${post.categories?.[0]?.slug || post.category_slug}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-bold text-sm hover:bg-blue-200 transition-colors duration-200"
          >
            <Tag className="w-4 h-4" />
            {post.categories?.[0]?.name || post.category_name}
          </Link>
        </div>

        <div className="grid grid-cols-1 min-w-0 gap-8 lg:gap-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-8 min-w-0">
              <article className="rounded-xl px-2 py-4 lg:px-6">
                {/* Article Title */}
                <h1 className="text-xl sm:text-3xl lg:text-4xl xl:text-4xl font-black leading-tight text-gray-900 mb-6">
                  {post.title}
                </h1>

                {/* Article Meta Info */}
                <div className="flex flex-col-1 sm:flex-row sm:items-center gap-4 mb-6 pb-6 border-b-2 border-gray-100">
                  {/* Author */}
                  <Link
                    href={`/author/${post.author_username || "#"}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                      {post.author?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-600">
                        {post.author}
                      </p>
                      <p className="text-xs text-gray-600">Author</p>
                    </div>
                  </Link>

                  {/* Divider */}
                  <div className="w-px h-8 bg-gray-200" />

                  {/* Published Date */}
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <div>
                      <p className="text-sm font-semibold">
                        {formatUpdated(updatedSource)}
                      </p>
                      <p className="text-xs text-gray-500">Updated</p>
                    </div>
                  </div>
                </div>

                {/* Share Buttons */}
                <div className="flex items-center gap-2 mb-8">
                  <span className="text-sm font-semibold text-gray-800">
                    Share:
                  </span>

                  <div className="flex items-center flex-wrap">
                    {/* Twitter */}
                    <button
                      onClick={() => handleShare("twitter")}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
                      title="Share on Twitter"
                    >
                      <Twitter className="w-5 h-5" />
                      <span className="text-sm">Twitter</span>
                    </button>

                    {/* Facebook */}
                    <button
                      onClick={() => handleShare("facebook")}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
                      title="Share on Facebook"
                    >
                      <Facebook className="w-5 h-5" />
                      <span className="text-sm">Facebook</span>
                    </button>

                    {/* Email */}
                    <button
                      onClick={() => handleShare("email")}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-gray-200 text-gray-900 rounded-lg font-semibold transition-all duration-200 hover:scale-105"
                      title="Share via Email"
                    >
                      <Mail className="w-5 h-5" />
                      <span className="text-sm">Email</span>
                    </button>

                    {/* Copy */}
                    <button
                      onClick={() => handleShare("copy")}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 hover:scale-105 ${
                        copied
                          ? "bg-black text-white"
                          : "hover:bg-gray-200 text-gray-900"
                      }`}
                      title="Copy link"
                    >
                      <Share2 className="w-5 h-5" />
                      <span className="text-sm">
                        {copied ? "Copied!" : "Copy"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Feature Image */}
                {post.feature_image && (
                  <>
                    <div className="mb-2 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
                      <img
                        src={post.feature_image}
                        alt={post.feature_image_alt || post.title}
                        className="w-full h-auto object-cover max-h-[600px]"
                      />
                    </div>
                    {post.feature_image_caption && (
                      <div className="text-center text-sm text-gray-600 mb-8 italic">
                        {post.feature_image_caption}
                      </div>
                    )}
                  </>
                )}

                {/* Article Content */}
                <article className="post-content prose prose-lg max-w-none mb-8">
                  <div dangerouslySetInnerHTML={{ __html: post.safeHtml }} />
                </article>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t-2 border-gray-100">
                    <div className="flex flex-wrap gap-3">
                      {post.tags.map((tag) => (
                        <Link
                          href={`/tag/${tag.slug}`}
                          key={tag.id}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gradient-to-r hover:from-blue-100 hover:to-indigo-100 text-gray-800 hover:text-blue-700 rounded-full font-semibold text-sm transition-all duration-200 hover:shadow-md"
                        >
                          <Tag className="w-4 h-4" />
                          {tag.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            </div>

            {post.moreTopStories?.length > 0 && (
              <aside className="lg:col-span-4 sticky top-35 self-start">
                <MoreTopStories stories={post.moreTopStories} />
              </aside>
            )}
          </div>

          <div className="grid grid-cols-12 min-w-0 gap-8 lg:gap-10">
            <div className="mt-10 border-t col-span-12 md:col-span-8 min-w-0">
              <Comments postId={post.postid || post.id} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}