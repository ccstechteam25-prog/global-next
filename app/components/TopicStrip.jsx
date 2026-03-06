"use client";

import Link from "next/link";

export default function TopicStrips({ topicStrips }) {
  if (!topicStrips?.length) return null;

  return (
    <>
      {topicStrips
        .filter((strip) => strip.posts && strip.posts.length > 0)
        .map((strip) => (
          <section key={strip.category_id} className=" lg:px-0  mt-6">
            {/* HEADER BAR */}
            <div className="flex items-center justify-between bg-gray-100 border border-gray-300 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="bg-[#0b2d5c] text-white text-xs font-bold px-2 py-2 uppercase">
                  {strip.category_name}
                </span>
                <span className="text-sm font-semibold text-gray-700">
                  Top stories in {strip.category_name}
                </span>
              </div>

              <Link
                href={`/category/${strip.category_slug}`}
                className="text-xs font-semibold text-gray-600 hover:text-black"
              >
                <span className="font-semibold flex items-center gap-1">
                      View all
                    </span>
              </Link>
            </div>

            {/* CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
              {strip.posts.slice(0, 3).map((post) => (
                <Link
                  key={post.postid}
                  href={`/post/${post.slug}`}
                  className="group border border-gray-300 bg-white hover:shadow-lg transition"
                >
                  {/* IMAGE */}
                  <div className="w-full h-[200px] overflow-hidden bg-gray-100">
                    {post.feature_image ? (
                      <img
                        src={post.feature_image}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200" />
                    )}
                  </div>

                  {/* TEXT */}
                  <div className="p-3">
                    <h3 className="text-[14px] font-bold leading-snug line-clamp-2">
                      {post.title}
                    </h3>

                    <div className="mt-2 text-xs text-gray-600 flex items-center justify-between">
                      <span className="uppercase font-semibold text-[#0b2d5c]">
                        {strip.category_name}
                      </span>
                      <span className="text-gray-400">
                        <svg
                          width="1em"
                          height="1em"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
    </>
  );
}