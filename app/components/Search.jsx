"use client";

import { useEffect, useState, useRef } from "react";
import { Search, X, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

function buildImageUrl(img) {
  if (!img) return "";
  if (/^(https?:)?\/\//i.test(img)) return img;

  const BASE = API_BASE.replace(/\/+$/, "");

  if (img.startsWith("/static")) return `${BASE}/uploads${img}`;
  if (img.startsWith("/uploads/static")) return `${BASE}${img}`;

  return `${BASE}/uploads/static/${img}`;
}

export default function SearchComponent() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // ESC to close
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeSearch();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Live search
  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${API_BASE}/api/search?q=${encodeURIComponent(query)}`
        );

        if (!res.ok) throw new Error("Search failed");
        const data = await res.json();

        setResults(data.results || []);
      } catch (err) {
        console.error("Search error:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, open]);

  const closeSearch = () => {
    setOpen(false);
    setQuery("");
    setResults([]);
  };

  return (
    <>
      {/* SEARCH ICON */}
      <button
        aria-label="Search"
        className="relative group"
        onClick={() => {
          setOpen(true);
          setTimeout(() => inputRef.current?.focus(), 50);
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur opacity-0 group-hover:opacity-20 transition-opacity duration-300" />
        <div className="hover:text-red-400 transition">
          <Search size={18} className="text-white-700" />
        </div>
      </button>

      {/* MODAL */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex justify-center items-start px-4 animate-in fade-in duration-200"
          onClick={closeSearch}
        >
          <div
            className="mt-20 w-full max-w-3xl rounded-3xl bg-white shadow-2xl overflow-hidden animate-in slide-in-from-top-4 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}
            <div className="relative">
              <div className="flex items-center gap-4 px-6 py-5 border-b border-gray-100">
                <div className="p-2 rounded-xl bg-gradient-to-br from-blue-50 to-purple-50">
                  <Search size={20} className="text-blue-600" />
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search stories, categories, authors..."
                  className="flex-1 bg-transparent text-base outline-none placeholder-gray-400 text-gray-900"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button
                  onClick={closeSearch}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
                  aria-label="Close search"
                >
                  <X size={18} className="text-gray-500" />
                </button>
              </div>
              {loading && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 animate-pulse" />
              )}
            </div>

            {/* RESULTS */}
            <div className="max-h-[480px] overflow-y-auto">
              {/* SKELETON LOADER */}
              {loading && (
                <div className="p-6 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4 animate-pulse">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200" />
                      <div className="flex-1 space-y-3 py-1">
                        <div className="h-5 bg-gradient-to-r from-gray-200 to-gray-100 rounded-lg w-3/4" />
                        <div className="h-3 bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* EMPTY STATE */}
              {!loading && query.length >= 2 && results.length === 0 && (
                <div className="p-12 text-center">
                  <div className="inline-flex p-4 rounded-full bg-gray-50 mb-4">
                    <Search size={32} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 mb-1">
                    No results found
                  </p>
                  <p className="text-sm text-gray-500">
                    Try different keywords or check your spelling
                  </p>
                </div>
              )}

              {/* PROMPT STATE */}
              {!loading && query.length < 2 && (
                <div className="p-8">
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-100">
                      <TrendingUp size={20} className="text-blue-600 mb-2" />
                      <p className="text-xs font-semibold text-blue-900">Trending Topics</p>
                      <p className="text-xs text-blue-600 mt-1">Popular searches today</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-100">
                      <Clock size={20} className="text-purple-600 mb-2" />
                      <p className="text-xs font-semibold text-purple-900">Recent Stories</p>
                      <p className="text-xs text-purple-600 mt-1">Latest publications</p>
                    </div>
                  </div>
                  <p className="text-xs text-center text-gray-400">
                    Type at least 2 characters to search
                  </p>
                </div>
              )}

              {/* RESULT LIST */}
              {!loading && results.length > 0 && (
                <ul className="divide-y divide-gray-50">
                  {results.map((item, idx) => (
                    <li
                      key={item.postid}
                      className="animate-in fade-in slide-in-from-bottom-2 duration-300"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <Link
                        href={`/post/${item.slug}`}
                        onClick={closeSearch}
                        className="group flex gap-4 p-5 hover:bg-gradient-to-r hover:from-gray-50 hover:to-transparent transition-all duration-200"
                      >
                        <div className="relative flex-shrink-0">
                          <img
                            src={buildImageUrl(item.feature_image)}
                            alt={item.feature_image_alt || item.title}
                            className="w-20 h-20 rounded-2xl object-cover shadow-sm group-hover:shadow-md transition-shadow duration-200"
                          />
                          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/0 to-purple-500/0 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-200" />
                        </div>
                        <div className="flex-1 min-w-0 py-1">
                          <h4 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors duration-200">
                            {item.title}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="px-2 py-1 rounded-full bg-gray-100 font-medium">
                              {item.category_name}
                            </span>
                            <span className="text-gray-300">·</span>
                            <span>{item.author_name}</span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* FOOTER */}
            {results.length > 0 && (
              <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/50">
                <p className="text-xs text-center text-gray-500">
                  {results.length} result{results.length !== 1 ? "s" : ""} found
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}