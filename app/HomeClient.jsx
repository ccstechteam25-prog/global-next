"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import TopicStrips from "./components/TopicStrip";

/* ---------- STATIC ASSETS ---------- */
const bg = "/assets/bg.png";
const trump = "/assets/trump.png";
const elon = "/assets/elon.png";
const ambani = "/assets/ambani.png";

/* ---------- HELPERS ---------- */
const truncateWords = (text, words = 10) =>
  text?.split(" ").length > words
    ? text.split(" ").slice(0, words).join(" ") + "…"
    : text;

export default function HomeClient({
  hero,
  headlines = [],
  slides = [],
  leftColumn = [],
  forYou = [],
  topicStrips = [],
  moreTopStories = [],
}) {
  const [currentSlide, setCurrentSlide] = useState(0);

  /* ---------- AUTOPLAY ---------- */
  useEffect(() => {
    if (!slides.length) return;
    const timer = setInterval(
      () => setCurrentSlide((s) => (s + 1) % slides.length),
      5000,
    );
    return () => clearInterval(timer);
  }, [slides]);

  if (!hero) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading…
      </div>
    );
  }

  return (
    <main className="bg-white text-gray-900 min-h-screen font-sans">
      {/* ---------- HEADLINE MARQUEE ---------- */}
      {headlines.length > 0 && (
        <div className="w-full border-b border-gray-300 lg:px-2 px-4">
          <div className="flex items-center gap-4 w-full h-10 max-w-screen-xl mx-auto">
            <span className="inline-flex whitespace-nowrap text-sm font-bold text-red-600 border-b-2 border-red-600">
              Top Headlines
            </span>

            <div className="overflow-hidden w-full">
              <div className="flex gap-10 whitespace-nowrap animate-marquee">
                {[...headlines, ...headlines].map((h, i) => (
                  <a
                    key={`${h.postid}-${i}`}
                    href={`/${h.category_slug}/${h.slug}`}
                    className="text-sm font-semibold hover:underline"
                  >
                    {h.title}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPUTATION WATCH BANNER */}
        <section className="mt-2 w-full bg-white max-w-screen-xl mx-auto lg:px-0 px-4">
          <div className="relative w-full h-[170px] sm:h-[190px] overflow-hidden">
            {/* BACKGROUND IMAGE */}
            <img
              src={bg}
              alt="Reputation Watch"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* OVERLAY */}
            <div
              className="
        absolute inset-0
        bg-gradient-to-t
        from-black/50
        via-black/30
        to-transparent
        md:bg-gradient-to-r
        md:from-[#0b2d5c]/50
        md:via-[#0b2d5c]/30
        md:to-transparent
      "
            />

            {/* CONTENT */}
            <div className="relative z-10 max-w-screen-xl mx-auto h-full flex items-center px-4 sm:px-6">
              <div className="flex w-full items-center justify-center md:justify-between">
                {/* TEXT */}
                <div className="text-white max-w-xl text-center md:text-left">
                  <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-wide title">
                    REPUTATION WATCH
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm md:text-base text-gray-200">
                    Tracking the Reputation of Leaders & Businesses
                  </p>
                </div>

                {/* LEADER IMAGES (DESKTOP ONLY) */}
                <div className="hidden md:flex items-center gap-4">
                  {[trump, elon, ambani].map((img, i) => (
                    <div
                      key={i}
                      className="w-[120px] lg:w-[140px] h-[150px] lg:h-[160px] overflow-hidden skew-x-[-12deg] bg-white"
                    >
                      <img src={img} alt="Leader" className="w-full h-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-screen-xl mx-auto mt-6 lg:px-0 px-4">
          {/* SLIDESHOW */}
          <div className="lg:col-span-9 ">
            <div className="relative h-[260px] sm:h-[320px] lg:h-[380px] border border-gray-300 overflow-hidden">
              {slides.map((item, index) => (
                <a
                  key={item.postid}
                  href={`/post/${item.slug}`}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    index === currentSlide
                      ? "opacity-100 z-10"
                      : "opacity-0 z-0"
                  }`}
                >
                  <img
                    src={item.feature_image}
                    alt={item.feature_image_alt || item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/100 to-transparent" />

                  <div className="absolute bottom-4 left-4 right-4 text-white ">
                    <h2 className="text-lg sm:text-xl lg:text-3xl font-extrabold title">
                      {item.title}
                    </h2>
                    {item.meta_description && (
                      <p className="mt-1 text-xs sm:text-sm text-gray-300 max-w-3xl">
                        {truncateWords(item.meta_description, 10)}
                      </p>
                    )}
                    <div className="mt-1 text-[11px] text-gray-300">
                      {item.category_name}
                    </div>
                  </div>
                </a>
              ))}

              {/* DOTS */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={`w-2.5 h-2.5 rounded-full ${
                      i === currentSlide ? "bg-white" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </div>
            {/* ---------- LEFT COLUMN STRIP ---------- */}
            {/* ---------- REPUTATION WATCH STRIP ---------- */}
            <section className="w-full max-w-screen-xl mx-auto lg:px-0 mt-4">
              {/* HEADER BAR */}
              <div className="flex items-center justify-between bg-gray-100 border border-gray-300 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="bg-[#0b2d5c] text-white text-xs font-bold px-2 py-2 uppercase">
                    Reputation Watch
                  </span>
                  <span className="text-sm font-semibold text-gray-700">
                    Business Leaders in the Spotlight
                  </span>
                </div>
              </div>

              {/* CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
                {leftColumn.slice(0, 3).map((item) => (
                  <a
                    key={item.postid}
                    href={`/post/${item.slug}`}
                    className="group border border-gray-300 bg-white hover:shadow-lg transition"
                  >
                    {/* IMAGE */}
                    <div className="w-full h-[200px] overflow-hidden bg-gray-100">
                      {item.feature_image ? (
                        <img
                          src={item.feature_image}
                          alt={item.feature_image_alt || item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200" />
                      )}
                    </div>

                    {/* TEXT */}
                    <div className="p-3">
                      <h3 className="text-[14px] font-bold leading-snug line-clamp-2">
                        {item.title}
                      </h3>

                      <div className="mt-2 text-xs text-gray-600 flex items-center justify-between">
                        <span className="uppercase font-semibold text-[#0b2d5c]">
                          {truncateWords(item.meta_description, 5)}
                        </span>
                        <span className="text-gray-400">›</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </section>
            <TopicStrips topicStrips={topicStrips} />
          </div>

          {/* INDEX */}
          <aside className="lg:col-span-3 bg-white">
            {/* ---------- FOR YOU HEADER ---------- */}
            {forYou.length > 0 && (
              <section className="w-full mx-auto">
                {/* HEADER */}
                <div className="flex items-center justify-between border-b border-gray-300 p-2 mb-4">
                  <h2 className="text-lg font-extrabold tracking-wide uppercase">
                    For You
                  </h2>
                </div>

                {/* CARDS */}
                <div className="flex flex-col gap-4">
                  {forYou.slice(0, 3).map((item) => (
                    <a
                      key={item.postid}
                      href={`/post/${item.slug}`}
                      className="flex gap-4 bg-white p-3 border border-gray-300 hover:shadow-md transition"
                    >
                      {/* IMAGE */}
                      <div className="w-[120px] h-[90px] bg-gray-100 overflow-hidden flex-shrink-0">
                        <img
                          src={item.feature_image}
                          alt={item.feature_image_alt || item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* CONTENT */}
                      <div className="flex-1">
                        <h3 className="text-[14px] font-bold leading-snug line-clamp-2">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                          {item.meta_description}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-xs">
                          <a href={`/${item.category_slug}`}>
                            <span className="font-semibold uppercase text-[#0b2d5c]">
                              {item.category_name}
                            </span>
                          </a>
                          <span className="text-gray-400">›</span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}
            {/* ---------- MORE TOP STORIES ---------- */}
            {moreTopStories.length > 0 && (
              <section className="w-full mx-auto mt-6">
                {/* HEADER */}
                <div className="flex items-center justify-between border-b border-gray-300 pb-2 mb-4">
                  <h2 className="text-lg font-extrabold tracking-wide uppercase">
                    More Top Stories
                  </h2>
                </div>

                {/* CARDS */}
                <div className="flex flex-col gap-4">
                  {moreTopStories.slice(0, 8).map((item) => (
                    <a
                      key={item.postid}
                      href={`/post/${item.slug}`}
                      className="flex gap-4 border border-gray-300 bg-white p-3 hover:shadow-md transition"
                    >
                      {/* IMAGE */}
                      <div className="w-[120px] h-[90px] bg-gray-100 overflow-hidden flex-shrink-0">
                        {item.feature_image ? (
                          <img
                            src={item.feature_image}
                            alt={item.feature_image_alt || item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200" />
                        )}
                      </div>

                      {/* CONTENT */}
                      <div className="flex-1">
                        <h3 className="text-[14px] font-bold leading-snug line-clamp-2">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs text-gray-600 line-clamp-2">
                          {item.meta_description}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-xs">
                          <a href={`/${item.category_slug}`}>
                            <span className="font-semibold uppercase text-[#0b2d5c]">
                              {item.category_name}
                            </span>
                          </a>
                          <span className="text-gray-400">›</span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </aside>
        </section>
    </main>
  );
}
