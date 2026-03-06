"use client";

import Link from "next/link";
import { Clock } from "lucide-react";

const formatDateTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).replace(",", "");
};

function buildPostUrl(post = {}) {
  const postSlug = post.slug || post.postid || "post";
  const catSlug = "post";
  const pathParts = [];
  if (catSlug) pathParts.push(encodeURIComponent(catSlug));
  if (postSlug) pathParts.push(encodeURIComponent(postSlug));
  return "/" + pathParts.join("/");
}

export default function MoreTopStories({ stories = [] }) {
  if (!stories || stories.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl p-6 shadow-lg">
      <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 pb-4 border-b-2 border-blue-200">
        More Top Stories
      </h2>
      <div className="space-y-5">
        {stories.map((item, idx) => (
          <div
            key={item.postid || idx}
            className={`pb-5 transition-all duration-200 hover:pl-2 ${
              idx !== stories.length - 1 ? "border-b border-gray-200" : ""
            }`}
          >
            {item.tags?.[0] && (
              <div className="text-xs font-extrabold text-blue-600 uppercase mb-2">
                {item.tags[0].name}
              </div>
            )}
            <Link href={buildPostUrl(item)}>
              <div className="text-sm font-bold text-gray-900 leading-snug hover:text-blue-700 transition-colors duration-200 line-clamp-2">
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
  );
}